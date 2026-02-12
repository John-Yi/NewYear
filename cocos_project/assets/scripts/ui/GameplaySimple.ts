/**
 * GameplaySimple - 简化版游戏场景控制器
 * 参考MainMenu的实现方式
 */

import { _decorator, Component, director, Node, Label, Sprite, Color, UITransform, Canvas, Layout, Button, Camera, resources, SpriteFrame, Texture2D } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { DialogueSystem, IDialogueNode, IAnswerOption } from '../gameplay/DialogueSystem';
import { EventBus } from '../core/EventBus';

const { ccclass, property } = _decorator;

@ccclass('GameplaySimple')
export class GameplaySimple extends Component {
    
    // 按钮背景图片路径 - 动态加载（使用免费通用UI素材）
    private readonly framePaths: { [key: string]: string } = {
        'fight': 'texture/uipack/red_button01.png',      // 红色按钮 - 战斗
        'trick': 'texture/uipack/yellow_button01.png',   // 黄色按钮 - 糊弄
        'honest': 'texture/uipack/green_button01.png',   // 绿色按钮 - 诚实
        'default': 'texture/uipack/grey_button01.png'    // 灰色按钮 - 默认
    };
    
    private _gameContext: GameContext;
    private _dialogueSystem: DialogueSystem;
    private _currentNode: IDialogueNode | null = null;
    
    // UI引用
    private _questionLabel: Label | null = null;
    private _relativeNameLabel: Label | null = null;
    private _answerContainer: Layout | null = null;
    private _sanityLabel: Label | null = null;
    private _reputationLabel: Label | null = null;
    private _redPacketLabel: Label | null = null;
    
    onLoad() {
        console.log('[GameplaySimple] 加载游戏场景...');
        
        // 确保GameContext存在
        this._gameContext = GameContext.instance;
        if (!this._gameContext) {
            console.log('[GameplaySimple] 创建GameContext...');
            const gcNode = new Node('GameContext');
            director.getScene().addChild(gcNode);
            this._gameContext = gcNode.addComponent(GameContext);
        }
        
        this._dialogueSystem = this._gameContext.dialogueSystem;
        
        // 创建UI
        this.createUI();
    }
    
    start() {
        // 延迟开始游戏，确保对话加载完成
        this.scheduleOnce(() => {
            this.startGame();
        }, 1);
    }
    
