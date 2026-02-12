---

# 《过年模拟器：亲戚危机》软件设计文档 (SDD)
**版本**: 1.0  
**引擎**: Cocos Creator 3.8.5  
**目标平台**: 微信小游戏 (WeChat Mini Game)  
**文档用途**: AI Agent 自动化工程生成  

---

## 1. 项目架构总览

### 1.1 技术栈选型
- **核心引擎**: Cocos Creator 3.8.5 (2D 模式)
- **脚本语言**: TypeScript (严格模式)
- **状态管理**: 自定义 EventBus + 数据代理模式
- **配置方式**: JSON + ScriptableObject (cc.JsonAsset)
- **UI 框架**: Cocos UI 系统 + 自定义组件池
- **构建目标**: wechatgame (ES6+, 纹理压缩)
- **包体限制**: < 20MB (主包 < 4MB)

### 1.2 目录结构规范
```
assets/
├── scripts/                    # TypeScript 源码
│   ├── core/                   # 基础设施 (单例、事件、存档)
│   ├── gameplay/               # 游戏逻辑 (属性、Buff、亲戚AI)
│   ├── ui/                     # UI 组件和控制器
│   └── utils/                  # 工具类
├── resources/                  # 动态加载资源 (prefab、json)
│   ├── config/                 # 配置表
│   │   ├── blessings.json      # 祝福池配置
│   │   ├── dialogues/          # 对话树配置 (按亲戚分类)
│   │   └── items.json          # 商店道具
│   ├── prefabs/                # 预制体
│   │   ├── relatives/          # 亲戚角色预制体
│   │   ├── ui/                 # UI 面板预制体
│   │   └── effects/            # 特效预制体
│   └── assets/                 # 运行时加载的美术资源
├── scenes/                     # 场景文件
│   ├── Bootstrap.scene         # 初始化场景
│   ├── Gameplay.scene          # 主游戏场景
│   └── Result.scene            # 结算场景
├── texture/                    # 静态纹理 (自动图集)
│   ├── ui/                     # UI 图集
│   ├── characters/             # 角色立绘
│   └── bg/                     # 背景图
└── settings/                   # 项目设置
```

---

## 2. 核心系统设计

### 2.1 数据模型层 (Model)

#### 2.1.1 玩家属性系统 (`PlayerStats.ts`)
**文件路径**: `assets/scripts/gameplay/PlayerStats.ts`

```typescript
// 属性定义
export interface IPlayerStats {
  reputation: number;      // 面子值 0-100
  sanity: number;          // 耐心值 0-100
  redPacket: number;       // 红包值 (无上限)
  charm: number;           // 魅力加成 (百分比)
}

// 运行时数据
export class PlayerStats {
  private _data: IPlayerStats;
  private _maxSanity: number = 100;
  private _maxReputation: number = 100;
  
  // 事件定义
  public static readonly EVENT_CHANGE = 'stats_change';
  public static readonly EVENT_SANITY_ZERO = 'sanity_zero';
  
  constructor() {
    this._data = {
      reputation: 50,
      sanity: 100,
      redPacket: 0,
      charm: 0
    };
  }
  
  // 修改属性 (带事件通知)
  public modify(delta: Partial<IPlayerStats>): void {
    const oldSanity = this._data.sanity;
    
    Object.assign(this._data, delta);
    
    // 边界检查
    this._data.sanity = Math.max(0, Math.min(this._maxSanity, this._data.sanity));
    this._data.reputation = Math.max(0, Math.min(this._maxReputation, this._data.reputation));
    
    // 事件触发
    EventBus.emit(PlayerStats.EVENT_CHANGE, this._data);
    
    if (oldSanity > 0 && this._data.sanity <= 0) {
      EventBus.emit(PlayerStats.EVENT_SANITY_ZERO);
    }
  }
  
  public get data(): Readonly<IPlayerStats> { return this._data; }
}
```

#### 2.1.2 游戏上下文 (`GameContext.ts`)
**文件路径**: `assets/scripts/gameplay/GameContext.ts`

