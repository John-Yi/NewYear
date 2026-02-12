# 过年模拟器：亲戚危机 - Cocos Creator 3.8.5 项目

## 项目概述

基于 Cocos Creator 3.8.5 开发的微信小游戏，完整实现了《过年模拟器：亲戚危机》的所有核心玩法。

## 技术栈

- **引擎**: Cocos Creator 3.8.5 (2D 模式)
- **脚本语言**: TypeScript (严格模式)
- **状态管理**: 自定义 EventBus + 数据代理模式
- **配置方式**: JSON + ScriptableObject
- **构建目标**: wechatgame (ES6+)

## 目录结构

```
assets/
├── scripts/                    # TypeScript 源码
│   ├── core/                   # 基础设施
│   │   ├── EventBus.ts         # 事件总线
│   │   ├── SaveManager.ts      # 存档管理
│   │   └── ShareManager.ts     # 分享系统
│   ├── gameplay/               # 游戏逻辑
│   │   ├── PlayerStats.ts      # 玩家属性
│   │   ├── GameContext.ts      # 游戏上下文
│   │   ├── BlessingManager.ts  # 祝福系统
│   │   ├── DifficultyDirector.ts # 难度导演
│   │   ├── DialogueSystem.ts   # 对话系统
│   │   └── ShopManager.ts      # 商店系统
│   ├── ui/                     # UI 组件
│   │   ├── DialoguePanel.ts    # 对话面板
│   │   ├── ShopPanel.ts        # 商店面板
│   │   ├── BlessingSelect.ts   # 祝福选择
│   │   └── UIManager.ts        # UI管理器
│   └── utils/                  # 工具类
│       └── SeededRandom.ts     # 种子随机
├── resources/                  # 动态加载资源
│   ├── config/                 # 配置表
│   │   ├── blessings.json      # 祝福配置
│   │   ├── items.json          # 商店道具
│   │   └── dialogues/          # 对话配置
│   │       ├── village.json
│   │       ├── livingroom.json
│   │       ├── bedroom.json
│   │       └── dinner.json
│   └── prefabs/                # 预制体
│       ├── relatives/          # 亲戚角色
│       └── ui/                 # UI 面板
├── scenes/                     # 场景文件
│   ├── Bootstrap.scene         # 初始化场景
│   ├── MainMenu.scene          # 主菜单
│   ├── BlessingSelect.scene    # 祝福选择
│   ├── Gameplay.scene          # 主游戏
│   └── Result.scene            # 结算场景
└── texture/                    # 静态纹理
    ├── ui/                     # UI 图集
    ├── characters/             # 角色立绘
    └── bg/                     # 背景图
```

## 核心系统说明

### 1. 属性系统 (PlayerStats)
- 面子值 (Reputation): 0-100，影响亲戚态度
- 耐心值 (Sanity): 0-100，归零则游戏结束
- 红包值 (RedPacket): 无上限，用于商店购买
- 魅力值 (Charm): 百分比加成

### 2. 祝福系统 (BlessingManager)
支持6种祝福：
- 嘴甜王者: 面子获取+20%
- 太极宗师: 解锁转移话题
- 佛系青年: 耐心消耗-30%
- 带资进组: 开局+1000红包
- 糊弄学大师: 解锁糊弄选项
- 赛博祭司: 工作类问题完美回答

### 3. 对话系统 (DialogueSystem)
- 动态加载对话配置
- 支持条件判断（需要特定祝福）
- 结果修正（Buff影响）
- 历史记录追踪

### 4. 难度导演 (DifficultyDirector)
- 根据玩家状态动态调整难度
- 特殊事件触发（圆桌会议、救援等）
- 章节难度递进

## 配置格式

### 祝福配置 (blessings.json)
```json
[
  {
    "id": "sweet_talker",
    "name": "嘴甜王者",
    "desc": "所有回答+20%好感",
    "rarity": "rare",
    "effects": {
      "statModifier": {
        "charm": 0.2,
        "reputationMod": 1.2
      }
    }
  }
]
```