    /**
     * 创建UI
     */
    private createUI(): void {
        // 创建Canvas
        let canvasNode = this.node.getChildByName('Canvas');
        if (!canvasNode) {
            canvasNode = new Node('Canvas');
            this.node.addChild(canvasNode);
            canvasNode.addComponent(Canvas);
            canvasNode.setPosition(375, 667, 0);
            
            const uiTransform = canvasNode.getComponent(UITransform);
            if (uiTransform) {
                uiTransform.setContentSize(750, 1334);
            }
        }
        
        // 创建相机
        let cameraNode = this.node.getChildByName('MainCamera');
        if (!cameraNode) {
            cameraNode = new Node('MainCamera');
            this.node.addChild(cameraNode);
            
            const camera = cameraNode.addComponent(Camera);
            camera.projection = Camera.ProjectionType.ORTHO;
            camera.orthoHeight = 667;
            camera.near = 0.1;
            camera.far = 2000;
            cameraNode.setPosition(375, 667, 1000);
        }
        
        // 创建背景
        const bg = new Node('Background');
        canvasNode.addChild(bg);
        bg.addComponent(UITransform).setContentSize(750, 1334);
        const bgSprite = bg.addComponent(Sprite);
        // 设置颜色需要在有SpriteFrame后，这里先不设置颜色
        // 使用默认白色背景
        
        // 创建状态栏
        this.createStatusBar(canvasNode);
        
        // 创建角色名
        const nameNode = new Node('RelativeName');
        canvasNode.addChild(nameNode);
        nameNode.setPosition(0, 300, 0);
        nameNode.addComponent(UITransform).setContentSize(400, 50);
        this._relativeNameLabel = nameNode.addComponent(Label);
        this._relativeNameLabel.string = '亲戚';
        this._relativeNameLabel.fontSize = 32;
        this._relativeNameLabel.color = new Color(139, 0, 0);
        this._relativeNameLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 创建对话框
        const boxNode = new Node('DialogueBox');
        canvasNode.addChild(boxNode);
        boxNode.setPosition(0, 50, 0);
        boxNode.addComponent(UITransform).setContentSize(650, 200);
        boxNode.addComponent(Sprite).color = new Color(255, 255, 240);
        
        // 对话文本
        const textNode = new Node('QuestionText');
        boxNode.addChild(textNode);
        textNode.setPosition(0, 0, 0);
        textNode.addComponent(UITransform).setContentSize(600, 180);
        this._questionLabel = textNode.addComponent(Label);
        this._questionLabel.string = '加载中...';
        this._questionLabel.fontSize = 24;
        this._questionLabel.color = Color.BLACK;
        this._questionLabel.overflow = Label.Overflow.RESIZE_HEIGHT;
        this._questionLabel.wrap = true;
        
        // 创建选项容器 - 关键：使用Layout组件
        const containerNode = new Node('AnswerContainer');
        canvasNode.addChild(containerNode);
        containerNode.setPosition(0, -250, 0);
        containerNode.addComponent(UITransform).setContentSize(600, 300);
        
        this._answerContainer = containerNode.addComponent(Layout);
        this._answerContainer.type = Layout.Type.VERTICAL;
        this._answerContainer.spacingY = 15;
        this._answerContainer.resizeMode = Layout.ResizeMode.CONTAINER;
    }
    
    /**
     * 创建状态栏
     */
    private createStatusBar(parent: Node): void {
        const statusBar = new Node('StatusBar');
        parent.addChild(statusBar);
        statusBar.setPosition(0, 550, 0);
        statusBar.addComponent(UITransform).setContentSize(700, 60);
        
        // 理智
        const sanityNode = new Node('Sanity');
        statusBar.addChild(sanityNode);
        sanityNode.setPosition(-200, 0, 0);
        sanityNode.addComponent(UITransform).setContentSize(150, 50);
        this._sanityLabel = sanityNode.addComponent(Label);
        this._sanityLabel.string = '🧠 100';
        this._sanityLabel.fontSize = 24;
        this._sanityLabel.color = new Color(147, 112, 219);
        
        // 声望
        const repNode = new Node('Reputation');
        statusBar.addChild(repNode);
        repNode.setPosition(0, 0, 0);
        repNode.addComponent(UITransform).setContentSize(150, 50);
        this._reputationLabel = repNode.addComponent(Label);
        this._reputationLabel.string = '👑 100';
        this._reputationLabel.fontSize = 24;
        this._reputationLabel.color = new Color(255, 215, 0);
        
        // 红包
        const rpNode = new Node('RedPacket');
        statusBar.addChild(rpNode);
        rpNode.setPosition(200, 0, 0);
        rpNode.addComponent(UITransform).setContentSize(150, 50);
        this._redPacketLabel = rpNode.addComponent(Label);
        this._redPacketLabel.string = '🧧 0';
        this._redPacketLabel.fontSize = 24;
        this._redPacketLabel.color = new Color(220, 20, 60);
    }
    
    /**
     * 开始游戏
     */
    private startGame(): void {
        console.log('[GameplaySimple] 开始游戏');
        
        // 检查是否需要初始化
        if (!this._gameContext.playerStats) {
            this._gameContext.initialize('village');
            this._gameContext.startChapter('village');
        }
        
        // 获取第一条对话
        const node = this._gameContext.getNextDialogue();
        if (node) {
            this.showDialogue(node);
        } else {
            this._questionLabel.string = '亲戚们暂时离开了...';
        }
    }
    
