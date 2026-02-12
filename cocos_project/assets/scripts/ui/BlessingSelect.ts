/**
 * 祝福选择界面
 * 路径: assets/scripts/ui/BlessingSelect.ts
 * 
 * 功能：
 * 1. 显示可选祝福
 * 2. 祝福选择
 * 3. 祝福详情展示
 * 4. 确认开始游戏
 */

import { _decorator, Component, Node, Prefab, instantiate, Label, Sprite, Button, Layout, tween, Vec3, Color, RichText } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { BlessingManager, IBlessingConfig } from '../gameplay/BlessingManager';
import { EventBus } from '../core/EventBus';
import { UIManager } from './UIManager';

const { ccclass, property } = _decorator;

@ccclass('BlessingSelect')
export class BlessingSelect extends Component {
    // 祝福卡片容器
    @property(Layout)
    private blessingContainer: Layout | null = null;
    
    // 祝福卡片预制体
    @property(Prefab)
    private blessingCardPrefab: Prefab | null = null;
    
    // 章节标题
    @property(Label)
    private chapterTitleLabel: Label | null = null;
    
    // 章节描述
    @property(Label)
    private chapterDescLabel: Label | null = null;
    
    // 详情面板
    @property(Node)
    private detailPanel: Node | null = null;
    
    // 详情名称
    @property(Label)
    private detailNameLabel: Label | null = null;
    
    // 详情描述
    @property(RichText)
    private detailDescLabel: RichText | null = null;
    
    // 稀有度标签
    @property(Sprite)
    private raritySprite: Sprite | null = null;
    
    // 确认按钮
    @property(Button)
    private confirmButton: Button | null = null;
    
    // 刷新按钮
    @property(Button)
    private refreshButton: Button | null = null;
    
    // 返回按钮
    @property(Button)
    private backButton: Button | null = null;
    
    // 已选祝福显示
    @property(Layout)
    private selectedBuffLayout: Layout | null = null;
    
    private _gameContext: GameContext;
    private _blessingManager: BlessingManager;
    private _currentBlessings: IBlessingConfig[] = [];
    private _selectedBlessing: IBlessingConfig | null = null;
    private _chapterId: string = 'village';
    
    // 稀有度颜色
    private readonly _rarityColors: { [key: string]: Color } = {
        'common': new Color(169, 169, 169),    // 灰色
        'rare': new Color(30, 144, 255),       // 蓝色
        'epic': new Color(148, 0, 211),        // 紫色
        'legendary': new Color(255, 140, 0),   // 橙色
        'UR': new Color(255, 215, 0)           // 金色
    };
    
    // 稀有度名称
    private readonly _rarityNames: { [key: string]: string } = {
        'common': '普通',
        'rare': '稀有',
        'epic': '史诗',
        'legendary': '传说',
        'UR': '超稀有'
    };
    
    onLoad() {
        this._gameContext = GameContext.instance;
        this._blessingManager = this._gameContext.blessingManager;
        
        // 绑定按钮事件
        this.confirmButton?.node.on(Button.EventType.CLICK, this.onConfirm, this);
        this.refreshButton?.node.on(Button.EventType.CLICK, this.onRefresh, this);
        this.backButton?.node.on(Button.EventType.CLICK, this.onBack, this);
        
        // 初始禁用确认按钮
        if (this.confirmButton) {
            this.confirmButton.interactable = false;
        }
    }
    
    /**
     * 初始化
     * @param chapterId 章节ID
     */
    public init(chapterId: string = 'village'): void {
        this._chapterId = chapterId;
        this.updateChapterInfo();
        this.generateBlessings();
    }
    
    /**
     * 更新章节信息
     */
    private updateChapterInfo(): void {
        const chapterInfo: { [key: string]: { name: string; desc: string } } = {
            'village': {
                name: '第一章：村口遭遇战',
                desc: '刚下车就遇三姑六婆，热身之战\n选择你的生存策略'
            },
            'livingroom': {
                name: '第二章：客厅大混战',
                desc: '沙发上的生死时速，大舅的说教时间\n继承上一章的部分属性'
            },
            'bedroom': {
                name: '第三章：卧室躲猫猫',
                desc: '最后的避风港？表弟的致命提问\n难度提升，谨慎选择'
            },
            'dinner': {
                name: '第四章：年夜饭终局',
                desc: '圆桌会议终极BOSS战，全家齐上阵\n第四章限定祝福已解锁'
            }
        };
        
        const info = chapterInfo[this._chapterId];
        if (info) {
            if (this.chapterTitleLabel) {
                this.chapterTitleLabel.string = info.name;
            }
            if (this.chapterDescLabel) {
                this.chapterDescLabel.string = info.desc;
            }
        }
    }
    
    /**
     * 生成祝福选项
     */
    private generateBlessings(): void {
        // 等待祝福管理器加载完成
        this._blessingManager.onLoaded(() => {
            // 获取随机祝福
            let count = 3;
            
            // 第四章增加UR祝福
            if (this._chapterId === 'dinner') {
                count = 4;
            }
            
            this._currentBlessings = this._blessingManager.getRandomBlessings(count);
            
            // 第四章添加UR祝福
            if (this._chapterId === 'dinner') {
                const heroBlessing: IBlessingConfig = {
                    id: 'hero_halo',
                    name: '主角光环',
                    desc: '第四章限定，全属性+20，免疫首次致命伤害',
                    rarity: 'UR',
                    effects: {
                        startStats: {
                            reputation: 20,
                            sanity: 20,
                            charm: 20
                        }
                    }
                };
                this._currentBlessings.push(heroBlessing);
            }
            
            this.renderBlessings();
        });
    }
    
