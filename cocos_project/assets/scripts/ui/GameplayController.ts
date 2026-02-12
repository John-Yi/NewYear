/**
 * 游戏场景控制器
 * 路径: assets/scripts/ui/GameplayController.ts
 * 
 * 功能：
 * 1. 初始化游戏
 * 2. 管理对话流程
 * 3. 处理游戏结束
 */

import { _decorator, Component, Node, Button, Label, director, UITransform, Sprite, Color, Layout, Canvas, Camera } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { DialoguePanel } from './DialoguePanel';
import { UIManager } from './UIManager';
import { EventBus } from '../core/EventBus';
import { SaveManager } from '../core/SaveManager';

const { ccclass, property } = _decorator;

@ccclass('GameplayController')
export class GameplayController extends Component {
    @property(DialoguePanel)
    private dialoguePanel: DialoguePanel | null = null;
    
    @property(Button)
    private shopButton: Button | null = null;
    
    @property(Button)
    private pauseButton: Button | null = null;
    
    @property(Node)
    private pausePanel: Node | null = null;
    
    @property(Label)
    private debugLabel: Label | null = null;
    
    private _gameContext: GameContext;
    private _isPaused: boolean = false;
    
    onLoad() {
        // 确保GameContext存在
        this._gameContext = GameContext.instance;
        if (!this._gameContext) {
            console.log('[GameplayController] GameContext不存在，自动创建...');
            const gcNode = new Node('GameContext');
            director.getScene().addChild(gcNode);
            this._gameContext = gcNode.addComponent(GameContext);
        }
        
        // 如果没有绑定UI，动态创建
        if (!this.dialoguePanel) {
            this.createUI();
        }
        
        // 绑定按钮
        this.shopButton?.node.on(Button.EventType.CLICK, this.onOpenShop, this);
        this.pauseButton?.node.on(Button.EventType.CLICK, this.onPause, this);
        
        // 订阅事件
        EventBus.on('game_over', this.onGameOver, this);
        EventBus.on('chapter_complete', this.onChapterComplete, this);
    }
    
    start() {
        // 延迟初始化，确保GameContext和对话数据已准备好
        this.scheduleOnce(() => {
            this.initGame();
        }, 1); // 延迟1秒确保对话加载完成
    }
    
    onDestroy() {
        EventBus.offAll(this);
    }
    
    /**
     * 初始化游戏
     */
    private initGame(): void {
        console.log('Initializing game...');
        
        // 检查GameContext是否已初始化
        if (!this._gameContext.playerStats) {
            console.log('GameContext未初始化，自动创建默认游戏...');
            // 自动初始化GameContext
            this._gameContext.initialize('village');
            this._gameContext.startChapter('village');
        }
        
        // 开始第一条对话
        this.startNextDialogue();
        
        // 更新调试信息
        this.updateDebugInfo();
    }
    
    /**
     * 开始下一条对话
     */
    private startNextDialogue(): void {
        const node = this._gameContext.getNextDialogue();
        
        if (node && this.dialoguePanel) {
            this.dialoguePanel.showDialogue(node);
        } else {
            // 没有更多对话，章节结束
            EventBus.emit('chapter_complete');
        }
    }
    
    /**
     * 打开商店
     */
    private onOpenShop(): void {
        UIManager.instance.openPanel('ShopPanel');
    }
    
    /**
     * 暂停游戏
     */
    private onPause(): void {
        this._isPaused = !this._isPaused;
        
        if (this.pausePanel) {
            this.pausePanel.active = this._isPaused;
        }
        
        // 暂停/恢复游戏逻辑
        director.pause();
    }
    
    /**
     * 继续游戏
     */
    public onResume(): void {
        this._isPaused = false;
        
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        
        director.resume();
    }
    