```typescript
import { _decorator, Component } from 'cc';
import { PlayerStats } from './PlayerStats';
import { BlessingManager } from './BlessingManager';
import { DifficultyDirector } from './DifficultyDirector';

const { ccclass, property } = _decorator;

@ccclass('GameContext')
export class GameContext extends Component {
  // 单例模式
  private static _instance: GameContext;
  public static get instance(): GameContext { return this._instance; }
  
  // 核心系统
  public playerStats: PlayerStats;
  public blessingManager: BlessingManager;
  public difficultyDirector: DifficultyDirector;
  
  // 游戏状态
  public currentSeed: number = 0;
  public currentRound: number = 0;
  public activeBuffs: string[] = [];
  public history: IAnswerRecord[] = [];
  
  onLoad() {
    if (GameContext._instance) {
      this.destroy();
      return;
    }
    GameContext._instance = this;
    director.addPersistRootNode(this.node);
    
    this.initialize();
  }
  
  private initialize() {
    this.playerStats = new PlayerStats();
    this.blessingManager = new BlessingManager();
    this.difficultyDirector = new DifficultyDirector();
    this.currentSeed = Date.now();
  }
  
  // 重置游戏
  public resetGame(blessingIds: string[]) {
    this.playerStats = new PlayerStats();
    this.activeBuffs = blessingIds;
    this.currentRound = 0;
    this.history = [];
    this.blessingManager.applyBlessings(blessingIds, this);
  }
}

interface IAnswerRecord {
  relativeId: string;
  questionTag: string;
  answerType: 'perfect' | 'normal' | 'bad';
  timestamp: number;
}
```

### 2.2 肉鸽系统实现

#### 2.2.1 祝福系统 (`BlessingManager.ts`)
**文件路径**: `assets/scripts/gameplay/BlessingManager.ts`

```typescript
export interface IBlessingConfig {
  id: string;
  name: string;
  desc: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  effects: {
    statModifier?: {
      charm?: number;
      redPacketMultiplier?: number;
    };
    unlockSkill?: string[];
    immuneTags?: string[];
  };
}

export class BlessingManager {
  private _config: Map<string, IBlessingConfig> = new Map();
  
  constructor() {
    this.loadConfig();
  }
  
  private loadConfig() {
    // 从 resources/config/blessings.json 加载
    resources.load('config/blessings', JsonAsset, (err, asset) => {
      if (!err) {
        const list: IBlessingConfig[] = asset.json;
        list.forEach(b => this._config.set(b.id, b));
      }
    });
  }
  
  public getRandomBlessings(count: number = 3): IBlessingConfig[] {
    const all = Array.from(this._config.values());
    // 按稀有度加权随机
    return this.weightedRandomPick(all, count);
  }
  
  public applyBlessings(ids: string[], context: GameContext) {
    ids.forEach(id => {
      const config = this._config.get(id);
      if (!config) return;
      
      // 应用属性修正
      if (config.effects.statModifier) {
        const mod = config.effects.statModifier;
        if (mod.charm) {
          context.playerStats.modify({ charm: mod.charm });
        }
      }
      
      // 解锁技能
      if (config.effects.unlockSkill) {
        // 通知UI系统解锁新选项
        EventBus.emit('unlock_skills', config.effects.unlockSkill);
      }
    });
  }
  
  private weightedRandomPick(pool: IBlessingConfig[], count: number): IBlessingConfig[] {
    // 实现加权随机算法
    const weights = { common: 50, rare: 30, epic: 15, legendary: 5 };
    // ... 具体实现
    return pool.slice(0, count); // 简化示例
  }
}
```

#### 2.2.2 动态难度导演 (`DifficultyDirector.ts`)
**文件路径**: `assets/scripts/gameplay/DifficultyDirector.ts`

