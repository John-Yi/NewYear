/**
 * 商店面板控制器
 * 路径: assets/scripts/ui/ShopPanel.ts
 * 
 * 功能：
 * 1. 显示商品列表
 * 2. 购买道具
 * 3. 更新余额显示
 * 4. 道具效果应用
 */

import { _decorator, Component, Node, Prefab, instantiate, Label, Sprite, Button, ScrollView, Layout, tween, Vec3, Color } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { EventBus } from '../core/EventBus';
import { UIManager } from './UIManager';

const { ccclass, property } = _decorator;

export interface IShopItem {
    id: string;
    name: string;
    icon: string;
    price: number;
    desc: string;
    effect: string;
    value?: number;
    duration?: number;
    usable: boolean;
}

@ccclass('ShopPanel')
export class ShopPanel extends Component {
    // 商品网格容器
    @property(Layout)
    private itemGrid: Layout | null = null;
    
    // 商品卡片预制体
    @property(Prefab)
    private itemCardPrefab: Prefab | null = null;
    
    // 红包余额显示
    @property(Label)
    private moneyLabel: Label | null = null;
    
    // 商品详情面板
    @property(Node)
    private detailPanel: Node | null = null;
    
    // 详情名称
    @property(Label)
    private detailNameLabel: Label | null = null;
    
    // 详情描述
    @property(Label)
    private detailDescLabel: Label | null = null;
    
    // 详情价格
    @property(Label)
    private detailPriceLabel: Label | null = null;
    
    // 购买按钮
    @property(Button)
    private buyButton: Button | null = null;
    
    // 关闭按钮
    @property(Button)
    private closeButton: Button | null = null;
    
    // 已购道具列表
    @property(Layout)
    private inventoryLayout: Layout | null = null;
    
    private _gameContext: GameContext;
    private _items: IShopItem[] = [];
    private _selectedItem: IShopItem | null = null;
    private _itemConfigs: Map<string, IShopItem> = new Map();
    
    onLoad() {
        this._gameContext = GameContext.instance;
        
        // 加载商品配置
        this.loadShopItems();
        
        // 绑定按钮事件
        this.closeButton?.node.on(Button.EventType.CLICK, this.onClose, this);
        this.buyButton?.node.on(Button.EventType.CLICK, this.onBuy, this);
        
        // 订阅属性变化
        EventBus.on('stats_change', this.onStatsChange, this);
    }
    
    onEnable() {
        this.refreshUI();
    }
    
    onDestroy() {
        EventBus.offAll(this);
    }
    
    /**
     * 初始化（由UIManager调用）
     */
    public init(data?: any): void {
        this.refreshUI();
    }
    
    /**
     * 加载商店商品
     */
    private loadShopItems(): void {
        // 默认商品配置
        const defaultItems: IShopItem[] = [
            {
                id: 'fake_partner_photo',
                name: '假对象照片',
                icon: '👫',
                price: 888,
                desc: '免疫婚恋问题，持续3回合',
                effect: 'block_love',
                duration: 3,
                usable: true
            },
            {
                id: 'fake_offer',
                name: '伪造Offer',
                icon: '📄',
                price: 666,
                desc: '面子+30，一次性',
                effect: 'rep_up',
                value: 30,
                usable: true
            },
            {
                id: 'fake_wine',
                name: '假茅台',
                icon: '🍶',
                price: 399,
                desc: '长辈好感+50，红包+200',
                effect: 'gift',
                value: 50,
                usable: true
            },
            {
                id: 'fake_call',
                name: '假来电',
                icon: '📱',
                price: 200,
                desc: '跳过当前对话',
                effect: 'skip',
                usable: true
            },
            {
                id: 'candy',
                name: '大白兔',
                icon: '🍬',
                price: 50,
                desc: '耐心+20',
                effect: 'heal',
                value: 20,
                usable: true
            },
            {
                id: 'mystery_seed',
                name: '神秘种子',
                icon: '🌱',
                price: 2024,
                desc: '解锁真结局线索',
                effect: 'meta',
                usable: false
            },
            {
                id: 'red_envelope',
                name: '红包炸弹',
                icon: '🧧',
                price: 500,
                desc: '给亲戚发红包，面子+20',
                effect: 'bribe',
                value: 20,
                usable: true
            },
            {
                id: 'lucky_charm',
                name: '护身符',
                icon: '🧿',
                price: 128,
                desc: '下次回答效果+50%',
                effect: 'boost',
                value: 0.5,
                usable: true
            }
        ];
        
        this._items = defaultItems;
        this._items.forEach(item => this._itemConfigs.set(item.id, item));
    }
    
