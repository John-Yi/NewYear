/**
 * 主菜单控制器
 * 路径: assets/scripts/ui/MainMenu.ts
 * 
 * 功能：
 * 1. 章节选择
 * 2. 继续游戏
 * 3. 结局收集册
 * 4. 挑战码输入
 */

import { _decorator, Component, Node, Button, Label, Layout, Sprite, Color, tween, Vec3 } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { SaveManager, IGameSave } from '../core/SaveManager';
import { UIManager } from './UIManager';
import { EventBus } from '../core/EventBus';
import { WechatAdapter } from '../core/WechatAdapter';
import { ShareManager } from '../core/ShareManager';

const { ccclass, property } = _decorator;

interface IChapterInfo {
    id: string;
    name: string;
    icon: string;
    desc: string;
    difficulty: 'easy' | 'normal' | 'hard' | 'extreme';
    locked: boolean;
}

@ccclass('MainMenu')
export class MainMenu extends Component {
    @property(Layout)
    private chapterContainer: Layout | null = null;
    
    @property(Node)
    private chapterNodePrefab: Node | null = null;
    
    @property(Label)
    private progressLabel: Label | null = null;
    
    @property(Button)
    private continueButton: Button | null = null;
    
    @property(Button)
    private collectionButton: Button | null = null;
    
    @property(Button)
    private seedButton: Button | null = null;
    
    @property(Node)
    private seedInputPanel: Node | null = null;
    
    @property(Node)
    private collectionPanel: Node | null = null;
    
    private _gameContext: GameContext;
    private _saveData: IGameSave;
    private _chapters: IChapterInfo[] = [
        { id: 'village', name: '村口遭遇战', icon: '🏘️', desc: '刚下车就遇三姑六婆', difficulty: 'easy', locked: false },
        { id: 'livingroom', name: '客厅大混战', icon: '🛋️', desc: '大舅的说教时间', difficulty: 'normal', locked: true },
        { id: 'bedroom', name: '卧室躲猫猫', icon: '🚪', desc: '表弟的致命提问', difficulty: 'hard', locked: true },
        { id: 'dinner', name: '年夜饭终局', icon: '🍲', desc: '圆桌会议BOSS战', difficulty: 'extreme', locked: true }
    ];
    
    onLoad() {
        this._gameContext = GameContext.instance;
        this._saveData = SaveManager.loadGame();
        
        // 更新章节锁定状态
        this.updateChapterLocks();
        
        // 渲染章节
        this.renderChapters();
        
        // 更新进度
        this.updateProgress();
        
        // 绑定按钮
        this.continueButton?.node.on(Button.EventType.CLICK, this.onContinue, this);
        this.collectionButton?.node.on(Button.EventType.CLICK, this.onShowCollection, this);
        this.seedButton?.node.on(Button.EventType.CLICK, this.onShowSeedInput, this);
        
        // 检查是否从分享进入
        this.checkShareEntry();
    }
    
    /**
     * 更新章节锁定状态
     */
    private updateChapterLocks(): void {
        this._chapters.forEach((chapter, index) => {
            if (index === 0) {
                chapter.locked = false;
            } else {
                const prevChapter = this._chapters[index - 1];
                chapter.locked = !this._saveData.completedChapters.includes(prevChapter.id);
            }
        });
    }
    
    /**
     * 渲染章节列表
     */
    private renderChapters(): void {
        if (!this.chapterContainer) return;
        
        this.chapterContainer.node.removeAllChildren();
        
        this._chapters.forEach((chapter, index) => {
            const node = this.createChapterNode(chapter, index);
            this.chapterContainer.node.addChild(node);
        });
    }
    