```typescript
export class DifficultyDirector {
  public calculateIntensity(context: GameContext): IEventSpawn {
    const stats = context.playerStats.data;
    
    // 高难度检测：魅力过高触发圆桌会议
    if (stats.reputation > 80 && stats.charm > 0.5) {
      return {
        type: 'round_table_interrogation',
        relativeCount: 7,
        difficultyMultiplier: 2.0
      };
    }
    
    // 救援机制：理智过低触发援助
    if (stats.sanity < 20) {
      return {
        type: 'cousin_rescue',
        relativeCount: 1,
        isHelpful: true
      };
    }
    
    // 标准生成
    return {
      type: 'normal_question',
      relativeCount: 1,
      difficultyMultiplier: 1.0 + (context.currentRound * 0.1)
    };
  }
}

interface IEventSpawn {
  type: string;
  relativeCount: number;
  difficultyMultiplier?: number;
  isHelpful?: boolean;
}
```

### 2.3 对话系统架构

#### 2.3.1 对话节点定义 (`DialogueSystem.ts`)
**文件路径**: `assets/scripts/gameplay/DialogueSystem.ts`

```typescript
export interface IDialogueNode {
  id: string;
  relativeId: string;           // 关联亲戚ID
  question: string;             // 问题文本
  tags: string[];               // 标签: ['salary', 'marriage']
  difficulty: number;           // 基础难度 1-5
  pressureCost: number;         // 消耗理智值
  
  answers: IAnswerOption[];
  
  // 条件判断
  condition?: {
    requiredBlessing?: string;
    minReputation?: number;
    maxSanity?: number;
  };
}

export interface IAnswerOption {
  id: string;
  text: string;
  requiredBlessing?: string;    // 需要特定祝福才显示
  
  outcomes: {
    reputationDelta: number;    // 面子变化
    sanityDelta: number;        // 理智变化 (通常为负)
    redPacketDelta: number;     // 红包变化
    nextDialogueId?: string;    // 跳转节点
    triggerEvent?: string;      // 触发特殊事件
    addBuff?: string;           // 获得临时Buff
  };
  
  // 视觉表现
  animation?: string;           // 播放动画ID
  sfx?: string;                 // 音效ID
}

export class DialogueSystem {
  private _currentNode: IDialogueNode | null = null;
  private _dialogueMap: Map<string, IDialogueNode> = new Map();
  
  public loadDialogueBatch(relativeType: string) {
    const path = `config/dialogues/${relativeType}`;
    resources.load(path, JsonAsset, (err, asset) => {
      if (!err) {
        const nodes: IDialogueNode[] = asset.json;
        nodes.forEach(node => this._dialogueMap.set(node.id, node));
      }
    });
  }
  
  public getNextDialogue(context: GameContext): IDialogueNode | null {
    const director = GameContext.instance.difficultyDirector;
    const spawn = director.calculateIntensity(context);
    
    // 根据生成规则选择合适的对话节点
    const candidates = Array.from(this._dialogueMap.values()).filter(node => {
      // 标签匹配检查、难度检查等
      return true;
    });
    
    if (candidates.length === 0) return null;
    
    // 随机选择 (基于游戏种子保证可复现)
    const rng = new SeededRandom(context.currentSeed + context.currentRound);
    this._currentNode = candidates[rng.range(0, candidates.length)];
    return this._currentNode;
  }
  
  // 处理回答选择
  public selectAnswer(answerId: string, context: GameContext): IAnswerResult {
    if (!this._currentNode) return { success: false };
    
    const answer = this._currentNode.answers.find(a => a.id === answerId);
    if (!answer) return { success: false };
    
    // 应用Buff修正
    const finalOutcomes = this.applyBuffModifiers(answer.outcomes, context);
    
    // 应用属性变化
    context.playerStats.modify({
      reputation: finalOutcomes.reputationDelta,
      sanity: finalOutcomes.sanityDelta,
      redPacket: finalOutcomes.redPacketDelta
    });
    
    // 记录历史
    context.history.push({
      relativeId: this._currentNode.relativeId,
      questionTag: this._currentNode.tags[0],
      answerType: this.calculateAnswerType(finalOutcomes),
      timestamp: Date.now()
    });
    
    return {
      success: true,
      outcomes: finalOutcomes,
      nextNodeId: finalOutcomes.nextDialogueId
    };
  }
  
  private applyBuffModifiers(outcomes: IAnswerOption['outcomes'], context: GameContext) {
    let modified = { ...outcomes };
    
    // 应用所有激活的Buff
    context.activeBuffs.forEach(buffId => {
      // 根据Buff类型修改数值
      if (buffId === 'sweet_talker') {
        modified.reputationDelta *= 1.2;
      }
    });
    
    return modified;
  }
  
  private calculateAnswerType(outcomes: IAnswerOption['outcomes']): string {
    if (outcomes.reputationDelta > 10) return 'perfect';
    if (outcomes.reputationDelta < 0) return 'bad';
    return 'normal';
  }
}
```