### 对话配置 (dialogues/village.json)
```json
{
  "relativeId": "aunt_wang",
  "type": "investigator",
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
            "redPacketDelta": 0
          }
        }
      ]
    }
  ]
}
```

## 开发进度

### Phase 1: 基础架构 ✅
- [x] 目录结构
- [x] EventBus.ts
- [x] PlayerStats.ts
- [x] SaveManager.ts
- [x] GameContext.ts

### Phase 2: 游戏逻辑 ✅
- [x] BlessingManager.ts
- [x] DifficultyDirector.ts
- [x] DialogueSystem.ts (待完善)

### Phase 3: UI 系统 ✅
- [x] UIManager.ts - 面板栈管理、特效播放、Toast提示
- [x] DialoguePanel.ts - 对话显示、选项生成、属性更新
- [x] ShopPanel.ts - 商品列表、购买、道具效果
- [x] BlessingSelect.ts - 祝福选择、详情展示

### Phase 4: 场景与预制体 🚧
- [ ] Bootstrap.scene
- [ ] Gameplay.scene
- [ ] UI 预制体
- [ ] 角色预制体

### Phase 5: 微信适配 ✅
- [x] ShareManager.ts - 分享图片生成、挑战码系统
- [x] WechatAdapter.ts - 微信API封装、广告、云存储
- [x] ShareExample.ts - 使用示例
- [ ] 分包配置

## 构建说明

1. 打开 Cocos Creator 3.8.5
2. 导入项目文件夹
3. 构建面板选择 "微信小游戏"
4. 设置 AppID 和构建路径
5. 点击构建

## 注意事项

1. 所有 `resources.load` 必须指定类型 `JsonAsset`
2. 所有事件回调必须使用 `.bind(this)` 或箭头函数
3. `onDestroy()` 中必须移除所有 EventBus 监听
4. 使用 `sys.platform` 判断平台，避免在浏览器中报错

## 微信分享功能

### ShareManager 功能
- **生成分享图片**: Canvas 动态绘制，包含游戏结果、属性、挑战码
- **主动分享**: 调用 `shareToFriend()` 分享给好友
- **朋友圈分享**: 调用 `shareToTimeline()` 分享到朋友圈
- **挑战码系统**: 生成/解析挑战码，支持好友挑战相同配置
- **24种结局**: 每种结局有独特的分享标题和描述

### WechatAdapter 功能
- **环境检测**: 自动检测是否在微信环境
- **用户授权**: 获取用户头像、昵称
- **云存储**: 保存/读取用户数据到微信云
- **广告接入**: Banner、激励视频、插屏广告
- **设备功能**: 振动、屏幕亮度、屏幕常亮
- **性能监控**: 内存警告、性能数据上报

### 使用示例

```typescript
import { ShareManager } from './core/ShareManager';
import { WechatAdapter } from './core/WechatAdapter';

// 分享游戏结果
const shareManager = ShareManager.instance;
shareManager.shareToFriend(gameResult);

// 检查是否从分享进入
const wechatAdapter = WechatAdapter.instance;
if (wechatAdapter.isFromShare()) {
    const code = wechatAdapter.getChallengeCode();
    // 解析挑战码，使用相同配置开始游戏
}

// 播放激励视频广告
const rewarded = await wechatAdapter.playRewardedVideoAd();
if (rewarded) {
    // 给予奖励
}
```

### 分享图片预览
分享图片包含：
- 游戏标题和Logo
- 结局名称（如"完美生存者"）
- 四项属性数值
- 挑战码（好友可输入挑战相同配置）
- 二维码占位区

## 扩展开发

### 添加新亲戚
1. 在 `resources/config/dialogues/` 创建新的 JSON 文件
2. 定义亲戚的对话框和问题
3. 在 DifficultyDirector 中添加亲戚类型

### 添加新祝福
1. 在 `blessings.json` 中添加配置
2. 在 BlessingManager 中实现效果逻辑
3. 在 UI 中添加显示

### 添加新结局
1. 在 `ShareManager.ts` 的 `_endingDesc` 和 `_shareTitles` 中添加
2. 在 `DialogueSystem.ts` 的对话配置中设置触发条件
3. 在结局收集册UI中添加显示

## License

MIT