    /**
     * 显示对话
     */
    private showDialogue(node: IDialogueNode): void {
        this._currentNode = node;
        
        // 更新角色名
        this._relativeNameLabel.string = this.getRelativeName(node.relativeId);
        
        // 更新对话文本
        this._questionLabel.string = node.question;
        
        // 更新状态显示
        this.updateStatusDisplay();
        
        // 生成选项
        this.generateOptions(node);
    }
    
    /**
     * 生成选项
     */
    private generateOptions(node: IDialogueNode): void {
        if (!this._answerContainer) return;
        
        // 清空旧选项
        this._answerContainer.node.removeAllChildren();
        
        // 创建新选项
        node.answers.forEach((answer, index) => {
            this.createOptionButton(answer, index);
        });
        
        // 强制更新Layout
        this._answerContainer.updateLayout();
    }
    
    /**
     * 创建选项按钮 - 使用图片作为背景
     */
    private createOptionButton(answer: IAnswerOption, index: number): void {
        if (!this._answerContainer) return;
        
        // 创建按钮容器
        const btnNode = new Node(`Option_${index}`);
        this._answerContainer.node.addChild(btnNode);
        btnNode.addComponent(UITransform).setContentSize(580, 70);
        
        // 创建背景Sprite（使用图片）
        const bgNode = new Node('Background');
        btnNode.addChild(bgNode);
        bgNode.setPosition(0, 0, 0);
        bgNode.addComponent(UITransform).setContentSize(580, 70);
        const bgSprite = bgNode.addComponent(Sprite);
        
        // 根据标签选择对应的UI图片路径
        const framePath = this.framePaths[answer.tag] || this.framePaths['default'];
        
        // 动态加载 Texture2D 并创建 SpriteFrame
        resources.load(framePath, Texture2D, (err: any, texture: Texture2D) => {
            if (err) {
                console.warn(`[GameplaySimple] 加载图片失败: ${framePath}`, err);
                // 后备方案：使用纯色
                bgSprite.color = this.getTagColor(answer.tag);
            } else {
                // 从 Texture2D 创建 SpriteFrame
                const spriteFrame = new SpriteFrame();
                spriteFrame.texture = texture;
                bgSprite.spriteFrame = spriteFrame;
                bgSprite.color = Color.WHITE;
                console.log(`[GameplaySimple] 使用动态加载图片背景: ${answer.tag}`);
            }
        });
        
        // 创建文字Label
        const textNode = new Node('Text');
        btnNode.addChild(textNode);
        textNode.setPosition(0, 0, 1); // Z轴1，在背景之上
        textNode.addComponent(UITransform).setContentSize(550, 60);
        const textLabel = textNode.addComponent(Label);
        textLabel.string = answer.text;
        textLabel.fontSize = 20;
        textLabel.color = Color.WHITE;
        textLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        textLabel.overflow = Label.Overflow.SHRINK;
        
        // 添加按钮组件（用于点击事件）
        const button = btnNode.addComponent(Button);
        button.node.on(Button.EventType.CLICK, () => {
            this.onAnswerSelected(answer);
        });
    }
    
    /**
     * 获取标签对应的颜色（后备方案）
     */
    private getTagColor(tag: string): Color {
        const colors: { [key: string]: Color } = {
            'fight': new Color(180, 30, 30),   // 红色
            'trick': new Color(100, 50, 150),  // 紫色
            'honest': new Color(30, 120, 30),  // 绿色
            'default': new Color(139, 0, 0)    // 深红
        };
        return colors[tag] || colors['default'];
    }
    