---

## 3. UI 系统规范

### 3.1 主游戏场景结构 (`Gameplay.scene`)
**节点层级规范**:

```
Canvas (Node)
├── Background (Sprite)          # 背景图，根据场景切换 (村口/客厅/卧室)
├── VignetteEffect (Sprite)      # 理智值低时的裂纹效果，透明度0-1控制
├── RelativeContainer (Node)     # 亲戚角色容器
│   └── RelativeTemplate (Prefab) # 动态实例化
├── DialoguePanel (Node)         # 对话面板
│   ├── QuestionText (Label)     # 问题文本，字体：Source Han Sans CN Bold
│   ├── RelativeName (Label)     # 亲戚名称标签
│   ├── AnswerContainer (Layout) # 选项容器，Vertical Layout
│   │   ├── AnswerButton (Prefab) # 选项按钮模板，包含Text和Cost图标
│   └── PressureBar (ProgressBar) # 理智值条，蓝色渐变
├── StatsPanel (Node)            # 属性面板 (顶部)
│   ├── ReputationLabel (Label)  # 面子值显示，带图标
│   ├── RedPacketLabel (Label)   # 红包显示，带动画
│   └── BlessingIcons (Layout)   # 当前祝福图标栏
├── ShopModal (Node)             # 商店弹窗 (默认隐藏)
│   ├── ItemGrid (GridLayout)    # 道具网格
│   └── CloseButton (Button)
└── ScreenEffects (Node)         # 全屏特效层
    ├── PerfectEffect (Particle) # 完美回答特效
    └── AwkwardEffect (Animation) # 尴尬沉默动画 (乌鸦)
```

### 3.2 UI 控制器代码规范

#### 3.2.1 对话面板控制器 (`DialoguePanel.ts`)
**文件路径**: `assets/scripts/ui/DialoguePanel.ts`

