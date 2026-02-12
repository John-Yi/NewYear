/**
 * UI管理器 - 全局UI控制器
 * 路径: assets/scripts/ui/UIManager.ts
 * 
 * 功能：
 * 1. 面板栈管理（打开/关闭/返回）
 * 2. 弹窗管理
 * 3. 特效播放
 * 4. Toast提示
 * 5. 场景切换
 */

import { _decorator, Component, Node, Prefab, instantiate, director, tween, Vec3, Color, Sprite, Label, UIOpacity } from 'cc';
import { EventBus } from '../core/EventBus';

const { ccclass, property } = _decorator;

export enum UIEffect {
    PERFECT = 'perfect',      // 完美回答
    DAMAGE = 'damage',        // 负面效果
    HEAL = 'heal',            // 恢复
    LEVEL_UP = 'level_up',    // 升级/解锁
    WARNING = 'warning'       // 警告
}

export interface IPanelConfig {
    name: string;
    prefab: Prefab;
    singleton?: boolean;      // 是否单例
    modal?: boolean;          // 是否模态
    cache?: boolean;          // 是否缓存
}

@ccclass('UIManager')
export class UIManager extends Component {
    private static _instance: UIManager;
    public static get instance(): UIManager {
        if (!this._instance) {
            console.error('UIManager not initialized!');
        }
        return this._instance;
    }
    
    // UI根节点
    @property(Node)
    private uiRoot: Node | null = null;
    
    // 特效层
    @property(Node)
    private effectLayer: Node | null = null;
    
    // Toast容器
    @property(Node)
    private toastContainer: Node | null = null;
    
    // 遮罩层
    @property(Node)
    private maskLayer: Node | null = null;
    
    // 面板预制体配置
    @property([Prefab])
    private panelPrefabs: Prefab[] = [];
    
    // 特效预制体
    @property([Prefab])
    private effectPrefabs: Prefab[] = [];
    
    // 面板栈
    private _panelStack: Node[] = [];
    
    // 缓存的面板
    private _cachedPanels: Map<string, Node> = new Map();
    
    // 当前打开的弹窗
    private _currentModal: Node | null = null;
    
    onLoad() {
        if (UIManager._instance) {
            this.destroy();
            return;
        }
        UIManager._instance = this;
        
        // 订阅事件
        EventBus.on('show_toast', this.showToast, this);
        EventBus.on('play_effect', this.playEffect, this);
        EventBus.on('game_over', this.onGameOver, this);
    }
    
    onDestroy() {
        if (UIManager._instance === this) {
            UIManager._instance = null;
        }
        EventBus.offAll(this);
    }
    
    // ==================== 面板管理 ====================
    
    /**
     * 打开面板
     * @param panelName 面板名称
     * @param data 传递的数据
     * @param pushStack 是否加入面板栈
     */
    public openPanel(panelName: string, data?: any, pushStack: boolean = true): Node | null {
        // 检查缓存
        if (this._cachedPanels.has(panelName)) {
            const cached = this._cachedPanels.get(panelName);
            if (cached) {
                cached.active = true;
                this.animateIn(cached);
                if (pushStack) this._panelStack.push(cached);
                return cached;
            }
        }
        
        // 查找预制体
        const prefab = this.panelPrefabs.find(p => p.name === panelName);
        if (!prefab) {
            console.error(`Panel prefab not found: ${panelName}`);
            return null;
        }
        
        // 实例化
        const panel = instantiate(prefab);
        panel.name = panelName;
        
        if (this.uiRoot) {
            panel.parent = this.uiRoot;
        }
        
        // 初始化数据
        const panelComp = panel.getComponent('DialoguePanel') || 
                          panel.getComponent('ShopPanel') || 
                          panel.getComponent('BlessingSelect');
        if (panelComp && 'init' in panelComp) {
            (panelComp as any).init(data);
        }
        
        // 动画
        this.animateIn(panel);
        
        // 加入栈
        if (pushStack) {
            this._panelStack.push(panel);
        }
        
        return panel;
    }
    
