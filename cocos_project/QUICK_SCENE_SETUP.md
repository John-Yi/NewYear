# 快速场景搭建指南

## 问题说明
Cocos Creator的场景文件（.scene）是复杂的JSON格式，手动编写容易出错。推荐使用以下两种方法：

---

## 方法一：使用场景搭建脚本（推荐）

### 步骤：

1. **打开Cocos Creator**，加载项目

2. **创建空场景**：
   - 文件 → 新建场景
   - 保存为 `Bootstrap.scene`

3. **创建空节点**：
   - 在层级管理器中右键 → 创建节点
   - 命名为 `SceneSetup`

4. **挂载脚本**：
   - 将 `SceneSetup.ts` 拖到节点上
   - 保存场景

5. **运行场景搭建**：
   - 点击编辑器顶部的 **Preview** 按钮
   - 打开浏览器控制台（F12）
   - 在控制台输入：
     ```javascript
     // 获取场景搭建组件
     const setup = cc.director.getScene().getChildByName('SceneSetup').getComponent('SceneSetup');
     
     // 创建Bootstrap场景
     setup.setupBootstrap();
     ```

6. **保存场景**：
   - 在编辑器中按 Ctrl+S 保存

7. **绑定脚本**：
   - 选中Canvas节点
   - 添加组件 → 自定义脚本 → Bootstrap.ts
   - 在Inspector中绑定对应的UI节点

---

## 方法二：手动创建（更可控）

### Bootstrap.scene 结构：

```
Canvas (添加Canvas组件)
├── Background (Sprite)
│   └── 设置背景图为bg_bootstrap.svg
├── ProgressBar (空节点)
│   ├── BarBackground (Sprite, 灰色)
│   └── BarFill (Sprite, 金色, 类型设为FILLED)
├── StatusLabel (Label)
│   └── 文字: "正在加载..."
└── TipLabel (Label)
    └── 文字: "提示：遇到亲戚盘问时保持冷静"
```

### MainMenu.scene 结构：

```
Canvas
├── Background (Sprite)
├── TitleLabel (Label)
│   └── 文字: "🧧 过年模拟器 🧧"
├── ChapterContainer (空节点, 添加Layout组件)
│   ├── ChapterButton_1 (Button)
│   ├── ChapterButton_2 (Button)
│   ├── ChapterButton_3 (Button)
│   └── ChapterButton_4 (Button)
└── SettingsButton (Button)
```

### Gameplay.scene 结构：

```
Canvas
├── TopBar (空节点)
│   ├── ReputationLabel (Label) - "👑 100"
│   ├── SanityLabel (Label) - "🧠 100"
│   └── RedPacketLabel (Label) - "🧧 0"
├── CharacterImage (Sprite) - 角色立绘
├── DialogueBox (Sprite, 米黄色背景)
│   ├── NameLabel (Label) - 角色名
│   └── DialogueText (Label) - 对话内容
├── AnswerContainer (空节点, Layout组件)
│   ├── AnswerButton_1 (Button)
│   ├── AnswerButton_2 (Button)
│   └── AnswerButton_3 (Button)
├── ShopButton (Button)
└── PauseButton (Button)
```

### BlessingSelect.scene 结构：

```
Canvas
├── Background (Sprite)
├── TitleLabel (Label) - "选择你的祝福"
├── SubtitleLabel (Label) - "这些祝福将在下一章生效"
├── BlessingContainer (空节点, Layout组件)
│   ├── BlessingCard_1 (Button, 灰色)
│   ├── BlessingCard_2 (Button, 蓝色)
│   └── BlessingCard_3 (Button, 紫色)
└── ConfirmButton (Button, 金色)
```

---

## 方法三：使用我提供的预制场景

由于手动创建场景比较繁琐，我建议：

1. **在Cocos Creator中打开项目**
2. **创建新场景**
3. **复制以下代码到控制台运行**，自动创建完整场景：

```javascript
// 创建Bootstrap场景完整结构
(function createBootstrap() {
    const scene = cc.director.getScene();
    
    // 清理现有节点
    scene.children.forEach(child => child.destroy());
    
    // 创建Canvas
    const canvas = new cc.Node('Canvas');
    scene.addChild(canvas);
    canvas.addComponent(cc.Canvas);
    const uiTransform = canvas.addComponent(cc.UITransform);
    uiTransform.setContentSize(750, 1334);
    
    // 创建背景
    const bg = new cc.Node('Background');
    canvas.addChild(bg);
    bg.addComponent(cc.UITransform).setContentSize(750, 1334);
    bg.addComponent(cc.Sprite).color = cc.Color.RED;
    
    // 创建状态文字
    const label = new cc.Node('StatusLabel');
    canvas.addChild(label);
    label.setPosition(0, -150);
    label.addComponent(cc.UITransform).setContentSize(300, 50);
    const lbl = label.addComponent(cc.Label);
    lbl.string = '正在加载...';
    lbl.fontSize = 30;
    lbl.color = cc.Color.WHITE;
    
    console.log('Bootstrap场景创建完成！');
})();
```

---

## 绑定脚本后的最终步骤

1. **Bootstrap.scene**:
   - Canvas添加Bootstrap.ts
   - 绑定progressBar、statusLabel、tipLabel

2. **MainMenu.scene**:
   - Canvas添加MainMenu.ts
   - 绑定chapterContainer、titleLabel

3. **Gameplay.scene**:
   - Canvas添加GameplayController.ts
   - DialoguePanel添加DialoguePanel.ts
   - 绑定所有UI引用

4. **BlessingSelect.scene**:
   - Canvas添加BlessingSelect.ts
   - 绑定cardContainer、rerollButton、confirmButton

---

## 注意事项

- 场景文件需要在Cocos Creator编辑器中创建和保存
- 手动编辑.scene文件的JSON容易出错
- 建议使用脚本或可视化方式创建
- 所有TypeScript代码已准备就绪，只需绑定到场景节点

---

如果你希望，我可以提供一个Python脚本，自动生成完整的Cocos Creator场景文件。但这可能不如在编辑器中直接创建稳定。