```typescript
import { _decorator, Component, Label, Layout, instantiate, Prefab, Button, tween, Vec3 } from 'cc';
import { DialogueSystem, IDialogueNode, IAnswerOption } from '../gameplay/DialogueSystem';
import { GameContext } from '../gameplay/GameContext';

const { ccclass, property } = _decorator;

@ccclass('DialoguePanel')
export class DialoguePanel extends Component {
  @property(Label)
  private questionLabel: Label | null = null;
  
  @property(Label)
  private relativeNameLabel: Label | null = null;
  
  @property(Layout)
  private answerContainer: Layout | null = null;
  
  @property(Prefab)
  private answerButtonPrefab: Prefab | null = null;
  
  @property(ProgressBar)
  private sanityBar: ProgressBar | null = null;
  
  private _dialogueSystem: DialogueSystem;
  
  onLoad() {
    this._dialogueSystem = new DialogueSystem();
    // 订阅属性变化
    EventBus.on(PlayerStats.EVENT_CHANGE, this.onStatsChange, this);
  }
  
  public showDialogue(node: IDialogueNode) {
    if (!this.questionLabel || !this.relativeNameLabel) return;
    
    // 设置问题文本
    this.questionLabel.string = node.question;
    this.relativeNameLabel.string = this.getRelativeName(node.relativeId);
    
    // 清空旧选项
    this.answerContainer.node.removeAllChildren();
    
    // 生成选项按钮
    node.answers.forEach((answer, index) => {
      // 检查是否满足显示条件 (如需要特定Buff)
      if (answer.requiredBlessing && 
          !GameContext.instance.activeBuffs.includes(answer.requiredBlessing)) {
        return;
      }
      
      const btnNode = instantiate(this.answerButtonPrefab);
      const btn = btnNode.getComponent(AnswerButton);
      btn.setup(answer, () => this.onAnswerSelected(answer));
      
      // 入场动画
      btnNode.setPosition(new Vec3(300, 0, 0)); // 从右侧滑入
      tween(btnNode)
        .to(0.3, { position: new Vec3(0, 0, 0) }, { easing: 'backOut' })
        .start();
      
      this.answerContainer.node.addChild(btnNode);
    });
    
    // 理智消耗预警
    if (node.pressureCost > 20) {
      this.showHighPressureWarning();
    }
  }
  
  private onAnswerSelected(answer: IAnswerOption) {
    const result = GameContext.instance.dialogueSystem.selectAnswer(
      answer.id, 
      GameContext.instance
    );
    
    if (result.success) {
      this.playOutcomeFeedback(result.outcomes);
      
      // 延迟加载下一条对话
      this.scheduleOnce(() => {
        const nextNode = this._dialogueSystem.getNextDialogue(GameContext.instance);
        if (nextNode) {
          this.showDialogue(nextNode);
        } else {
          EventBus.emit('round_end');
        }
      }, 1.5);
    }
  }
  
  private playOutcomeFeedback(outcomes: IAnswerOption['outcomes']) {
    // 根据结果播放不同特效
    if (outcomes.reputationDelta > 10) {
      // 完美回答：金色烟花
      UIManager.instance.playEffect('perfect');
    } else if (outcomes.reputationDelta < 0) {
      // 负面：红屏闪烁
      UIManager.instance.playEffect('damage');
    }
  }
  
  private onStatsChange(stats: IPlayerStats) {
    // 更新理智条
    if (this.sanityBar) {
      this.sanityBar.progress = stats.sanity / 100;
      
      // 低理智视觉效果
      if (stats.sanity < 30) {
        this.node.parent.getChildByName('VignetteEffect')?.getComponent(Sprite)
          ?.scheduleOnce(() => {
            // 显示裂纹
          });
      }
    }
  }
}
```

#### 3.2.2 商店系统 (`ShopPanel.ts`)
**文件路径**: `assets/scripts/ui/ShopPanel.ts`

```typescript
interface IShopItem {
  id: string;
  name: string;
  cost: number;
  icon: string;
  effect: string;
  usable: boolean;  // 是否一次性道具
}

@ccclass('ShopPanel')
export class ShopPanel extends Component {
  @property(Node)
  private itemContainer: Node | null = null;
  
  @property(Prefab)
  private itemCardPrefab: Prefab | null = null;
  
  private _items: IShopItem[] = [];
  
  onEnable() {
    this.loadShopItems();
  }
  
  private loadShopItems() {
    // 从配置加载
    resources.load('config/items', JsonAsset, (err, asset) => {
      if (err) return;
      this._items = asset.json;
      this.renderItems();
    });
  }
  
  private renderItems() {
    this.itemContainer.removeAllChildren();
    
    this._items.forEach(item => {
      const card = instantiate(this.itemCardPrefab);
      const ctrl = card.getComponent(ShopItemCard);
      ctrl.init(item, () => this.purchaseItem(item));
      
      // 检查余额是否足够
      const canAfford = GameContext.instance.playerStats.data.redPacket >= item.cost;
      ctrl.setInteractable(canAfford);
      
      this.itemContainer.addChild(card);
    });
  }
  
  private purchaseItem(item: IShopItem) {
    const stats = GameContext.instance.playerStats;
    if (stats.data.redPacket < item.cost) return;
    
    // 扣除红包
    stats.modify({ redPacket: -item.cost });
    
    // 应用效果
    this.applyItemEffect(item);
    
    // 刷新UI
    this.renderItems();
    
    // 播放购买音效
    AudioManager.instance.playSFX('buy');
  }
  
  private applyItemEffect(item: IShopItem) {
    switch(item.id) {
      case 'fake_partner_photo':
        // 免疫感情问题
        GameContext.instance.activeBuffs.push('immune_relationship');
        break;
      case 'medical_report':
        // 结束当前对话
        EventBus.emit('force_end_dialogue');
        break;
      case 'melon_seeds':
        // 跳过对话但扣面子
        GameContext.instance.playerStats.modify({ reputation: -10 });
        EventBus.emit('skip_dialogue');
        break;
    }
  }
}
```

