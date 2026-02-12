/**
 * Cocos Creator编辑器扩展 - 场景搭建工具
 * 在编辑器内部运行，直接创建场景节点
 * 
 * 使用方法：
 * 1. 将此文件放在 assets/scripts/editor/ 目录
 * 2. 在Cocos Creator菜单栏点击：扩展 -> Scene Setup
 * 3. 选择要创建的场景类型
 */

import { _decorator, Component, Node, director, Canvas, UITransform, Label, Button, Sprite, Color, Layout, ProgressBar, Widget } from 'cc';

const { ccclass, property, executeInEditMode } = _decorator;

@ccclass('EditorSceneSetup')
export class EditorSceneSetup extends Component {
    
    @property({
        type: String,
        tooltip: '选择要创建的场景类型: bootstrap/mainmenu/gameplay/blessing'
    })
    sceneType: string = 'bootstrap';
    
    @property({
        tooltip: '点击按钮创建场景'
    })
    createScene: boolean = false;
    
    onLoad() {
        // 编辑器模式下不自动执行
        if (!EDITOR) {
            console.log('[EditorSceneSetup] 运行在游戏模式');
        }
    }
    
    update() {
        // 在编辑器模式下检查createScene属性
        if (EDITOR && this.createScene) {
            this.createScene = false; // 重置
            this.createSceneStructure();
        }
    }
    
    createSceneStructure() {
        console.log(`[EditorSceneSetup] 开始创建 ${this.sceneType} 场景...`);
        
        switch (this.sceneType) {
            case 'bootstrap':
                this.setupBootstrap();
                break;
            case 'mainmenu':
                this.setupMainMenu();
                break;
            case 'gameplay':
                this.setupGameplay();
                break;
            case 'blessing':
                this.setupBlessingSelect();
                break;
            default:
                console.error('[EditorSceneSetup] 未知的场景类型:', this.sceneType);
        }
    }
    
    setupBootstrap() {
        const scene = director.getScene();
        if (!scene) {
            console.error('[EditorSceneSetup] 没有打开的场景');
            return;
        }
        
        // 检查是否已有Canvas
        let canvas = scene.getComponentInChildren(Canvas);
        if (!canvas) {
            // 创建Canvas
            const canvasNode = new Node('Canvas');
            scene.addChild(canvasNode);
            canvas = canvasNode.addComponent(Canvas);
            const uiTransform = canvasNode.addComponent(UITransform);
            uiTransform.setContentSize(750, 1334);
            
            // 添加Widget使其全屏
            const widget = canvasNode.addComponent(Widget);
            widget.isAlignLeft = true;
            widget.isAlignRight = true;
            widget.isAlignTop = true;
            widget.isAlignBottom = true;
            widget.left = 0;
            widget.right = 0;
            widget.top = 0;
            widget.bottom = 0;
            
            console.log('[EditorSceneSetup] Canvas已创建');
        }
        
        const canvasNode = canvas.node;
        
        // 创建背景
        if (!canvasNode.getChildByName('Background')) {
            const bgNode = new Node('Background');
            canvasNode.addChild(bgNode);
            const bgTransform = bgNode.addComponent(UITransform);
            bgTransform.setContentSize(750, 1334);
            const bgSprite = bgNode.addComponent(Sprite);
            bgSprite.color = new Color(139, 0, 0);
            console.log('[EditorSceneSetup] Background已创建');
        }
        
        // 创建进度条容器
        if (!canvasNode.getChildByName('ProgressBar')) {
            const progressNode = new Node('ProgressBar');
            canvasNode.addChild(progressNode);
            progressNode.setPosition(0, -200, 0);
            const progressTransform = progressNode.addComponent(UITransform);
            progressTransform.setContentSize(400, 20);
            
            // 进度条背景
            const barBg = new Node('BarBackground');
            progressNode.addChild(barBg);
            const barBgTransform = barBg.addComponent(UITransform);
            barBgTransform.setContentSize(400, 20);
            const barBgSprite = barBg.addComponent(Sprite);
            barBgSprite.color = new Color(100, 100, 100);
            
            // 进度条填充
            const barFill = new Node('BarFill');
            progressNode.addChild(barFill);
            const barFillTransform = barFill.addComponent(UITransform);
            barFillTransform.setContentSize(400, 20);
            const barFillSprite = barFill.addComponent(Sprite);
            barFillSprite.color = new Color(255, 215, 0);
            barFillSprite.type = Sprite.Type.FILLED;
            barFillSprite.fillType = Sprite.FillType.HORIZONTAL;
            
            console.log('[EditorSceneSetup] ProgressBar已创建');
        }
        
        // 创建状态文字
        if (!canvasNode.getChildByName('StatusLabel')) {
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
            console.log('[EditorSceneSetup] StatusLabel已创建');
        }
        
        // 创建提示文字
        if (!canvasNode.getChildByName('TipLabel')) {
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
            console.log('[EditorSceneSetup] TipLabel已创建');
        }
        
        console.log('[EditorSceneSetup] Bootstrap场景创建完成！');
        console.log('[EditorSceneSetup] 请手动保存场景（Ctrl+S）');
    }
    
