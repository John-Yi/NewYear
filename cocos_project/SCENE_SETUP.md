# 场景搭建详细指南

## 概述
本指南帮助你在Cocos Creator 3.8.5中快速搭建游戏场景。

---

## 1. Bootstrap.scene（启动场景）设置

### 已创建的基础结构
场景已包含：
- Canvas节点（设计分辨率750x1334）
- Background节点（空Sprite占位）
- ProgressBar节点（进度条占位）
- StatusLabel节点（显示"正在加载..."）

### 需要添加的组件

1. **选中Canvas节点**
2. **添加组件** → **自定义脚本** → **Bootstrap.ts**
3. **在Inspector中绑定以下属性**：

| 属性名 | 绑定节点 | 说明 |
|--------|----------|------|
| progressBar | ProgressBar | 进度条Sprite |
| statusLabel | StatusLabel | 状态文字Label |
| tipLabel | （新建） | 提示文字Label |

### 可选：添加背景图
1. 导入背景图到 `assets/texture/bg/`
2. 选中Background节点
3. 在Sprite组件中选择背景图

---

## 2. MainMenu.scene（主菜单）设置

### 已创建的基础结构
- Canvas节点
- TitleLabel节点（显示"🧧 过年模拟器 🧧"）

### 需要添加的内容

#### 2.1 添加章节按钮容器
1. 在Canvas下创建空节点，命名为 **ChapterContainer**
2. 添加 **Layout组件**：
   - Type: VERTICAL
   - Padding: 20
   - Spacing: 20
   - Resize Mode: CONTAINER

#### 2.2 添加章节按钮预制体
1. 创建Button节点作为预制体
2. 命名为 **ChapterButton.prefab** 保存到 `assets/resources/prefabs/ui/`
3. 结构：
   ```
   ChapterButton (Button)
   ├── Background (Sprite)
   ├── TitleLabel (Label) - 章节名
   ├── DescLabel (Label) - 描述
   └── LockIcon (Sprite) - 锁图标
   ```

#### 2.3 绑定MainMenu.ts
1. 选中Canvas节点
2. 添加 **MainMenu.ts**
3. 绑定属性：
   - chapterContainer → ChapterContainer
   - chapterButtonPrefab → ChapterButton.prefab
   - titleLabel → TitleLabel

---

## 3. BlessingSelect.scene（祝福选择）设置

### 基础结构
- Canvas节点

### 需要添加的内容

#### 3.1 创建UI布局
```
Canvas
├── TitleLabel (Label) - "选择你的祝福"
├── SubtitleLabel (Label) - "这些祝福将在下一章生效"
├── BlessingContainer (Node) - 祝福卡片容器
│   └── 添加Layout组件 (HORIZONTAL, Spacing: 30)
├── RerollButton (Button) - 刷新按钮
└── ConfirmButton (Button) - 确认按钮
```

#### 3.2 创建祝福卡片预制体
**BlessingCard.prefab**：
```
BlessingCard (Button)
├── Background (Sprite) - 背景
├── Frame (Sprite) - 稀有度边框
├── Icon (Sprite) - 祝福图标
├── NameLabel (Label) - 祝福名称
├── DescLabel (Label) - 描述
└── RarityLabel (Label) - 稀有度
```

#### 3.3 绑定BlessingSelect.ts
绑定属性：
- titleLabel → TitleLabel
- cardContainer → BlessingContainer
- cardPrefab → BlessingCard.prefab
- rerollButton → RerollButton
- confirmButton → ConfirmButton

---

## 4. Gameplay.scene（游戏场景）设置

### 基础结构
- Canvas节点

### 需要添加的内容

#### 4.1 创建顶部状态栏
```
Canvas
├── TopBar (Node)
│   ├── ReputationIcon (Sprite)
│   ├── ReputationLabel (Label) - "声望: 100"
│   ├── SanityIcon (Sprite)
│   ├── SanityLabel (Label) - "理智: 100"
│   ├── RedPacketIcon (Sprite)
│   └── RedPacketLabel (Label) - "红包: 0"
```

#### 4.2 创建对话面板
```
Canvas
├── DialoguePanel (Node)
│   ├── CharacterImage (Sprite) - 角色立绘
│   ├── NameLabel (Label) - 角色名
│   ├── DialogueBox (Sprite) - 对话框背景
│   │   └── DialogueText (RichText) - 对话文本
│   └── AnswerContainer (Node) - 答案按钮容器
│       └── 添加Layout组件 (VERTICAL)
```