    /**
     * 刷新UI
     */
    private refreshUI(): void {
        this.renderItemGrid();
        this.updateMoneyDisplay();
        this.renderInventory();
    }
    
    /**
     * 渲染商品网格
     */
    private renderItemGrid(): void {
        if (!this.itemGrid || !this.itemCardPrefab) return;
        
        this.itemGrid.node.removeAllChildren();
        
        this._items.forEach((item, index) => {
            const card = instantiate(this.itemCardPrefab);
            
            // 设置图标
            const iconLabel = card.getChildByName('Icon')?.getComponent(Label);
            if (iconLabel) {
                iconLabel.string = item.icon;
            }
            
            // 设置名称
            const nameLabel = card.getChildByName('Name')?.getComponent(Label);
            if (nameLabel) {
                nameLabel.string = item.name;
            }
            
            // 设置价格
            const priceLabel = card.getChildByName('Price')?.getComponent(Label);
            if (priceLabel) {
                priceLabel.string = `💰 ${item.price}`;
            }
            
            // 检查余额
            const canAfford = this._gameContext.playerStats.data.redPacket >= item.price;
            
            // 设置按钮状态
            const btn = card.getComponent(Button);
            if (btn) {
                btn.interactable = canAfford;
                btn.node.on(Button.EventType.CLICK, () => {
                    this.onItemClick(item);
                });
            }
            
            // 灰度显示买不起的商品
            if (!canAfford) {
                const sprite = card.getComponent(Sprite);
                if (sprite) {
                    sprite.grayscale = true;
                }
            }
            
            // 入场动画
            card.scale = new Vec3(0.8, 0.8, 1);
            tween(card)
                .delay(index * 0.05)
                .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
                .start();
            
            this.itemGrid.node.addChild(card);
        });
    }
    
    /**
     * 渲染已购道具
     */
    private renderInventory(): void {
        if (!this.inventoryLayout) return;
        
        this.inventoryLayout.node.removeAllChildren();
        
        const inventory = this._gameContext['inventory'] || [];
        
        inventory.forEach((itemId: string) => {
            const item = this._itemConfigs.get(itemId);
            if (item) {
                const iconNode = new Node('InventoryItem');
                const label = iconNode.addComponent(Label);
                label.string = item.icon;
                label.fontSize = 40;
                
                this.inventoryLayout.node.addChild(iconNode);
            }
        });
    }
    