    /**
     * 保存并退出
     */
    public onSaveAndQuit(): void {
        // 保存当前进度
        const saveData = SaveManager.loadGame();
        saveData.lastRun = {
            currentChapter: this._gameContext.currentChapter,
            stats: { ...this._gameContext.playerStats.data },
            inventory: this._gameContext['inventory'] || [],
            buffs: [...this._gameContext.activeBuffs],
            flags: { lies: 0, fights: 0, tricks: 0 },
            completed: false,
            startTime: Date.now(),
            history: [...this._gameContext.history]
        };
        SaveManager.saveGame(saveData);
        
        director.resume();
        UIManager.instance.switchScene('MainMenu');
    }
    
    /**
     * 游戏结束处理
     */
    private onGameOver(data: any): void {
        console.log('Game Over:', data);
        
        // 保存结果
        const saveData = SaveManager.loadGame();
        saveData.endings.push(data.ending);
        
        if (!saveData.completedChapters.includes(this._gameContext.currentChapter)) {
            saveData.completedChapters.push(this._gameContext.currentChapter);
        }
        
        // 清除当前进度
        saveData.lastRun = null;
        
        SaveManager.saveGame(saveData);
        
        // 显示结算面板
        UIManager.instance.openPanel('ResultPanel', {
            ending: data.ending,
            stats: this._gameContext.playerStats.data,
            chapter: this._gameContext.currentChapter,
            playTime: Date.now() - (saveData.lastRun?.startTime || Date.now())
        });
    }
    
    /**
     * 章节完成
     */
    private onChapterComplete(): void {
        console.log('Chapter Complete!');
        
        // 保存进度
        const saveData = SaveManager.loadGame();
        if (!saveData.completedChapters.includes(this._gameContext.currentChapter)) {
            saveData.completedChapters.push(this._gameContext.currentChapter);
        }
        saveData.lastRun = null;
        SaveManager.saveGame(saveData);
        
        // 显示章节完成面板
        UIManager.instance.showModal(
            '🎉 章节完成！\n\n准备好迎接下一章了吗？',
            () => {
                // 进入下一章
                const nextChapters: { [key: string]: string } = {
                    'village': 'livingroom',
                    'livingroom': 'bedroom',
                    'bedroom': 'dinner'
                };
                const nextChapter = nextChapters[this._gameContext.currentChapter];
                if (nextChapter) {
                    UIManager.instance.switchScene('BlessingSelect');
                    setTimeout(() => {
                        const blessingSelect = this.node.scene.getComponentInChildren('BlessingSelect');
                        if (blessingSelect && 'init' in blessingSelect) {
                            (blessingSelect as any).init(nextChapter);
                        }
                    }, 100);
                } else {
                    // 全部通关
                    UIManager.instance.switchScene('MainMenu');
                }
            },
            () => {
                // 返回主菜单
                UIManager.instance.switchScene('MainMenu');
            }
        );
    }
    
    /**
     * 更新调试信息
     */
    private updateDebugInfo(): void {
        if (!this.debugLabel) return;
        
        const stats = this._gameContext.playerStats.data;
        this.debugLabel.string = `
Chapter: ${this._gameContext.currentChapter}
Round: ${this._gameContext.currentRound}
Reputation: ${Math.floor(stats.reputation)}
Sanity: ${Math.floor(stats.sanity)}
RedPacket: ${stats.redPacket}
Buffs: ${this._gameContext.activeBuffs.join(', ')}
        `.trim();
        
        // 每秒更新
        this.schedule(() => {
            this.updateDebugInfo();
        }, 1);
    }
    
    update(dt: number) {
        // 检查游戏状态
        if (this._gameContext.isGameOver && !this._isPaused) {
            // 游戏已经结束
        }
    }
    