#### 4.3 创建功能按钮
```
Canvas
├── ShopButton (Button) - 商店按钮
├── PauseButton (Button) - 暂停按钮
└── PausePanel (Node) - 暂停面板（默认隐藏）
    ├── ResumeButton (Button)
    ├── SaveQuitButton (Button)
    └── SettingsButton (Button)
```

#### 4.4 创建答案按钮预制体
**AnswerButton.prefab**：
```
AnswerButton (Button)
├── Background (Sprite)
└── TextLabel (Label) - 答案文字
```

#### 4.5 绑定脚本

**Canvas节点**添加 **GameplayController.ts**：
| 属性 | 绑定节点 |
|------|----------|
| dialoguePanel | DialoguePanel |
| shopButton | ShopButton |
| pauseButton | PauseButton |
| pausePanel | PausePanel |
| debugLabel | （可选） |

**DialoguePanel节点**添加 **DialoguePanel.ts**：
| 属性 | 绑定节点 |
|------|----------|
| characterImage | CharacterImage |
| nameLabel | NameLabel |
| dialogueText | DialogueText |
| answerContainer | AnswerContainer |
| answerButtonPrefab | AnswerButton.prefab |

---

## 5. 预制体创建清单

### UI预制体（assets/resources/prefabs/ui/）

| 预制体名 | 用途 | 关键组件 |
|----------|------|----------|
| AnswerButton.prefab | 答案选项 | Button + Label |
| BlessingCard.prefab | 祝福卡片 | Button + 多个Label |
| ChapterButton.prefab | 章节按钮 | Button + 2个Label |
| ShopItem.prefab | 商店物品 | Button + Icon + Label |
| ResultPanel.prefab | 结算面板 | Panel + 多个Label + Button |

### 角色预制体（assets/resources/prefabs/relatives/）

| 预制体名 | 用途 |
|----------|------|
| RelativeCharacter.prefab | 通用角色立绘容器 |

结构：
```
RelativeCharacter (Node)
├── Avatar (Sprite) - 角色头像
├── NameTag (Sprite) - 名字标签背景
│   └── NameLabel (Label) - 角色名
└── MoodIndicator (Sprite) - 心情指示器
```

---

## 6. 资源导入清单

### 图片资源（assets/texture/）

#### 背景图（bg/）
- bg_bootstrap.png - 启动背景
- bg_mainmenu.png - 主菜单背景
- bg_blessing.png - 祝福选择背景
- bg_gameplay.png - 游戏背景（通用）
- bg_livingroom.png - 客厅背景
- bg_bedroom.png - 卧室背景
- bg_dinner.png - 年夜饭背景

#### 角色立绘（characters/）
- uncle1.png - 大伯
- aunt2.png - 三姑
- cousin3.png - 表弟
- aunt1.png - 大姑
- aunt2.png - 二姨
- uncle3.png - 三舅
- cousin_male.png - 表哥
- cousin_female.png - 表妹
- grandpa.png - 爷爷
- grandma.png - 奶奶
- father.png - 爸爸
- mother.png - 妈妈

#### UI图标（ui/）
- icon_reputation.png - 声望图标
- icon_sanity.png - 理智图标
- icon_redpacket.png - 红包图标
- icon_blessing_common.png - 普通祝福
- icon_blessing_rare.png - 稀有祝福
- icon_blessing_epic.png - 史诗祝福
- icon_blessing_legend.png - 传说祝福
- frame_common.png - 普通边框
- frame_rare.png - 稀有边框
- frame_epic.png - 史诗边框
- frame_legend.png - 传说边框
- icon_lock.png - 锁图标

---

## 7. 快速测试步骤

1. **打开Bootstrap.scene**
2. **点击Preview按钮**
3. **检查控制台**：
   - 无红色错误
   - 显示"正在初始化..."
   - 显示"加载完成"
4. **自动跳转到MainMenu.scene**
5. **点击第一章按钮**
6. **选择祝福**
7. **进入Gameplay.scene测试对话**

---

## 8. 常见问题

### Q: 场景跳转失败？
A: 检查 `UIManager.ts` 中的场景名是否与文件名一致

### Q: 对话不显示？
A: 检查 `village.json` 是否在 `assets/resources/config/dialogues/` 目录

### Q: 按钮点击无反应？
A: 确保Button组件的Click Events已绑定脚本方法

### Q: 文字显示乱码？
A: 在Label组件中更换字体或启用系统字体

---

完成以上步骤后，游戏应该可以正常运行了！