    /**
     * 商品点击
     */
    private onItemClick(item: IShopItem): void {
        this._selectedItem = item;
        
        // 显示详情
        if (this.detailPanel) {
            this.detailPanel.active = true;
            
            if (this.detailNameLabel) {
                this.detailNameLabel.string = `${item.icon} ${item.name}`;
            }
            if (this.detailDescLabel) {
                this.detailDescLabel.string = item.desc;
            }
            if (this.detailPriceLabel) {
                this.detailPriceLabel.string = `💰 ${item.price}`;
            }
            
            // 检查余额
            const canAfford = this._gameContext.playerStats.data.redPacket >= item.price;
            if (this.buyButton) {
                this.buyButton.interactable = canAfford;
                const btnLabel = this.buyButton.getComponentInChildren(Label);
                if (btnLabel) {
                    btnLabel.string = canAfford ? '购买' : '余额不足';
                }
            }
            
            // 动画
            this.detailPanel.scale = new Vec3(0.8, 0.8, 1);
            tween(this.detailPanel)
                .to(0.2, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
                .start();
        }
    }
    
    /**
     * 购买道具
     */
    private onBuy(): void {
        if (!this._selectedItem) return;
        
        const stats = this._gameContext.playerStats;
        
        // 检查余额
        if (stats.data.redPacket < this._selectedItem.price) {
            UIManager.instance.showToast('💸 红包不足！');
            return;
        }
        
        // 扣除红包
        stats.modify({ redPacket: -this._selectedItem.price });
        
        // 应用效果
        this.applyItemEffect(this._selectedItem);
        
        // 添加到背包
        if (!this._gameContext['inventory']) {
            this._gameContext['inventory'] = [];
        }
        this._gameContext['inventory'].push(this._selectedItem.id);
        
        // 播放音效
        // AudioManager.instance.playSFX('buy');
        
        // 显示提示
        UIManager.instance.showToast(`✅ 购买成功：${this._selectedItem.name}`);
        
        // 关闭详情
        this.hideDetail();
        
        // 刷新UI
        this.refreshUI();
    }
    
    /**
     * 应用道具效果
     */
    private applyItemEffect(item: IShopItem): void {
        const stats = this._gameContext.playerStats;
        
        switch (item.effect) {
            case 'rep_up':
                stats.modify({ reputation: item.value || 30 });
                break;
            case 'heal':
                stats.modify({ sanity: item.value || 20 });
                break;
            case 'gift':
                stats.modify({ 
                    reputation: item.value || 50,
                    redPacket: 200 
                });
                break;
            case 'bribe':
                stats.modify({ reputation: item.value || 20 });
                break;
            case 'block_love':
                // 添加免疫Buff
                this._gameContext.addBuff('immune_love');
                break;
            case 'skip':
                // 跳过当前对话
                EventBus.emit('skip_dialogue');
                break;
            case 'force_end':
                EventBus.emit('force_end_dialogue');
                break;
            case 'meta':
                // 解锁真结局
                EventBus.emit('unlock_meta_ending');
                break;
            case 'boost':
                this._gameContext.addBuff('answer_boost');
                break;
        }
    }
    
    /**
     * 隐藏详情面板
     */
    private hideDetail(): void {
        if (this.detailPanel) {
            tween(this.detailPanel)
                .to(0.2, { scale: new Vec3(0.8, 0.8, 1) })
                .call(() => {
                    this.detailPanel.active = false;
                })
                .start();
        }
        this._selectedItem = null;
    }
    
    /**
     * 更新余额显示
     */
    private updateMoneyDisplay(): void {
        if (this.moneyLabel) {
            const money = this._gameContext.playerStats.data.redPacket;
            this.moneyLabel.string = `💰 ${money}`;
            
            // 余额不足时变红
            if (money < 100) {
                this.moneyLabel.color = Color.RED;
            } else {
                this.moneyLabel.color = Color.YELLOW;
            }
        }
    }
    
    /**
     * 属性变化回调
     */
    private onStatsChange(): void {
        this.updateMoneyDisplay();
        this.renderItemGrid();
    }
    
    /**
     * 关闭商店
     */
    private onClose(): void {
        UIManager.instance.closePanel('ShopPanel');
    }
    
    /**
     * 使用道具
     * @param itemId 道具ID
     */
    public useItem(itemId: string): boolean {
        const item = this._itemConfigs.get(itemId);
        if (!item || !item.usable) return false;
        
        // 应用效果
        this.applyItemEffect(item);
        
        // 从背包移除
        const inventory = this._gameContext['inventory'];
        if (inventory) {
            const index = inventory.indexOf(itemId);
            if (index !== -1) {
                inventory.splice(index, 1);
            }
        }
        
        this.renderInventory();
        return true;
    }
}