    /**
     * 动态创建UI
     */
    private createUI(): void {
        console.log('[GameplayController] 动态创建UI...');
        
        // 获取或创建Canvas
        let canvasNode = this.node.getChildByName('Canvas');
        if (!canvasNode) {
            canvasNode = new Node('Canvas');
            this.node.addChild(canvasNode);
            canvasNode.addComponent(Canvas);
            
            // 设置Canvas位置为屏幕中心
            canvasNode.setPosition(375, 667, 0);
            
            // 创建背景
            const bgNode = new Node('Background');
            canvasNode.addChild(bgNode);
            bgNode.addComponent(UITransform).setContentSize(750, 1334);
            const bgSprite = bgNode.addComponent(Sprite);
            bgSprite.color = new Color(255, 248, 220);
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
            
            console.log('[GameplayController] 相机已创建');
        }
        
        const canvas = canvasNode.getComponent(Canvas);
        
        // 创建DialoguePanel
        const dialogueNode = new Node('DialoguePanel');
        canvasNode.addChild(dialogueNode);
        this.dialoguePanel = dialogueNode.addComponent(DialoguePanel);
        
        // 创建商店按钮
        const shopBtn = new Node('ShopButton');
        canvasNode.addChild(shopBtn);
        shopBtn.setPosition(300, 550, 0);
        shopBtn.addComponent(UITransform).setContentSize(100, 50);
        shopBtn.addComponent(Sprite).color = new Color(255, 215, 0);
        this.shopButton = shopBtn.addComponent(Button);
        
        const shopLabel = new Node('Label');
        shopBtn.addChild(shopLabel);
        shopLabel.addComponent(UITransform).setContentSize(80, 40);
        const shopLbl = shopLabel.addComponent(Label);
        shopLbl.string = '商店';
        shopLbl.fontSize = 24;
        shopLbl.color = new Color(139, 0, 0);
        
        // 创建暂停按钮
        const pauseBtn = new Node('PauseButton');
        canvasNode.addChild(pauseBtn);
        pauseBtn.setPosition(-300, 550, 0);
        pauseBtn.addComponent(UITransform).setContentSize(100, 50);
        pauseBtn.addComponent(Sprite).color = new Color(200, 200, 200);
        this.pauseButton = pauseBtn.addComponent(Button);
        
        const pauseLabel = new Node('Label');
        pauseBtn.addChild(pauseLabel);
        pauseLabel.addComponent(UITransform).setContentSize(80, 40);
        const pauseLbl = pauseLabel.addComponent(Label);
        pauseLbl.string = '暂停';
        pauseLbl.fontSize = 24;
        pauseLbl.color = Color.BLACK;
        
        // 创建暂停面板（默认隐藏）
        const pausePanel = new Node('PausePanel');
        canvasNode.addChild(pausePanel);
        pausePanel.setPosition(0, 0, 0);
        pausePanel.addComponent(UITransform).setContentSize(750, 1334);
        pausePanel.addComponent(Sprite).color = new Color(0, 0, 0, 200);
        pausePanel.active = false;
        this.pausePanel = pausePanel;
        
        // 暂停面板文字
        const pauseText = new Node('PauseText');
        pausePanel.addChild(pauseText);
        pauseText.setPosition(0, 100, 0);
        pauseText.addComponent(UITransform).setContentSize(400, 100);
        const pauseTextLbl = pauseText.addComponent(Label);
        pauseTextLbl.string = '游戏暂停';
        pauseTextLbl.fontSize = 50;
        pauseTextLbl.color = Color.WHITE;
        
        // 继续按钮
        const resumeBtn = new Node('ResumeButton');
        pausePanel.addChild(resumeBtn);
        resumeBtn.setPosition(0, 0, 0);
        resumeBtn.addComponent(UITransform).setContentSize(200, 60);
        resumeBtn.addComponent(Sprite).color = new Color(100, 200, 100);
        resumeBtn.addComponent(Button);
        
        const resumeLabel = new Node('Label');
        resumeBtn.addChild(resumeLabel);
        resumeLabel.addComponent(UITransform).setContentSize(150, 40);
        const resumeLbl = resumeLabel.addComponent(Label);
        resumeLbl.string = '继续游戏';
        resumeLbl.fontSize = 28;
        resumeLbl.color = Color.WHITE;
        
        // 绑定继续按钮
        resumeBtn.getComponent(Button).node.on(Button.EventType.CLICK, this.onResume, this);
        
        console.log('[GameplayController] UI创建完成');
    }
}
