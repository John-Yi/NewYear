/**
 * 场景搭建工具
 * 在Cocos Creator编辑器中运行此脚本来自动创建场景
 * 
 * 使用方法：
 * 1. 在Cocos Creator中打开项目
 * 2. 选择菜单：扩展 -> 场景搭建工具
 * 3. 或者将此脚本挂载到任意节点运行
 */

import { _decorator, Component, Node, director, Canvas, UITransform, Label, Button, Sprite, Color, Vec3, Size, Widget, Layout, RichText, ProgressBar } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('SceneSetup')
export class SceneSetup extends Component {
    
    onLoad() {
        console.log('场景搭建工具已加载');
        console.log('请调用以下方法创建场景：');
        console.log('- this.setupBootstrap()');
        console.log('- this.setupMainMenu()');
        console.log('- this.setupGameplay()');
        console.log('- this.setupBlessingSelect()');
    }
    
    /**
     * 创建Bootstrap场景
     */
    setupBootstrap() {
        const scene = director.getScene();
        if (!scene) {
            console.error('请先打开一个场景');
            return;
        }
        
        // 创建Canvas
        const canvasNode = new Node('Canvas');
        scene.addChild(canvasNode);
        const canvas = canvasNode.addComponent(Canvas);
        const uiTransform = canvasNode.addComponent(UITransform);
        uiTransform.setContentSize(750, 1334);
        
        // 创建背景
        const bgNode = new Node('Background');
        canvasNode.addChild(bgNode);
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(750, 1334);
        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.color = new Color(139, 0, 0); // 深红色背景
        
        // 创建进度条
        const progressNode = new Node('ProgressBar');
        canvasNode.addChild(progressNode);
        progressNode.setPosition(0, -200, 0);
        const progressTransform = progressNode.addComponent(UITransform);
        progressTransform.setContentSize(400, 20);
        const progressBar = progressNode.addComponent(ProgressBar);
        progressBar.totalLength = 400;
        
        // 创建进度条背景
        const barBgNode = new Node('BarBackground');
        progressNode.addChild(barBgNode);
        const barBgTransform = barBgNode.addComponent(UITransform);
        barBgTransform.setContentSize(400, 20);
        const barBgSprite = barBgNode.addComponent(Sprite);
        barBgSprite.color = new Color(100, 100, 100);
        
        // 创建进度条填充
        const barFillNode = new Node('BarFill');
        progressNode.addChild(barFillNode);
        const barFillTransform = barFillNode.addComponent(UITransform);
        barFillTransform.setContentSize(400, 20);
        const barFillSprite = barFillNode.addComponent(Sprite);
        barFillSprite.color = new Color(255, 215, 0); // 金色
        
        // 创建状态文字
        const statusNode = new Node('StatusLabel');
        canvasNode.addChild(statusNode);
        statusNode.setPosition(0, -150, 0);
        const statusTransform = statusNode.addComponent(UITransform);
        statusTransform.setContentSize(300, 50);
        const statusLabel = statusNode.addComponent(Label);
        statusLabel.string = '正在加载...';
        statusLabel.fontSize = 30;
        statusLabel.color = Color.WHITE;
        statusLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 创建提示文字
        const tipNode = new Node('TipLabel');
        canvasNode.addChild(tipNode);
        tipNode.setPosition(0, -300, 0);
        const tipTransform = tipNode.addComponent(UITransform);
        tipTransform.setContentSize(500, 40);
        const tipLabel = tipNode.addComponent(Label);
        tipLabel.string = '提示：遇到亲戚盘问时保持冷静';
        tipLabel.fontSize = 20;
        tipLabel.color = new Color(200, 200, 200);
        tipLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        console.log('Bootstrap场景结构已创建！');
        console.log('请手动添加Bootstrap.ts脚本到Canvas节点');
    }
    
