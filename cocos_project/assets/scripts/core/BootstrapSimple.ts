/**
 * BootstrapSimple - 简化版游戏启动入口
 * 适合快速测试和演示
 */

import { _decorator, Component, director, Node, Label, Sprite, Color, UITransform, Canvas, Camera } from 'cc';
import { GameContext } from '../gameplay/GameContext';

const { ccclass, property } = _decorator;

@ccclass('BootstrapSimple')
export class BootstrapSimple extends Component {
    
    private _progress: number = 0;
    
    onLoad() {
        console.log('[Bootstrap] 游戏启动...');
        
        // 创建基础场景结构
        this.setupScene();
        
        // 创建加载界面
        this.createLoadingUI();
        
        // 开始初始化
        this.scheduleOnce(() => {
            this.initializeGame();
        }, 0.5);
    }
    
    /**
     * 设置场景基础结构
     */
    private setupScene(): void {
        // 创建Canvas（如果还没有）
        let canvasNode = this.node.getChildByName('Canvas');
        if (!canvasNode) {
            canvasNode = new Node('Canvas');
            this.node.addChild(canvasNode);
            
            // 添加Canvas组件（Canvas自动带有UITransform）
            const canvas = canvasNode.addComponent(Canvas);
            
            // 设置UI尺寸
            const uiTransform = canvasNode.getComponent(UITransform);
            if (uiTransform) {
                uiTransform.setContentSize(750, 1334);
            }
            
            // Canvas位置设为屏幕中心
            canvasNode.setPosition(375, 667, 0);
            
            console.log('[Bootstrap] Canvas已创建');
        }
        
        // 创建相机（如果还没有）
        let cameraNode = this.node.getChildByName('MainCamera');
        if (!cameraNode) {
            cameraNode = new Node('MainCamera');
            this.node.addChild(cameraNode);
            
            // 添加相机组件
            const camera = cameraNode.addComponent(Camera);
            camera.projection = Camera.ProjectionType.ORTHO;
            camera.orthoHeight = 667;
            camera.near = 0.1;
            camera.far = 2000;
            
            // 设置相机位置（2D游戏相机在Z轴正方向，对准Canvas中心）
            cameraNode.setPosition(375, 667, 1000);
            
            console.log('[Bootstrap] 相机已创建');
        }
    }
    
    /**
     * 创建加载界面
     */
    private createLoadingUI(): void {
        const canvasNode = this.node.getChildByName('Canvas');
        if (!canvasNode) return;
        
        // 背景
        const bg = new Node('Background');
        canvasNode.addChild(bg);
        bg.addComponent(UITransform).setContentSize(750, 1334);
        const bgSprite = bg.addComponent(Sprite);
        bgSprite.color = new Color(139, 0, 0);
        
        // 标题
        const title = new Node('Title');
        canvasNode.addChild(title);
        title.setPosition(0, 200, 0);
        title.addComponent(UITransform).setContentSize(600, 100);
        const titleLabel = title.addComponent(Label);
        titleLabel.string = '🧧 过年模拟器 🧧';
        titleLabel.fontSize = 60;
        titleLabel.color = new Color(255, 215, 0);
        titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 加载文字
        const status = new Node('Status');
        canvasNode.addChild(status);
        status.setPosition(0, -100, 0);
        status.addComponent(UITransform).setContentSize(400, 50);
        const statusLabel = status.addComponent(Label);
        statusLabel.string = '正在加载...';
        statusLabel.fontSize = 30;
        statusLabel.color = Color.WHITE;
        
        // 进度文字
        const progressText = new Node('ProgressText');
        canvasNode.addChild(progressText);
        progressText.setPosition(0, -200, 0);
        progressText.addComponent(UITransform).setContentSize(400, 50);
        const progressLabel = progressText.addComponent(Label);
        progressLabel.string = '加载中... 0%';
        progressLabel.fontSize = 24;
        progressLabel.color = Color.WHITE;
    }
    
    /**
     * 初始化游戏
     */
    private initializeGame(): void {
        console.log('[Bootstrap] 初始化游戏...');
        
        // 更新进度
        this.updateLoadingText('初始化游戏核心...', 30);
        
        // 创建GameContext
        let gameContext = GameContext.instance;
        if (!gameContext) {
            const gcNode = new Node('GameContext');
            director.getScene().addChild(gcNode);
            gameContext = gcNode.addComponent(GameContext);
            director.addPersistRootNode(gcNode);
        }
        
        this.scheduleOnce(() => {
            this.updateLoadingText('加载配置...', 60);
            
            this.scheduleOnce(() => {
                this.updateLoadingText('准备完成！', 100);
                
                this.scheduleOnce(() => {
                    console.log('[Bootstrap] 跳转到主菜单');
                    director.loadScene('MainMenu');
                }, 0.5);
            }, 0.5);
        }, 0.5);
    }
    
    /**
     * 更新加载文字
     */
    private updateLoadingText(text: string, percent: number): void {
        const canvasNode = this.node.getChildByName('Canvas');
        if (!canvasNode) return;
        
        // 更新状态文字
        const status = canvasNode.getChildByName('Status');
        if (status) {
            const label = status.getComponent(Label);
            if (label) label.string = text;
        }
        
        // 更新进度
        const progressText = canvasNode.getChildByName('ProgressText');
        if (progressText) {
            const label = progressText.getComponent(Label);
            if (label) label.string = `加载中... ${percent}%`;
        }
    }
}