    /**
     * 关闭面板
     * @param panelName 面板名称，为空则关闭最上层
     */
    public closePanel(panelName?: string): void {
        if (panelName) {
            // 关闭指定面板
            const index = this._panelStack.findIndex(p => p.name === panelName);
            if (index !== -1) {
                const panel = this._panelStack[index];
                this.animateOut(panel, () => {
                    panel.active = false;
                });
                this._panelStack.splice(index, 1);
            }
        } else {
            // 关闭最上层
            if (this._panelStack.length > 0) {
                const panel = this._panelStack.pop();
                if (panel) {
                    this.animateOut(panel, () => {
                        panel.active = false;
                    });
                }
            }
        }
        
        // 更新遮罩
        this.updateMask();
    }
    
    /**
     * 关闭所有面板
     */
    public closeAllPanels(): void {
        while (this._panelStack.length > 0) {
            const panel = this._panelStack.pop();
            if (panel) {
                this.animateOut(panel, () => {
                    panel.destroy();
                });
            }
        }
        this._cachedPanels.clear();
        this.updateMask();
    }
    
    /**
     * 返回上一层面板
     */
    public backPanel(): void {
        this.closePanel();
    }
    
    /**
     * 获取当前面板
     */
    public getCurrentPanel(): Node | null {
        if (this._panelStack.length > 0) {
            return this._panelStack[this._panelStack.length - 1];
        }
        return null;
    }
    
    // ==================== 弹窗管理 ====================
    