    /**
     * 创建MainMenu场景
     */
    setupMainMenu() {
        const scene = director.getScene();
        if (!scene) {
            console.error('请先打开一个场景');
            return;
        }
        
        // 创建Canvas
        const canvasNode = new Node('Canvas');
        scene.addChild(canvasNode);
        const canvas = canvasNode.addComponent(Canvas);
        const uiTransform = canvasNode.addComponent(UITransform);
        uiTransform.setContentSize(750, 1334);
        
        // 创建背景
        const bgNode = new Node('Background');
        canvasNode.addChild(bgNode);
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(750, 1334);
        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.color = new Color(139, 0, 0);
        
        // 创建标题
        const titleNode = new Node('TitleLabel');
        canvasNode.addChild(titleNode);
        titleNode.setPosition(0, 400, 0);
        const titleTransform = titleNode.addComponent(UITransform);
        titleTransform.setContentSize(600, 100);
        const titleLabel = titleNode.addComponent(Label);
        titleLabel.string = '🧧 过年模拟器 🧧';
        titleLabel.fontSize = 60;
        titleLabel.color = new Color(255, 215, 0);
        titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 创建章节容器
        const chapterContainer = new Node('ChapterContainer');
        canvasNode.addChild(chapterContainer);
        chapterContainer.setPosition(0, 0, 0);
        const containerTransform = chapterContainer.addComponent(UITransform);
        containerTransform.setContentSize(600, 600);
        const layout = chapterContainer.addComponent(Layout);
        layout.type = Layout.Type.VERTICAL;
        layout.spacingY = 20;
        layout.paddingTop = 20;
        layout.paddingBottom = 20;
        
        // 创建示例章节按钮
        for (let i = 0; i < 4; i++) {
            const btnNode = new Node(`ChapterButton_${i}`);
            chapterContainer.addChild(btnNode);
            const btnTransform = btnNode.addComponent(UITransform);
            btnTransform.setContentSize(500, 100);
            
            const btn = btnNode.addComponent(Button);
            const btnSprite = btnNode.addComponent(Sprite);
            btnSprite.color = new Color(139, 0, 0);
            
            // 按钮文字
            const btnLabelNode = new Node('Label');
            btnNode.addChild(btnLabelNode);
            const btnLabelTransform = btnLabelNode.addComponent(UITransform);
            btnLabelTransform.setContentSize(400, 50);
            const btnLabel = btnLabelNode.addComponent(Label);
            btnLabel.string = `第${i + 1}章`;
            btnLabel.fontSize = 30;
            btnLabel.color = Color.WHITE;
            btnLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
        
        console.log('MainMenu场景结构已创建！');
        console.log('请手动添加MainMenu.ts脚本到Canvas节点');
    }
    
    /**
     * 创建Gameplay场景
     */
    setupGameplay() {
        const scene = director.getScene();
        if (!scene) {
            console.error('请先打开一个场景');
            return;
        }
        
        // 创建Canvas
        const canvasNode = new Node('Canvas');
        scene.addChild(canvasNode);
        const canvas = canvasNode.addComponent(Canvas);
        const uiTransform = canvasNode.addComponent(UITransform);
        uiTransform.setContentSize(750, 1334);
        
        // 创建顶部状态栏
        const topBar = new Node('TopBar');
        canvasNode.addChild(topBar);
        topBar.setPosition(0, 550, 0);
        const topBarTransform = topBar.addComponent(UITransform);
        topBarTransform.setContentSize(700, 80);
        
        // 声望
        const repNode = new Node('Reputation');
        topBar.addChild(repNode);
        repNode.setPosition(-200, 0, 0);
        const repTransform = repNode.addComponent(UITransform);
        repTransform.setContentSize(150, 60);
        const repLabel = repNode.addComponent(Label);
        repLabel.string = '👑 100';
        repLabel.fontSize = 24;
        repLabel.color = new Color(255, 215, 0);
        
        // 理智
        const sanityNode = new Node('Sanity');
        topBar.addChild(sanityNode);
        sanityNode.setPosition(0, 0, 0);
        const sanityTransform = sanityNode.addComponent(UITransform);
        sanityTransform.setContentSize(150, 60);
        const sanityLabel = sanityNode.addComponent(Label);
        sanityLabel.string = '🧠 100';
        sanityLabel.fontSize = 24;
        sanityLabel.color = new Color(147, 112, 219);
        
        // 红包
        const redPacketNode = new Node('RedPacket');
        topBar.addChild(redPacketNode);
        redPacketNode.setPosition(200, 0, 0);
        const redPacketTransform = redPacketNode.addComponent(UITransform);
        redPacketTransform.setContentSize(150, 60);
        const redPacketLabel = redPacketNode.addComponent(Label);
        redPacketLabel.string = '🧧 0';
        redPacketLabel.fontSize = 24;
        redPacketLabel.color = new Color(220, 20, 60);
        
        // 创建角色图片区域
        const characterNode = new Node('CharacterImage');
        canvasNode.addChild(characterNode);
        characterNode.setPosition(0, 150, 0);
        const charTransform = characterNode.addComponent(UITransform);
        charTransform.setContentSize(300, 300);
        const charSprite = characterNode.addComponent(Sprite);
        charSprite.color = new Color(200, 200, 200);
        
        // 创建对话框
        const dialogueBox = new Node('DialogueBox');
        canvasNode.addChild(dialogueBox);
        dialogueBox.setPosition(0, -150, 0);
        const boxTransform = dialogueBox.addComponent(UITransform);
        boxTransform.setContentSize(650, 250);
        const boxSprite = dialogueBox.addComponent(Sprite);
        boxSprite.color = new Color(255, 248, 220);
        
        // 角色名
        const nameNode = new Node('NameLabel');
        dialogueBox.addChild(nameNode);
        nameNode.setPosition(-200, 90, 0);
        const nameTransform = nameNode.addComponent(UITransform);
        nameTransform.setContentSize(150, 40);
        const nameLabel = nameNode.addComponent(Label);
        nameLabel.string = '大伯';
        nameLabel.fontSize = 28;
        nameLabel.color = new Color(139, 0, 0);
        nameLabel.horizontalAlign = Label.HorizontalAlign.LEFT;
        
        // 对话文本
        const textNode = new Node('DialogueText');
        dialogueBox.addChild(textNode);
        textNode.setPosition(0, 0, 0);
        const textTransform = textNode.addComponent(UITransform);
        textTransform.setContentSize(600, 150);
        const textLabel = textNode.addComponent(Label);
        textLabel.string = '小明啊，一年不见，在外面混得怎么样？';
        textLabel.fontSize = 24;
        textLabel.color = Color.BLACK;
        textLabel.overflow = Label.Overflow.RESIZE_HEIGHT;
        textLabel.wrap = true;
        
        // 创建答案按钮容器
        const answerContainer = new Node('AnswerContainer');
        canvasNode.addChild(answerContainer);
        answerContainer.setPosition(0, -450, 0);
        const answerTransform = answerContainer.addComponent(UITransform);
        answerTransform.setContentSize(650, 300);
        const answerLayout = answerContainer.addComponent(Layout);
        answerLayout.type = Layout.Type.VERTICAL;
        answerLayout.spacingY = 15;
        
        // 创建示例答案按钮
        for (let i = 0; i < 3; i++) {
            const btnNode = new Node(`AnswerButton_${i}`);
            answerContainer.addChild(btnNode);
            const btnTransform = btnNode.addComponent(UITransform);
            btnTransform.setContentSize(600, 70);
            
            const btn = btnNode.addComponent(Button);
            const btnSprite = btnNode.addComponent(Sprite);
            btnSprite.color = new Color(139, 0, 0);
            
            const btnLabelNode = new Node('Label');
            btnNode.addChild(btnLabelNode);
            const btnLabelTransform = btnLabelNode.addComponent(UITransform);
            btnLabelTransform.setContentSize(550, 50);
            const btnLabel = btnLabelNode.addComponent(Label);
            btnLabel.string = `选项 ${i + 1}`;
            btnLabel.fontSize = 22;
            btnLabel.color = Color.WHITE;
            btnLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
        
        console.log('Gameplay场景结构已创建！');
        console.log('请手动添加GameplayController.ts和DialoguePanel.ts脚本');
    }
    
    /**
     * 创建BlessingSelect场景
     */
    setupBlessingSelect() {
        const scene = director.getScene();
        if (!scene) {
            console.error('请先打开一个场景');
            return;
        }
        
        // 创建Canvas
        const canvasNode = new Node('Canvas');
        scene.addChild(canvasNode);
        const canvas = canvasNode.addComponent(Canvas);
        const uiTransform = canvasNode.addComponent(UITransform);
        uiTransform.setContentSize(750, 1334);
        
        // 创建背景
        const bgNode = new Node('Background');
        canvasNode.addChild(bgNode);
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(750, 1334);
        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.color = new Color(139, 0, 0);
        
        // 创建标题
        const titleNode = new Node('TitleLabel');
        canvasNode.addChild(titleNode);
        titleNode.setPosition(0, 450, 0);
        const titleTransform = titleNode.addComponent(UITransform);
        titleTransform.setContentSize(600, 80);
        const titleLabel = titleNode.addComponent(Label);
        titleLabel.string = '选择你的祝福';
        titleLabel.fontSize = 50;
        titleLabel.color = new Color(255, 215, 0);
        titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 创建副标题
        const subTitleNode = new Node('SubtitleLabel');
        canvasNode.addChild(subTitleNode);
        subTitleNode.setPosition(0, 380, 0);
        const subTitleTransform = subTitleNode.addComponent(UITransform);
        subTitleTransform.setContentSize(600, 40);
        const subTitleLabel = subTitleNode.addComponent(Label);
        subTitleLabel.string = '这些祝福将在下一章生效';
        subTitleLabel.fontSize = 20;
        subTitleLabel.color = new Color(200, 200, 200);
        subTitleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 创建祝福卡片容器
        const cardContainer = new Node('BlessingContainer');
        canvasNode.addChild(cardContainer);
        cardContainer.setPosition(0, 0, 0);
        const containerTransform = cardContainer.addComponent(UITransform);
        containerTransform.setContentSize(700, 400);
        const layout = cardContainer.addComponent(Layout);
        layout.type = Layout.Type.HORIZONTAL;
        layout.spacingX = 30;
        layout.paddingLeft = 25;
        layout.paddingRight = 25;
        
        // 创建示例祝福卡片
        const colors = [
            new Color(128, 128, 128), // 普通
            new Color(65, 105, 225),  // 稀有
            new Color(147, 112, 219)  // 史诗
        ];
        const names = ['普通祝福', '稀有祝福', '史诗祝福'];
        
        for (let i = 0; i < 3; i++) {
            const cardNode = new Node(`BlessingCard_${i}`);
            cardContainer.addChild(cardNode);
            const cardTransform = cardNode.addComponent(UITransform);
            cardTransform.setContentSize(200, 280);
            
            const btn = cardNode.addComponent(Button);
            const cardSprite = cardNode.addComponent(Sprite);
            cardSprite.color = colors[i];
            
            // 祝福名称
            const nameNode = new Node('Name');
            cardNode.addChild(nameNode);
            nameNode.setPosition(0, 100, 0);
            const nameTransform = nameNode.addComponent(UITransform);
            nameTransform.setContentSize(180, 40);
            const nameLabel = nameNode.addComponent(Label);
            nameLabel.string = names[i];
            nameLabel.fontSize = 24;
            nameLabel.color = Color.WHITE;
            nameLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
            
            // 祝福描述
            const descNode = new Node('Desc');
            cardNode.addChild(descNode);
            descNode.setPosition(0, 0, 0);
            const descTransform = descNode.addComponent(UITransform);
            descTransform.setContentSize(180, 100);
            const descLabel = descNode.addComponent(Label);
            descLabel.string = '祝福效果描述...';
            descLabel.fontSize = 18;
            descLabel.color = new Color(240, 240, 240);
            descLabel.overflow = Label.Overflow.RESIZE_HEIGHT;
            descLabel.wrap = true;
        }
        
        // 创建确认按钮
        const confirmBtn = new Node('ConfirmButton');
        canvasNode.addChild(confirmBtn);
        confirmBtn.setPosition(0, -350, 0);
        const confirmTransform = confirmBtn.addComponent(UITransform);
        confirmTransform.setContentSize(200, 60);
        const confirmButton = confirmBtn.addComponent(Button);
        const confirmSprite = confirmBtn.addComponent(Sprite);
        confirmSprite.color = new Color(255, 215, 0);
        
        const confirmLabelNode = new Node('Label');
        confirmBtn.addChild(confirmLabelNode);
        const confirmLabelTransform = confirmLabelNode.addComponent(UITransform);
        confirmLabelTransform.setContentSize(150, 40);
        const confirmLabel = confirmLabelNode.addComponent(Label);
        confirmLabel.string = '确认选择';
        confirmLabel.fontSize = 26;
        confirmLabel.color = new Color(139, 0, 0);
        confirmLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        console.log('BlessingSelect场景结构已创建！');
        console.log('请手动添加BlessingSelect.ts脚本到Canvas节点');
    }
}