---

## 4. 资源配置规范

### 4.1 对话配置 JSON 格式
**路径**: `assets/resources/config/dialogues/aunt_01.json`

```json
{
  "relativeId": "aunt_wang",
  "type": "investigator",
  "avatar": "characters/aunt_wang",
  "dialogues": [
    {
      "id": "q1_salary",
      "question": "小王啊，你现在一个月挣多少钱啊？",
      "tags": ["salary", "privacy"],
      "difficulty": 2,
      "pressureCost": 10,
      "answers": [
        {
          "id": "a1_honest",
          "text": "如实回答：月薪8000",
          "outcomes": {
            "reputationDelta": -5,
            "sanityDelta": -5,
            "redPacketDelta": 0,
            "nextDialogueId": "q2_comparison"
          }
        },
        {
          "id": "a1_vague",
          "text": "糊弄学：够花，够花",
          "outcomes": {
            "reputationDelta": 0,
            "sanityDelta": -5,
            "redPacketDelta": 0
          }
        },
        {
          "id": "a1_deflect",
          "text": "【太极宗师】反问：阿姨您退休金多少？",
          "requiredBlessing": "master_of_deflection",
          "outcomes": {
            "reputationDelta": 10,
            "sanityDelta": 0,
            "redPacketDelta": 50,
            "triggerEvent": "relative_counter_attack"
          }
        }
      ]
    }
  ]
}
```

### 4.2 祝福配置表
**路径**: `assets/resources/config/blessings.json`

```json
[
  {
    "id": "sweet_talker",
    "name": "嘴甜王者",
    "desc": "所有回答+20%好感，但红包-30%",
    "rarity": "rare",
    "effects": {
      "statModifier": {
        "charm": 0.2,
        "redPacketMultiplier": 0.7
      }
    }
  },
  {
    "id": "master_of_deflection",
    "name": "太极宗师",
    "desc": "解锁转移话题选项，50%概率让亲戚互攻",
    "rarity": "epic",
    "effects": {
      "unlockSkill": ["deflection"]
    }
  }
]
```

### 4.3 预制体组件绑定规范

**RelativeCharacter.prefab 结构**:
```
Node: RelativeCharacter
├── Sprite (Sprite)           # 立绘
├── NameTag (Node)
│   └── Label (Label)         # 名字
├── ChatBubble (Node)         # 聊天气泡 (默认隐藏)
│   ├── Background (Sprite)   # 气泡背景
│   └── Text (Label)          # 文字
└── Animator (Animation)      # 出场/表情动画
```

**组件绑定要求**:
- `RelativeCharacter.ts` 必须绑定在根节点
- 公开属性必须通过 `@property` 装饰器暴露给编辑器：
  - `sprite: Sprite` - 立绘组件
  - `nameLabel: Label` - 名字标签
  - `bubbleNode: Node` - 气泡节点
  - `bubbleText: Label` - 气泡文字

---

## 5. 核心工具类

### 5.1 事件总线 (`EventBus.ts`)
**路径**: `assets/scripts/core/EventBus.ts`

```typescript
export class EventBus {
  private static _events: Map<string, Function[]> = new Map();
  
  public static on(event: string, callback: Function, target?: any) {
    if (!this._events.has(event)) {
      this._events.set(event, []);
    }
    const list = this._events.get(event);
    list.push(callback.bind(target));
  }
  
  public static off(event: string, callback: Function) {
    // 移除监听
  }
  
  public static emit(event: string, ...args: any[]) {
    const list = this._events.get(event);
    if (list) {
      list.forEach(cb => cb(...args));
    }
  }
}
```

### 5.2 存档管理 (`SaveManager.ts`)
**路径**: `assets/scripts/core/SaveManager.ts`