    /**
     * 显示弹窗
     * @param content 内容节点或文本
     * @param confirmCallback 确认回调
     * @param cancelCallback 取消回调
     */
    public showModal(
        content: string | Node,
        confirmCallback?: () => void,
        cancelCallback?: () => void
    ): void {
        // 关闭之前的弹窗
        if (this._currentModal) {
            this._currentModal.destroy();
        }
        
        // 创建遮罩
        this.showMask(200);
        
        // 创建弹窗（简化版，实际应该使用预制体）
        const modal = new Node('Modal');
        modal.addComponent(Sprite);
        
        // 添加内容
        if (typeof content === 'string') {
            const labelNode = new Node('Label');
            const label = labelNode.addComponent(Label);
            label.string = content;
            labelNode.parent = modal;
        } else {
            content.parent = modal;
        }
        
        if (this.uiRoot) {
            modal.parent = this.uiRoot;
        }
        
        this._currentModal = modal;
        
        // 动画
        modal.scale = new Vec3(0.8, 0.8, 1);
        tween(modal)
            .to(0.2, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .start();
    }
    
    /**
     * 关闭弹窗
     */
    public closeModal(): void {
        if (this._currentModal) {
            this.animateOut(this._currentModal, () => {
                this._currentModal?.destroy();
                this._currentModal = null;
            });
        }
        this.hideMask();
    }
    
    // ==================== 特效播放 ====================
    
    /**
     * 播放特效
     * @param effectType 特效类型
     * @param position 位置
     */
    public playEffect(effectType: UIEffect, position?: Vec3): void {
        // 查找特效预制体
        const prefab = this.effectPrefabs.find(p => p.name === effectType);
        if (!prefab) {
            console.warn(`Effect prefab not found: ${effectType}`);
            return;
        }
        
        const effect = instantiate(prefab);
        if (this.effectLayer) {
            effect.parent = this.effectLayer;
        }
        
        if (position) {
            effect.position = position;
        }
        
        // 自动销毁
        setTimeout(() => {
            effect.destroy();
        }, 2000);
    }
    
    /**
     * 显示飘字效果
     * @param text 文本
     * @param position 位置
     * @param color 颜色
     */
    public showFloatingText(text: string, position: Vec3, color: Color = Color.YELLOW): void {
        const node = new Node('FloatingText');
        const label = node.addComponent(Label);
        label.string = text;
        label.color = color;
        label.fontSize = 36;
        
        if (this.effectLayer) {
            node.parent = this.effectLayer;
            node.position = position;
        }
        
        // 飘动动画
        tween(node)
            .by(1, { position: new Vec3(0, 100, 0) })
            .parallel(
                tween().to(1, { scale: new Vec3(1.2, 1.2, 1) }),
                tween().to(1, { opacity: 0 })
            )
            .call(() => node.destroy())
            .start();
    }
    
    // ==================== Toast提示 ====================
    
    /**
     * 显示Toast
     * @param message 消息
     * @param duration 持续时间（秒）
     */
    public showToast(message: string, duration: number = 2): void {
        // 创建Toast节点
        const toast = new Node('Toast');
        toast.addComponent(UIOpacity);
        
        // 背景
        const bg = new Node('Background');
        const sprite = bg.addComponent(Sprite);
        sprite.color = new Color(0, 0, 0, 200);
        bg.parent = toast;
        
        // 文字
        const labelNode = new Node('Label');
        const label = labelNode.addComponent(Label);
        label.string = message;
        label.color = Color.WHITE;
        label.fontSize = 28;
        labelNode.parent = toast;
        
        if (this.toastContainer) {
            toast.parent = this.toastContainer;
        }
        
        // 动画
        toast.scale = new Vec3(0.8, 0.8, 1);
        tween(toast)
            .to(0.2, { scale: new Vec3(1, 1, 1) })
            .delay(duration)
            .to(0.3, { opacity: 0 })
            .call(() => toast.destroy())
            .start();
    }
    
    // ==================== 场景切换 ====================
    
    /**
     * 切换场景
     * @param sceneName 场景名称
     * @param transition 过渡效果
     */
    public switchScene(sceneName: string, transition: string = 'fade'): void {
        console.log(`[UIManager] 开始切换场景到: ${sceneName}`);
        
        // 清理当前UI
        this.closeAllPanels();
        
        console.log(`[UIManager] 面板已清理，准备加载场景`);
        
        // 场景切换
        director.loadScene(sceneName, (err) => {
            if (err) {
                console.error(`[UIManager] 场景加载失败: ${sceneName}`, err);
            } else {
                console.log(`[UIManager] 场景加载成功: ${sceneName}`);
            }
        });
        
        console.log(`[UIManager] loadScene已调用`);
    }
    
    /**
     * 预加载场景
     * @param sceneName 场景名称
     */
    public preloadScene(sceneName: string): void {
        director.preloadScene(sceneName, (err) => {
            if (err) {
                console.error(`Preload scene failed: ${sceneName}`, err);
            } else {
                console.log(`Scene preloaded: ${sceneName}`);
            }
        });
    }
    
    // ==================== 遮罩层 ====================
    
    /**
     * 显示遮罩
     * @param opacity 透明度
     */
    private showMask(opacity: number = 150): void {
        if (this.maskLayer) {
            this.maskLayer.active = true;
            const sprite = this.maskLayer.getComponent(Sprite);
            if (sprite) {
                sprite.color = new Color(0, 0, 0, opacity);
            }
        }
    }
    
    /**
     * 隐藏遮罩
     */
    private hideMask(): void {
        if (this.maskLayer) {
            this.maskLayer.active = false;
        }
    }
    
    /**
     * 更新遮罩状态
     */
    private updateMask(): void {
        const hasModal = this._panelStack.some(p => {
            // 检查面板是否为模态
            return false; // 简化处理
        });
        
        if (hasModal) {
            this.showMask();
        } else {
            this.hideMask();
        }
    }
    
    // ==================== 动画 ====================
    
    /**
     * 进入动画
     */
    private animateIn(node: Node, callback?: () => void): void {
        node.scale = new Vec3(0.9, 0.9, 1);
        node.getComponent(UIOpacity) && (node.getComponent(UIOpacity).opacity = 0);
        
        tween(node)
            .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .call(() => callback && callback())
            .start();
    }
    
    /**
     * 退出动画
     */
    private animateOut(node: Node, callback?: () => void): void {
        tween(node)
            .to(0.2, { scale: new Vec3(0.9, 0.9, 1), opacity: 0 })
            .call(() => callback && callback())
            .start();
    }
    
    // ==================== 事件处理 ====================
    
    /**
     * 游戏结束处理
     */
    private onGameOver(data: any): void {
        // 延迟显示结算面板
        setTimeout(() => {
            this.openPanel('ResultPanel', data);
        }, 1000);
    }
}
