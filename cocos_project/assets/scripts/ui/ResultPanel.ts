/**
 * 结算面板
 * 路径: assets/scripts/ui/ResultPanel.ts
 * 
 * 功能：
 * 1. 显示游戏结果
 * 2. 分享功能
 * 3. 返回主菜单
 */

import { _decorator, Component, Node, Button, Label, Sprite, Color } from 'cc';
import { UIManager } from './UIManager';
import { ShareManager } from '../core/ShareManager';

const { ccclass, property } = _decorator;

interface ResultData {
    ending: string;
    stats: {
        reputation: number;
        sanity: number;
        redPacket: number;
    };
    chapter: string;
    playTime: number;
}

@ccclass('ResultPanel')
export class ResultPanel extends Component {
    @property(Label)
    private endingLabel: Label | null = null;
    
    @property(Label)
    private statsLabel: Label | null = null;
    
    @property(Label)
    private timeLabel: Label | null = null;
    
    @property(Button)
    private shareButton: Button | null = null;
    
    @property(Button)
    private retryButton: Button | null = null;
    
    @property(Button)
    private menuButton: Button | null = null;
    
    @property(Sprite)
    private background: Sprite | null = null;
    
    private _data: ResultData | null = null;
    
    onLoad() {
        // 绑定按钮
        this.shareButton?.node.on(Button.EventType.CLICK, this.onShare, this);
        this.retryButton?.node.on(Button.EventType.CLICK, this.onRetry, this);
        this.menuButton?.node.on(Button.EventType.CLICK, this.onBackToMenu, this);
    }
    
    /**
     * 设置结果数据
     */
    public setData(data: ResultData): void {
        this._data = data;
        this.updateUI();
    }
    
    /**
     * 更新UI
     */
    private updateUI(): void {
        if (!this._data) return;
        
        // 结局标签
        const endingNames: { [key: string]: string } = {
            'perfect': '💎 完美通关',
            'good': '🌟 良好结局',
            'bad': '😢 遗憾收场',
            'worst': '💀 彻底失败'
        };
        
        if (this.endingLabel) {
            this.endingLabel.string = endingNames[this._data.ending] || '游戏结束';
        }
        
        // 统计数据
        if (this.statsLabel) {
            this.statsLabel.string = `
声望: ${Math.floor(this._data.stats.reputation)}
理智: ${Math.floor(this._data.stats.sanity)}
红包: ${this._data.stats.redPacket}
            `.trim();
        }
        
        // 游戏时间
        if (this.timeLabel) {
            const seconds = Math.floor(this._data.playTime / 1000);
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            this.timeLabel.string = `游戏时长: ${minutes}分${remainingSeconds}秒`;
        }
        
        // 根据结局设置背景颜色
        if (this.background) {
            const colors: { [key: string]: Color } = {
                'perfect': new Color(255, 215, 0, 255),    // 金色
                'good': new Color(100, 200, 100, 255),     // 绿色
                'bad': new Color(200, 100, 100, 255),      // 红色
                'worst': new Color(50, 50, 50, 255)        // 黑色
            };
            this.background.color = colors[this._data.ending] || Color.WHITE;
        }
    }
    
    /**
     * 分享
     */
    private onShare(): void {
        if (!this._data) return;
        
        // 生成分享图片
        const shareImage = ShareManager.generateShareImage({
            chapter: this._data.chapter,
            ending: this._data.ending,
            stats: this._data.stats
        });
        
        // 显示分享弹窗
        UIManager.instance.showToast('分享图片已生成！');
        
        // 调用微信分享
        ShareManager.shareToWeChat(shareImage);
    }
    
    /**
     * 重试
     */
    private onRetry(): void {
        if (!this._data) return;
        
        // 关闭面板
        UIManager.instance.closePanel(this.node);
        
        // 重新加载当前章节
        UIManager.instance.switchScene('BlessingSelect');
        setTimeout(() => {
            const blessingSelect = this.node.scene.getComponentInChildren('BlessingSelect');
            if (blessingSelect && 'init' in blessingSelect) {
                (blessingSelect as any).init(this._data!.chapter);
            }
        }, 100);
    }
    
    /**
     * 返回主菜单
     */
    private onBackToMenu(): void {
        UIManager.instance.closePanel(this.node);
        UIManager.instance.switchScene('MainMenu');
    }
}