```typescript
export class SaveManager {
  private static readonly KEY_PROGRESS = 'ny_simulator_progress';
  private static readonly KEY_UNLOCKS = 'ny_simulator_unlocks';
  
  // 保存游戏结果
  public static saveGameResult(result: IGameResult) {
    const history = this.getHistory();
    history.push(result);
    sys.localStorage.setItem(this.KEY_PROGRESS, JSON.stringify(history));
    
    // 检查解锁
    this.checkUnlocks(result);
  }
  
  // 获取历史记录
  public static getHistory(): IGameResult[] {
    const data = sys.localStorage.getItem(this.KEY_PROGRESS);
    return data ? JSON.parse(data) : [];
  }
  
  // 检查解锁内容
  private static checkUnlocks(result: IGameResult) {
    const unlocks = new Set<string>();
    
    if (result.ending === 'perfect_son') {
      unlocks.add('character_elite');
    }
    if (result.stats.redPacketEarned > 10000) {
      unlocks.add('scene_bedroom');
    }
    
    sys.localStorage.setItem(this.KEY_UNLOCKS, JSON.stringify([...unlocks]));
  }
}
```

### 5.3 分享系统 (`ShareManager.ts`)
**路径**: `assets/scripts/core/ShareManager.ts` (微信专用)

```typescript
export class ShareManager {
  // 生成分享图
  public static generateShareImage(result: IGameResult): string {
    // 使用 Canvas 绘制
    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    // 绘制背景
    ctx.fillStyle = '#DC143C';
    ctx.fillRect(0, 0, 500, 400);
    
    // 绘制文字
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 30px Arial';
    ctx.fillText(`我在《过年模拟器》中获得了`, 50, 100);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${result.ending}`, 50, 150);
    
    // 生成图片数据
    return canvas.toDataURL('image/png');
  }
  
  // 调用微信分享
  public static shareToWeChat(result: IGameResult) {
    if (!window.wx) return;
    
    const imageUrl = this.generateShareImage(result);
    
    wx.shareAppMessage({
      title: this.getShareTitle(result),
      imageUrl: imageUrl,
      query: `seed=${result.seed}&challenge=1`
    });
  }
  
  private static getShareTitle(result: IGameResult): string {
    const titles = {
      'perfect_son': '完美通关！我是亲戚眼中的别人家的孩子',
      'mental_breakdown': '抗压失败，在饭桌上崩溃了...',
      'escaped_early': '溜了溜了，这饭不吃也罢'
    };
    return titles[result.ending] || '来挑战《过年模拟器》吧！';
  }
}
```

---

## 6. 场景流程控制

### 6.1 游戏流程图 (代码实现)

```typescript
// GameFlowController.ts
export enum GameState {
  BOOT = 0,
  BLESSING_SELECT = 1,    // 选择祝福
  GAMEPLAY = 2,           // 主游戏
  SHOP = 3,               // 年夜饭商店
  RESULT = 4              // 结算
}

@ccclass('GameFlowController')
export class GameFlowController extends Component {
  private _currentState: GameState = GameState.BOOT;
  
  start() {
    this.transitionTo(GameState.BLESSING_SELECT);
  }
  
  public transitionTo(state: GameState) {
    this._currentState = state;
    
    switch(state) {
      case GameState.BLESSING_SELECT:
        director.loadScene('BlessingSelect');
        break;
      case GameState.GAMEPLAY:
        this.startGameplay();
        break;
      case GameState.SHOP:
        this.openShop();
        break;
      case GameState.RESULT:
        this.showResult();
        break;
    }
  }
  
  private startGameplay() {
    // 初始化游戏上下文
    GameContext.instance.resetGame(this._selectedBlessings);
    
    // 加载对话系统
    const ds = new DialogueSystem();
    ds.loadDialogueBatch('mix'); // 加载所有亲戚类型
    
    // 显示第一条对话
    const firstNode = ds.getNextDialogue(GameContext.instance);
    UIManager.instance.showDialogue(firstNode);
  }
}
```

---

## 7. 微信小游戏适配

### 7.1 构建配置要求
**构建面板设置**:
- **游戏名称**: 过年模拟器
- **包名**: com.yourcompany.nysimulator
- **构建路径**: `build/wechatgame`
- **初始场景**: `assets/scenes/Bootstrap.scene`
- **主包压缩类型**: Mini Game Subpackage (小游戏分包)
- **分辨率**: 750 x 1334 (iPhone 标准)

### 7.2 分包策略
```
主包 (main)
├── Bootstrap.scene
├── 核心脚本
└── 首屏资源