    /**
     * 选择回答
     */
    private onAnswerSelected(answer: IAnswerOption): void {
        console.log('[GameplaySimple] 选择回答:', answer.text, 'ID:', answer.id);
        
        // 检查是否是返回主菜单按钮
        if (answer.id === 'end_continue' || answer.text === '返回章节选择') {
            console.log('[GameplaySimple] 检测到返回按钮，直接跳转主菜单');
            this.saveAndReturnToMenu();
            return;
        }
        
        // 提交选择
        const result = this._gameContext.selectAnswer(answer.id);
        
        if (result.success) {
            // 更新状态显示
            this.updateStatusDisplay();
            
            // 延迟显示下一条
            this.scheduleOnce(() => {
                const nextNode = this._gameContext.getNextDialogue();
                if (nextNode) {
                    this.showDialogue(nextNode);
                } else {
                    // 章节结束，显示分数
                    this.showChapterComplete();
                }
            }, 0.5);
        }
    }
    
    /**
     * 保存进度并返回主菜单
     */
    private saveAndReturnToMenu(): void {
        // 保存进度
        const saveData = JSON.parse(localStorage.getItem('new_year_save') || '{}');
        if (!saveData.completedChapters) {
            saveData.completedChapters = [];
        }
        if (!saveData.completedChapters.includes(this._gameContext.currentChapter)) {
            saveData.completedChapters.push(this._gameContext.currentChapter);
        }
        saveData.lastRun = null;
        localStorage.setItem('new_year_save', JSON.stringify(saveData));
        
        console.log('[GameplaySimple] 进度已保存，准备跳转');
        
        // 跳转主菜单
        director.loadScene('MainMenu', (err) => {
            if (err) {
                console.error('[GameplaySimple] 跳转失败:', err);
            } else {
                console.log('[GameplaySimple] 跳转成功');
            }
        });
    }
    
    /**
     * 更新状态显示
     */
    private updateStatusDisplay(): void {
        const stats = this._gameContext.playerStats.data;
        this._sanityLabel.string = `🧠 ${Math.floor(stats.sanity)}`;
        this._reputationLabel.string = `👑 ${Math.floor(stats.reputation)}`;
        this._redPacketLabel.string = `🧧 ${stats.redPacket}`;
    }
    
    /**
     * 显示章节完成
     */
    private showChapterComplete(): void {
        const stats = this._gameContext.playerStats.data;
        
        // 显示结算信息
        this._relativeNameLabel.string = '章节完成！';
        this._questionLabel.string = `
🎉 恭喜完成本章！

最终得分：
声望：${Math.floor(stats.reputation)}
理智：${Math.floor(stats.sanity)}
红包：${stats.redPacket}

点击返回主菜单
        `.trim();
        
        // 清空选项
        this._answerContainer.node.removeAllChildren();
        
        // 创建返回按钮
        const btnNode = new Node('BackButton');
        this._answerContainer.node.addChild(btnNode);
        btnNode.addComponent(UITransform).setContentSize(300, 60);
        
        // 添加背景Sprite（确保按钮可点击区域可见）
        const bgSprite = btnNode.addComponent(Sprite);
        // 不需要设置颜色，使用默认
        
        // 添加文字Label
        const labelNode = new Node('Label');
        btnNode.addChild(labelNode);
        labelNode.addComponent(UITransform).setContentSize(280, 50);
        const label = labelNode.addComponent(Label);
        label.string = '返回主菜单';
        label.fontSize = 28;
        label.color = Color.WHITE;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 添加Button组件并绑定事件
        const button = btnNode.addComponent(Button);
        button.transition = Button.Transition.NONE;
        
        // 使用箭头函数确保this上下文正确
        const clickHandler = () => {
            console.log('[GameplaySimple] 返回主菜单');
            director.loadScene('MainMenu');
        };
        
        btnNode.on(Button.EventType.CLICK, clickHandler, this);
        
        this._answerContainer.updateLayout();
    }
    
    /**
     * 获取亲戚名称
     */
    private getRelativeName(relativeId: string): string {
        const names: { [key: string]: string } = {
            'aunt_wang': '王姨妈',
            'uncle': '大伯',
            'cousin': '表弟',
            'system': '系统'
        };
        return names[relativeId] || '神秘亲戚';
    }
}
