/**
 * MainMenuSimple - 简化版主菜单
 * 适合快速测试和演示
 */

import { _decorator, Component, director, Node, Label, Sprite, Color, UITransform, Canvas, Layout, Button, Camera } from 'cc';
import { GameContext } from '../gameplay/GameContext';

const { ccclass, property } = _decorator;

@ccclass('MainMenuSimple')
export class MainMenuSimple extends Component {
    
    onLoad() {
        console.log('[MainMenu] 加载主菜单...');
        
        // 确保有Canvas
        this.ensureCanvas();
        
        // 创建UI
        this.createUI();
    }
    
    /**
     * 确保有Canvas和相机
     */
    private ensureCanvas(): void {
        // 创建Canvas
        let canvasNode = this.node.getChildByName('Canvas');
        if (!canvasNode) {
            canvasNode = new Node('Canvas');
            this.node.addChild(canvasNode);
            
            canvasNode.addComponent(Canvas);
            
            const uiTransform = canvasNode.getComponent(UITransform);
            if (uiTransform) {
                uiTransform.setContentSize(750, 1334);
            }
            
            // Canvas位置设为屏幕中心
            canvasNode.setPosition(375, 667, 0);
            
            console.log('[MainMenu] Canvas已创建');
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
            
            console.log('[MainMenu] 相机已创建');
        }
    }
    
    /**
     * 创建UI
     */
    private createUI(): void {
        const canvas = this.node.getComponentInChildren(Canvas);
        if (!canvas) return;
        
        // 背景
        const bg = new Node('Background');
        canvas.node.addChild(bg);
        bg.addComponent(UITransform).setContentSize(750, 1334);
        const bgSprite = bg.addComponent(Sprite);
        bgSprite.color = new Color(139, 0, 0);
        
        // 标题
        const title = new Node('Title');
        canvas.node.addChild(title);
        title.setPosition(0, 400, 0);
        title.addComponent(UITransform).setContentSize(600, 100);
        const titleLabel = title.addComponent(Label);
        titleLabel.string = '🧧 过年模拟器 🧧';
        titleLabel.fontSize = 60;
        titleLabel.color = new Color(255, 215, 0);
        titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 副标题
        const subtitle = new Node('Subtitle');
        canvas.node.addChild(subtitle);
        subtitle.setPosition(0, 300, 0);
        subtitle.addComponent(UITransform).setContentSize(500, 40);
        const subtitleLabel = subtitle.addComponent(Label);
        subtitleLabel.string = 'Spring Festival Survivor';
        subtitleLabel.fontSize = 24;
        subtitleLabel.color = new Color(200, 200, 200);
        subtitleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 章节按钮容器
        const container = new Node('ChapterContainer');
        canvas.node.addChild(container);
        container.setPosition(0, 0, 0);
        container.addComponent(UITransform).setContentSize(600, 500);
        const layout = container.addComponent(Layout);
        layout.type = Layout.Type.VERTICAL;
        layout.spacingY = 20;
        
        // 创建章节按钮
        const chapters = [
            { id: 'village', name: '第1章：村口遭遇战', desc: '面对大伯、三姑、表弟的盘问' },
            { id: 'livingroom', name: '第2章：客厅修罗场', desc: '七大姑八大姨的连环追问' },
            { id: 'bedroom', name: '第3章：卧室密谈', desc: '表兄弟姐妹的私密对话' },
            { id: 'dinner', name: '第4章：年夜饭大作战', desc: '全家团圆的最终考验' }
        ];
        
        chapters.forEach((chapter, index) => {
            const btn = new Node(`Chapter_${index}`);
            container.addChild(btn);
            btn.addComponent(UITransform).setContentSize(500, 100);
            btn.addComponent(Sprite).color = new Color(139, 0, 0);
            const button = btn.addComponent(Button);
            
            // 章节名
            const nameNode = new Node('Name');
            btn.addChild(nameNode);
            nameNode.setPosition(0, 20, 0);
            nameNode.addComponent(UITransform).setContentSize(450, 40);
            const nameLabel = nameNode.addComponent(Label);
            nameLabel.string = chapter.name;
            nameLabel.fontSize = 28;
            nameLabel.color = Color.WHITE;
            nameLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
            
            // 描述
            const descNode = new Node('Desc');
            btn.addChild(descNode);
            descNode.setPosition(0, -20, 0);
            descNode.addComponent(UITransform).setContentSize(450, 30);
            const descLabel = descNode.addComponent(Label);
            descLabel.string = chapter.desc;
            descLabel.fontSize = 18;
            descLabel.color = new Color(200, 200, 200);
            descLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
            
            // 绑定点击事件
            button.node.on(Button.EventType.CLICK, () => {
                this.onChapterClick(chapter.id);
            });
        });
        
        // 版本号
        const version = new Node('Version');
        canvas.node.addChild(version);
        version.setPosition(0, -600, 0);
        version.addComponent(UITransform).setContentSize(200, 30);
        const versionLabel = version.addComponent(Label);
        versionLabel.string = 'v1.0.0';
        versionLabel.fontSize = 20;
        versionLabel.color = new Color(150, 150, 150);
        versionLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
    }
    
    /**
     * 章节点击
     */
    private onChapterClick(chapterId: string): void {
        console.log(`[MainMenu] 选择章节: ${chapterId}`);
        
        // 初始化游戏
        const gameContext = GameContext.instance;
        if (gameContext) {
            gameContext.resetGame([], chapterId);
            
            // 等待对话加载完成后再跳转
            console.log('[MainMenu] 等待对话加载...');
            setTimeout(() => {
                console.log('[MainMenu] 跳转到游戏场景');
                director.loadScene('Gameplay');
            }, 1500); // 延迟1.5秒确保对话加载完成
        } else {
            console.error('[MainMenu] GameContext不存在');
        }
    }
}