    /**
     * 创建章节节点
     */
    private createChapterNode(chapter: IChapterInfo, index: number): Node {
        const node = new Node(`Chapter_${chapter.id}`);
        
        // 背景
        const bg = new Node('Background');
        const sprite = bg.addComponent(Sprite);
        sprite.color = chapter.locked ? new Color(100, 100, 100, 255) : new Color(139, 0, 0, 200);
        bg.parent = node;
        
        // 图标
        const iconNode = new Node('Icon');
        const iconLabel = iconNode.addComponent(Label);
        iconLabel.string = chapter.locked ? '🔒' : chapter.icon;
        iconLabel.fontSize = 40;
        iconNode.parent = node;
        
        // 名称
        const nameNode = new Node('Name');
        const nameLabel = nameNode.addComponent(Label);
        nameLabel.string = chapter.name;
        nameLabel.fontSize = 28;
        nameLabel.color = Color.WHITE;
        nameNode.parent = node;
        
        // 难度标签
        const diffNode = new Node('Difficulty');
        const diffLabel = diffNode.addComponent(Label);
        const diffColors = {
            'easy': '#90EE90',
            'normal': '#FFD700',
            'hard': '#FF6347',
            'extreme': '#9400D3'
        };
        diffLabel.string = `<color=${diffColors[chapter.difficulty]}>[${this.getDifficultyName(chapter.difficulty)}]</color>`;
        diffLabel.fontSize = 20;
        diffNode.parent = node;
        
        // 描述
        const descNode = new Node('Desc');
        const descLabel = descNode.addComponent(Label);
        descLabel.string = chapter.desc;
        descLabel.fontSize = 18;
        descLabel.color = new Color(200, 200, 200, 255);
        descNode.parent = node;
        
        // 状态
        if (this._saveData.completedChapters.includes(chapter.id)) {
            const statusNode = new Node('Status');
            const statusLabel = statusNode.addComponent(Label);
            statusLabel.string = '✅ 已通关';
            statusLabel.fontSize = 16;
            statusLabel.color = Color.GREEN;
            statusNode.parent = node;
        }
        
        // 按钮
        if (!chapter.locked) {
            const btn = node.addComponent(Button);
            btn.node.on(Button.EventType.CLICK, () => {
                this.onChapterSelect(chapter);
            });
            
            // 悬停效果
            node.on(Node.EventType.MOUSE_ENTER, () => {
                tween(node).to(0.2, { scale: new Vec3(1.05, 1.05, 1) }).start();
            });
            node.on(Node.EventType.MOUSE_LEAVE, () => {
                tween(node).to(0.2, { scale: new Vec3(1, 1, 1) }).start();
            });
        }
        
        // 入场动画
        node.scale = new Vec3(0.8, 0.8, 1);
        node.opacity = 0;
        tween(node)
            .delay(index * 0.1)
            .to(0.3, { scale: new Vec3(1, 1, 1), opacity: 255 }, { easing: 'backOut' })
            .start();
        
        return node;
    }
    
    /**
     * 获取难度名称
     */
    private getDifficultyName(diff: string): string {
        const names: { [key: string]: string } = {
            'easy': '简单',
            'normal': '普通',
            'hard': '困难',
            'extreme': '极难'
        };
        return names[diff] || diff;
    }
    
    /**
     * 选择章节
     */
    private onChapterSelect(chapter: IChapterInfo): void {
        console.log(`Selected chapter: ${chapter.name}`);
        
        // 检查是否有未完成的进度
        if (this._saveData.lastRun && 
            this._saveData.lastRun.currentChapter === chapter.id && 
            !this._saveData.lastRun.completed) {
            // 显示继续或重新开始选项
            UIManager.instance.showModal(
                `检测到 ${chapter.name} 有未完成的进度，是否继续？`,
                () => this.continueGame(),
                () => this.startNewGame(chapter.id)
            );
        } else {
            this.startNewGame(chapter.id);
        }
    }
    
    /**
     * 开始新游戏
     */
    private startNewGame(chapterId: string): void {
        UIManager.instance.switchScene('BlessingSelect');
        
        // 延迟初始化祝福选择
        setTimeout(() => {
            const blessingSelect = this.node.scene.getComponentInChildren('BlessingSelect');
            if (blessingSelect && 'init' in blessingSelect) {
                (blessingSelect as any).init(chapterId);
            }
        }, 100);
    }
    
    /**
     * 继续游戏
     */
    private onContinue(): void {
        if (this._saveData.lastRun && !this._saveData.lastRun.completed) {
            this.continueGame();
        } else {
            UIManager.instance.showToast('没有可继续的游戏');
        }
    }
    
    /**
     * 继续游戏逻辑
     */
    private continueGame(): void {
        if (this._saveData.lastRun) {
            // 恢复游戏状态
            // ...
            UIManager.instance.switchScene('Gameplay');
        }
    }
    
    /**
     * 更新进度显示
     */
    private updateProgress(): void {
        if (this.progressLabel) {
            const completed = this._saveData.completedChapters.length;
            const endings = this._saveData.endings.length;
            this.progressLabel.string = `已通关: ${completed}/4 章节 | 收集结局: ${endings}/24`;
        }
        
        // 更新继续按钮状态
        if (this.continueButton) {
            const hasContinue = this._saveData.lastRun && !this._saveData.lastRun.completed;
            this.continueButton.node.active = hasContinue;
        }
    }
    
    /**
     * 显示结局收集册
     */
    private onShowCollection(): void {
        if (this.collectionPanel) {
            this.collectionPanel.active = true;
            this.renderCollection();
        }
    }
    
    /**
     * 渲染收集册
     */
    private renderCollection(): void {
        // 实现结局收集册渲染
        console.log('Rendering collection...');
    }
    
    /**
     * 显示挑战码输入
     */
    private onShowSeedInput(): void {
        if (this.seedInputPanel) {
            this.seedInputPanel.active = true;
        }
    }
    
    /**
     * 检查分享入口
     */
    private checkShareEntry(): void {
        const wechatAdapter = WechatAdapter.instance;
        if (wechatAdapter.isFromShare()) {
            const code = wechatAdapter.getChallengeCode();
            if (code) {
                const shareManager = ShareManager.instance;
                const config = shareManager.parseChallengeCode(code);
                if (config) {
                    UIManager.instance.showToast(`正在加载挑战: ${code}`);
                    // 使用挑战配置开始游戏
                    setTimeout(() => {
                        this.startNewGame(config.chapter);
                    }, 1000);
                }
            }
        }
    }
}