分包 subgame:
├── Gameplay.scene
├── 所有对话配置
└── 角色立绘资源

分包 assets:
├── 音效资源
└── 特效资源
```

### 7.3 性能优化清单
- [ ] 亲戚立绘使用图集 (TexturePacker)
- [ ] 对话文本按需加载，使用 `assetManager.loadBundle`
- [ ] 对象池管理亲戚预制体 (PrefabPool)
- [ ] 限制同屏粒子数量 < 50
- [ ] 使用 LabelShadow 替代复杂 UI 阴影

---

## 8. AI Agent 生成指令清单

以下是供 AI Agent 执行的 **生成任务列表**，按优先级排序：

### Phase 1: 基础架构 (必须先生成)
1. **创建目录结构**: 按第1.2节创建全部文件夹
2. **实现核心单例**: `EventBus.ts`, `GameContext.ts`, `SaveManager.ts`
3. **实现属性系统**: `PlayerStats.ts` (带事件通知)
4. **创建 Bootstrap 场景**: 包含 GameContext 持久节点

### Phase 2: 游戏逻辑
5. **实现祝福系统**: `BlessingManager.ts` + `blessings.json` (配置3个示例祝福)
6. **实现对话系统**: `DialogueSystem.ts` + 1个示例亲戚配置 (三姨)
7. **实现难度导演**: `DifficultyDirector.ts` (基础算法)
8. **创建游戏场景**: `Gameplay.scene` 基础节点层级

### Phase 3: UI 系统
9. **创建 UI 预制体**:
   - `AnswerButton.prefab` (选项按钮)
   - `RelativeCharacter.prefab` (亲戚角色)
   - `ShopItemCard.prefab` (商店卡片)
10. **实现面板控制器**: `DialoguePanel.ts`, `ShopPanel.ts`
11. **实现主界面**: 属性栏显示、理智条动画

### Phase 4: 内容与完善
12. **配置内容**:
    - 创建至少 4 个亲戚的 JSON 配置 (侦查型、比较型、说教型、阴阳型)
    - 每个亲戚配置 3-5 个问题
    - 配置商店道具 (假照片、体检报告、瓜子)
13. **实现特效**: 完美回答烟花、尴尬沉默动画
14. **实现分享**: `ShareManager.ts` + 结果生成

### Phase 5: 构建与部署
15. **微信适配**: 添加微信 API 调用、分包配置
16. **构建配置**: 设置构建参数、生成 wechatgame 包
17. **测试指令**: 提供真机调试步骤

---

## 9. 关键代码检查点

AI Agent 生成代码后，必须验证以下检查点：

**类型安全**:
- 所有 `resources.load` 必须指定类型 `JsonAsset`
- 所有事件回调必须使用 `.bind(this)` 或箭头函数

**内存管理**:
- `onDestroy()` 中必须移除所有 EventBus 监听
- 场景切换时必须释放 `Gameplay` 分包资源

**微信兼容**:
- 使用 `sys.platform` 判断平台，避免在浏览器中报错
- 分享功能必须判断 `if (sys.platform === 'WECHAT_GAME')`

**边界处理**:
- 对话配置加载失败时，显示默认提示 "亲戚走开了..."
- 红包值不允许为负数 (Math.max(0, value))

---

这份 SDD 提供了 **从代码结构到配置文件格式** 的完整规范。AI Agent 可以按 **Phase 1-5** 的顺序逐模块生成，每个模块都有明确的文件路径、类名和接口定义。生成完成后，项目应可直接在 Cocos Creator 3.8.5 中打开，构建为微信小游戏并运行。