    setupMainMenu() {
        const scene = director.getScene();
        if (!scene) return;
        
        let canvas = scene.getComponentInChildren(Canvas);
        if (!canvas) {
            const canvasNode = new Node('Canvas');
            scene.addChild(canvasNode);
            canvas = canvasNode.addComponent(Canvas);
            const uiTransform = canvasNode.addComponent(UITransform);
            uiTransform.setContentSize(750, 1334);
        }
        
        const canvasNode = canvas.node;
        
        // 背景
        if (!canvasNode.getChildByName('Background')) {
            const bg = new Node('Background');
            canvasNode.addChild(bg);
            bg.addComponent(UITransform).setContentSize(750, 1334);
            bg.addComponent(Sprite).color = new Color(139, 0, 0);
        }
        
        // 标题
        if (!canvasNode.getChildByName('TitleLabel')) {
            const title = new Node('TitleLabel');
            canvasNode.addChild(title);
            title.setPosition(0, 400, 0);
            title.addComponent(UITransform).setContentSize(600, 100);
            const label = title.addComponent(Label);
            label.string = '🧧 过年模拟器 🧧';
            label.fontSize = 60;
            label.color = new Color(255, 215, 0);
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
        
        // 章节容器
        if (!canvasNode.getChildByName('ChapterContainer')) {
            const container = new Node('ChapterContainer');
            canvasNode.addChild(container);
            container.setPosition(0, 0, 0);
            container.addComponent(UITransform).setContentSize(600, 600);
            const layout = container.addComponent(Layout);
            layout.type = Layout.Type.VERTICAL;
            layout.spacingY = 20;
            
            // 创建4个章节按钮
            const chapters = ['村口遭遇战', '客厅修罗场', '卧室密谈', '年夜饭大作战'];
            chapters.forEach((name, i) => {
                const btn = new Node(`ChapterButton_${i}`);
                container.addChild(btn);
                btn.addComponent(UITransform).setContentSize(500, 100);
                btn.addComponent(Sprite).color = new Color(139, 0, 0);
                btn.addComponent(Button);
                
                const labelNode = new Node('Label');
                btn.addChild(labelNode);
                labelNode.addComponent(UITransform).setContentSize(400, 50);
                const label = labelNode.addComponent(Label);
                label.string = name;
                label.fontSize = 30;
                label.color = Color.WHITE;
                label.horizontalAlign = Label.HorizontalAlign.CENTER;
            });
        }
        
        console.log('[EditorSceneSetup] MainMenu场景创建完成！');
    }
    
    setupGameplay() {
        const scene = director.getScene();
        if (!scene) return;
        
        let canvas = scene.getComponentInChildren(Canvas);
        if (!canvas) {
            const canvasNode = new Node('Canvas');
            scene.addChild(canvasNode);
            canvas = canvasNode.addComponent(Canvas);
            canvasNode.addComponent(UITransform).setContentSize(750, 1334);
        }
        
        const canvasNode = canvas.node;
        
        // 顶部状态栏
        if (!canvasNode.getChildByName('TopBar')) {
            const topBar = new Node('TopBar');
            canvasNode.addChild(topBar);
            topBar.setPosition(0, 550, 0);
            topBar.addComponent(UITransform).setContentSize(700, 80);
            
            // 声望
            const rep = new Node('ReputationLabel');
            topBar.addChild(rep);
            rep.setPosition(-200, 0, 0);
            rep.addComponent(UITransform).setContentSize(150, 60);
            const repLabel = rep.addComponent(Label);
            repLabel.string = '👑 100';
            repLabel.fontSize = 24;
            repLabel.color = new Color(255, 215, 0);
            
            // 理智
            const sanity = new Node('SanityLabel');
            topBar.addChild(sanity);
            sanity.setPosition(0, 0, 0);
            sanity.addComponent(UITransform).setContentSize(150, 60);
            const sanityLabel = sanity.addComponent(Label);
            sanityLabel.string = '🧠 100';
            sanityLabel.fontSize = 24;
            sanityLabel.color = new Color(147, 112, 219);
            
            // 红包
            const rp = new Node('RedPacketLabel');
            topBar.addChild(rp);
            rp.setPosition(200, 0, 0);
            rp.addComponent(UITransform).setContentSize(150, 60);
            const rpLabel = rp.addComponent(Label);
            rpLabel.string = '🧧 0';
            rpLabel.fontSize = 24;
            rpLabel.color = new Color(220, 20, 60);
        }
        
        // 角色图片
        if (!canvasNode.getChildByName('CharacterImage')) {
            const char = new Node('CharacterImage');
            canvasNode.addChild(char);
            char.setPosition(0, 150, 0);
            char.addComponent(UITransform).setContentSize(300, 300);
            char.addComponent(Sprite).color = new Color(200, 200, 200);
        }
        
        // 对话框
        if (!canvasNode.getChildByName('DialogueBox')) {
            const box = new Node('DialogueBox');
            canvasNode.addChild(box);
            box.setPosition(0, -150, 0);
            box.addComponent(UITransform).setContentSize(650, 250);
            box.addComponent(Sprite).color = new Color(255, 248, 220);
            
            // 角色名
            const name = new Node('NameLabel');
            box.addChild(name);
            name.setPosition(-200, 90, 0);
            name.addComponent(UITransform).setContentSize(150, 40);
            const nameLabel = name.addComponent(Label);
            nameLabel.string = '大伯';
            nameLabel.fontSize = 28;
            nameLabel.color = new Color(139, 0, 0);
            
            // 对话文本
            const text = new Node('DialogueText');
            box.addChild(text);
            text.setPosition(0, 0, 0);
            text.addComponent(UITransform).setContentSize(600, 150);
            const textLabel = text.addComponent(Label);
            textLabel.string = '小明啊，一年不见，在外面混得怎么样？';
            textLabel.fontSize = 24;
            textLabel.color = Color.BLACK;
            textLabel.overflow = Label.Overflow.RESIZE_HEIGHT;
            textLabel.wrap = true;
        }
        
        // 答案按钮容器
        if (!canvasNode.getChildByName('AnswerContainer')) {
            const container = new Node('AnswerContainer');
            canvasNode.addChild(container);
            container.setPosition(0, -450, 0);
            container.addComponent(UITransform).setContentSize(650, 300);
            const layout = container.addComponent(Layout);
            layout.type = Layout.Type.VERTICAL;
            layout.spacingY = 15;
            
            // 创建3个答案按钮
            for (let i = 0; i < 3; i++) {
                const btn = new Node(`AnswerButton_${i}`);
                container.addChild(btn);
                btn.addComponent(UITransform).setContentSize(600, 70);
                btn.addComponent(Sprite).color = new Color(139, 0, 0);
                btn.addComponent(Button);
                
                const labelNode = new Node('Label');
                btn.addChild(labelNode);
                labelNode.addComponent(UITransform).setContentSize(550, 50);
                const label = labelNode.addComponent(Label);
                label.string = `选项 ${i + 1}`;
                label.fontSize = 22;
                label.color = Color.WHITE;
                label.horizontalAlign = Label.HorizontalAlign.CENTER;
            }
        }
        
        console.log('[EditorSceneSetup] Gameplay场景创建完成！');
    }
    
    setupBlessingSelect() {
        const scene = director.getScene();
        if (!scene) return;
        
        let canvas = scene.getComponentInChildren(Canvas);
        if (!canvas) {
            const canvasNode = new Node('Canvas');
            scene.addChild(canvasNode);
            canvas = canvasNode.addComponent(Canvas);
            canvasNode.addComponent(UITransform).setContentSize(750, 1334);
        }
        
        const canvasNode = canvas.node;
        
        // 背景
        if (!canvasNode.getChildByName('Background')) {
            const bg = new Node('Background');
            canvasNode.addChild(bg);
            bg.addComponent(UITransform).setContentSize(750, 1334);
            bg.addComponent(Sprite).color = new Color(139, 0, 0);
        }
        
        // 标题
        if (!canvasNode.getChildByName('TitleLabel')) {
            const title = new Node('TitleLabel');
            canvasNode.addChild(title);
            title.setPosition(0, 450, 0);
            title.addComponent(UITransform).setContentSize(600, 80);
            const label = title.addComponent(Label);
            label.string = '选择你的祝福';
            label.fontSize = 50;
            label.color = new Color(255, 215, 0);
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
        
        // 副标题
        if (!canvasNode.getChildByName('SubtitleLabel')) {
            const sub = new Node('SubtitleLabel');
            canvasNode.addChild(sub);
            sub.setPosition(0, 380, 0);
            sub.addComponent(UITransform).setContentSize(600, 40);
            const label = sub.addComponent(Label);
            label.string = '这些祝福将在下一章生效';
            label.fontSize = 20;
            label.color = new Color(200, 200, 200);
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
        
        // 祝福卡片容器
        if (!canvasNode.getChildByName('BlessingContainer')) {
            const container = new Node('BlessingContainer');
            canvasNode.addChild(container);
            container.setPosition(0, 0, 0);
            container.addComponent(UITransform).setContentSize(700, 400);
            const layout = container.addComponent(Layout);
            layout.type = Layout.Type.HORIZONTAL;
            layout.spacingX = 30;
            
            // 创建3个祝福卡片
            const colors = [new Color(128, 128, 128), new Color(65, 105, 225), new Color(147, 112, 219)];
            const names = ['普通祝福', '稀有祝福', '史诗祝福'];
            
            colors.forEach((color, i) => {
                const card = new Node(`BlessingCard_${i}`);
                container.addChild(card);
                card.addComponent(UITransform).setContentSize(200, 280);
                card.addComponent(Sprite).color = color;
                card.addComponent(Button);
                
                // 名称
                const name = new Node('Name');
                card.addChild(name);
                name.setPosition(0, 100, 0);
                name.addComponent(UITransform).setContentSize(180, 40);
                const nameLabel = name.addComponent(Label);
                nameLabel.string = names[i];
                nameLabel.fontSize = 24;
                nameLabel.color = Color.WHITE;
                nameLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
                
                // 描述
                const desc = new Node('Desc');
                card.addChild(desc);
                desc.setPosition(0, 0, 0);
                desc.addComponent(UITransform).setContentSize(180, 100);
                const descLabel = desc.addComponent(Label);
                descLabel.string = '祝福效果描述...';
                descLabel.fontSize = 18;
                descLabel.color = new Color(240, 240, 240);
                descLabel.overflow = Label.Overflow.RESIZE_HEIGHT;
                descLabel.wrap = true;
            });
        }
        
        // 确认按钮
        if (!canvasNode.getChildByName('ConfirmButton')) {
            const btn = new Node('ConfirmButton');
            canvasNode.addChild(btn);
            btn.setPosition(0, -350, 0);
            btn.addComponent(UITransform).setContentSize(200, 60);
            btn.addComponent(Sprite).color = new Color(255, 215, 0);
            btn.addComponent(Button);
            
            const labelNode = new Node('Label');
            btn.addChild(labelNode);
            labelNode.addComponent(UITransform).setContentSize(150, 40);
            const label = labelNode.addComponent(Label);
            label.string = '确认选择';
            label.fontSize = 26;
            label.color = new Color(139, 0, 0);
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
        
        console.log('[EditorSceneSetup] BlessingSelect场景创建完成！');
    }
}