    /**
     * 渲染祝福卡片
     */
    private renderBlessings(): void {
        if (!this.blessingContainer || !this.blessingCardPrefab) return;
        
        this.blessingContainer.node.removeAllChildren();
        
        this._currentBlessings.forEach((blessing, index) => {
            const card = instantiate(this.blessingCardPrefab);
            card.name = `Blessing_${blessing.id}`;
            
            // 设置名称
            const nameLabel = card.getChildByName('Name')?.getComponent(Label);
            if (nameLabel) {
                nameLabel.string = blessing.name;
            }
            
            // 设置稀有度
            const rarityLabel = card.getChildByName('Rarity')?.getComponent(Label);
            if (rarityLabel) {
                rarityLabel.string = `[${this._rarityNames[blessing.rarity]}]`;
                rarityLabel.color = this._rarityColors[blessing.rarity] || Color.WHITE;
            }
            
            // 设置简短描述
            const descLabel = card.getChildByName('Desc')?.getComponent(Label);
            if (descLabel) {
                // 截取前20个字符
                const shortDesc = blessing.desc.length > 20 
                    ? blessing.desc.substring(0, 20) + '...' 
                    : blessing.desc;
                descLabel.string = shortDesc;
            }
            
            // 设置背景颜色（根据稀有度）
            const bgSprite = card.getComponent(Sprite);
            if (bgSprite) {
                const color = this._rarityColors[blessing.rarity];
                if (color) {
                    bgSprite.color = new Color(color.r, color.g, color.b, 50);
                }
            }
            
            // 绑定点击事件
            const btn = card.getComponent(Button);
            if (btn) {
                btn.node.on(Button.EventType.CLICK, () => {
                    this.onBlessingClick(blessing, card);
                });
            }
            
            // 入场动画
            card.scale = new Vec3(0.8, 0.8, 1);
            card.opacity = 0;
            tween(card)
                .delay(index * 0.1)
                .to(0.3, { scale: new Vec3(1, 1, 1), opacity: 255 }, { easing: 'backOut' })
                .start();
            
            this.blessingContainer.node.addChild(card);
        });
    }
    
    /**
     * 祝福点击
     */
    private onBlessingClick(blessing: IBlessingConfig, cardNode: Node): void {
        // 取消之前的选择
        this.blessingContainer.node.children.forEach(child => {
            const sprite = child.getComponent(Sprite);
            if (sprite) {
                sprite.color = new Color(sprite.color.r, sprite.color.g, sprite.color.b, 50);
            }
        });
        
        // 高亮当前选择
        const selectedSprite = cardNode.getComponent(Sprite);
        if (selectedSprite) {
            const color = this._rarityColors[blessing.rarity];
            selectedSprite.color = new Color(color.r, color.g, color.b, 150);
        }
        
        this._selectedBlessing = blessing;
        
        // 显示详情
        this.showDetail(blessing);
        
        // 启用确认按钮
        if (this.confirmButton) {
            this.confirmButton.interactable = true;
        }
        
        // 播放音效
        // AudioManager.instance.playSFX('select');
    }
    
    /**
     * 显示详情
     */
    private showDetail(blessing: IBlessingConfig): void {
        if (!this.detailPanel) return;
        
        this.detailPanel.active = true;
        
        if (this.detailNameLabel) {
            this.detailNameLabel.string = blessing.name;
            const color = this._rarityColors[blessing.rarity];
            if (color) {
                this.detailNameLabel.color = color;
            }
        }
        
        if (this.detailDescLabel) {
            this.detailDescLabel.string = `<color=#FFD700>[${this._rarityNames[blessing.rarity]}]</color>\n\n${blessing.desc}`;
        }
        
        if (this.raritySprite) {
            const color = this._rarityColors[blessing.rarity];
            if (color) {
                this.raritySprite.color = color;
            }
        }
        
        // 动画
        this.detailPanel.scale = new Vec3(0.9, 0.9, 1);
        tween(this.detailPanel)
            .to(0.2, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .start();
    }
    
    /**
     * 确认选择
     */
    private onConfirm(): void {
        if (!this._selectedBlessing) return;
        
        // 应用祝福
        this._gameContext.resetGame([this._selectedBlessing.id], this._chapterId);
        
        // 播放音效
        // AudioManager.instance.playSFX('confirm');
        
        // 显示提示
        UIManager.instance.showToast(`✨ 选择了祝福：${this._selectedBlessing.name}`);
        
        // 切换到游戏场景
        UIManager.instance.switchScene('Gameplay');
    }
    
    /**
     * 刷新祝福
     */
    private onRefresh(): void {
        // 播放音效
        // AudioManager.instance.playSFX('refresh');
        
        // 重新生成（可以添加消耗机制）
        this.generateBlessings();
        
        // 重置选择
        this._selectedBlessing = null;
        if (this.confirmButton) {
            this.confirmButton.interactable = false;
        }
        if (this.detailPanel) {
            this.detailPanel.active = false;
        }
        
        UIManager.instance.showToast('🔄 祝福已刷新');
    }
    
    /**
     * 返回主菜单
     */
    private onBack(): void {
        UIManager.instance.switchScene('MainMenu');
    }
    
    /**
     * 获取已选祝福
     */
    public getSelectedBlessing(): IBlessingConfig | null {
        return this._selectedBlessing;
    }
}
