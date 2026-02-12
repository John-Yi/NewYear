# 过年模拟器 - Cocos Creator 3.8.5 项目设置指南

## 项目概述
这是一个基于Cocos Creator 3.8.5的rogue-lite对话游戏，支持微信小游戏平台。

## 已完成的代码模块

### 核心系统 (Core)
- ✅ `EventBus.ts` - 全局事件系统
- ✅ `PlayerStats.ts` - 玩家属性管理
- ✅ `SaveManager.ts` - 存档系统
- ✅ `ShareManager.ts` - 分享功能
- ✅ `WechatAdapter.ts` - 微信SDK适配

### 游戏逻辑 (Gameplay)
- ✅ `GameContext.ts` - 游戏上下文
- ✅ `BlessingManager.ts` - 祝福系统
- ✅ `DifficultyDirector.ts` - 难度调节
- ✅ `DialogueSystem.ts` - 对话系统

### UI系统 (UI)
- ✅ `UIManager.ts` - UI管理器
- ✅ `DialoguePanel.ts` - 对话面板
- ✅ `ShopPanel.ts` - 商店面板
- ✅ `BlessingSelect.ts` - 祝福选择
- ✅ `MainMenu.ts` - 主菜单
- ✅ `GameplayController.ts` - 游戏控制器
- ✅ `ResultPanel.ts` - 结算面板
- ✅ `Bootstrap.ts` - 启动加载

### 配置数据 (Resources)
- ✅ `blessings.json` - 祝福配置
- ✅ `items.json` - 物品配置
- ✅ `village.json` - 第一章对话

## 场景设置步骤

### 1. 创建场景

#### Bootstrap.scene (启动场景)
1. 创建新场景 `assets/scenes/Bootstrap.scene`
2. 创建Canvas节点
3. 在Canvas下创建：
   - Background (Sprite) - 背景图
   - ProgressBar (UI组件) - 进度条
   - StatusLabel (Label) - 状态文字
   - TipLabel (Label) - 提示文字
4. 将 `Bootstrap.ts` 挂载到Canvas节点
5. 在Inspector中绑定对应的UI组件

#### MainMenu.scene (主菜单)
1. 创建新场景 `assets/scenes/MainMenu.scene`
2. 创建Canvas节点
3. 在Canvas下创建：
   - TitleLabel (Label) - 标题
   - ChapterContainer (Node) - 章节按钮容器
   - StatsPanel (Node) - 统计面板
   - SettingsButton (Button) - 设置按钮
4. 将 `MainMenu.ts` 挂载到Canvas节点
5. 绑定对应的UI引用

#### Gameplay.scene (游戏场景)
1. 创建新场景 `assets/scenes/Gameplay.scene`
2. 创建Canvas节点
3. 在Canvas下创建：
   - DialoguePanel (Node) - 对话面板容器
     - CharacterImage (Sprite) - 角色图片
     - NameLabel (Label) - 角色名
     - DialogueText (RichText) - 对话文本
     - AnswerContainer (Node) - 答案按钮容器
   - TopBar (Node) - 顶部状态栏
     - ReputationLabel (Label) - 声望
     - SanityLabel (Label) - 理智
     - RedPacketLabel (Label) - 红包
   - ShopButton (Button) - 商店按钮
   - PauseButton (Button) - 暂停按钮
   - PausePanel (Node) - 暂停面板
4. 将 `GameplayController.ts` 挂载到Canvas节点
5. 将 `DialoguePanel.ts` 挂载到DialoguePanel节点

#### BlessingSelect.scene (祝福选择)
1. 创建新场景 `assets/scenes/BlessingSelect.scene`
2. 创建Canvas节点
3. 在Canvas下创建：
   - TitleLabel (Label) - 标题
   - BlessingContainer (Node) - 祝福卡片容器
   - ConfirmButton (Button) - 确认按钮
4. 将 `BlessingSelect.ts` 挂载到Canvas节点

### 2. 创建预制体 (Prefabs)

在 `assets/prefabs/` 目录下创建：

#### AnswerButton.prefab
- 根节点：Button
- 子节点：Label (答案文字)
- 添加自定义属性：answerIndex (number)

#### RelativeCharacter.prefab
- 根节点：Node
- 子节点：
  - Sprite (角色图片)
  - NameLabel (Label)
  - MoodIndicator (Sprite) - 心情指示器

#### ShopItem.prefab
- 根节点：Button
- 子节点：
  - Icon (Sprite)
  - NameLabel (Label)
  - PriceLabel (Label)
  - DescLabel (Label)

#### BlessingCard.prefab
- 根节点：Button
- 子节点：
  - Icon (Sprite)
  - NameLabel (Label)
  - DescLabel (Label)
  - RarityFrame (Sprite) - 稀有度边框

#### ResultPanel.prefab
- 根节点：Node
- 子节点：
  - Background (Sprite)
  - EndingLabel (Label)
  - StatsLabel (Label)
  - TimeLabel (Label)
  - ShareButton (Button)
  - RetryButton (Button)
  - MenuButton (Button)

### 3. 项目设置

#### 构建设置
1. 打开 `Project -> Project Settings`
2. 设置启动场景为 `Bootstrap.scene`
3. 配置其他场景到场景列表

#### 微信小游戏配置
1. 打开 `Project -> Build`
2. 选择 `WeChat Game` 平台
3. 设置AppID（你的微信小程序ID）
4. 配置远程资源地址（如果使用）

### 4. 资源准备

#### 图片资源 (assets/textures/)
需要准备以下图片：
- `bg_bootstrap.png` - 启动背景
- `bg_mainmenu.png` - 主菜单背景
- `bg_gameplay.png` - 游戏背景
- `bg_blessing.png` - 祝福选择背景
- `character_*.png` - 角色图片（大伯、三姑、表弟等）
- `icon_reputation.png` - 声望图标
- `icon_sanity.png` - 理智图标
- `icon_redpacket.png` - 红包图标
- `icon_blessing_*.png` - 祝福图标
- `frame_common.png` - 普通边框
- `frame_rare.png` - 稀有边框
- `frame_epic.png` - 史诗边框
- `frame_legend.png` - 传说边框

#### 字体资源 (assets/fonts/)
- `main_font.ttf` - 主字体

### 5. 运行测试

1. 在Cocos Creator中点击 `Preview` 按钮
2. 检查控制台是否有错误
3. 测试各个功能：
   - 启动加载
   - 主菜单
   - 章节选择
   - 祝福选择
   - 对话系统
   - 商店系统
   - 分享功能

## 常见问题

### Q: 提示找不到模块？
A: 确保所有文件路径正确，TypeScript编译没有错误。

### Q: 资源加载失败？
A: 检查 `resources` 目录下的JSON文件是否存在。

### Q: UI不显示？
A: 检查Canvas的渲染模式，确保UI组件正确绑定。

### Q: 微信API报错？
A: 在浏览器预览时微信API不可用，使用 `WechatAdapter.isWeChat()` 检查环境。

## 后续优化建议

1. **动画系统**：添加角色表情动画、UI过渡动画
2. **音效系统**：添加背景音乐和音效
3. **粒子效果**：添加红包、祝福特效
4. **数据埋点**：添加游戏数据分析
5. **多语言支持**：支持简体中文、繁体中文等

## 联系支持

如有问题，请参考Cocos Creator官方文档或联系开发团队。
