/**
 * 分享功能使用示例
 * 路径: assets/scripts/utils/ShareExample.ts
 * 
 * 展示如何在游戏中调用分享功能
 */

import { _decorator, Component, Button, Label, Sprite, Texture2D, SpriteFrame } from 'cc';
import { ShareManager } from '../core/ShareManager';
import { WechatAdapter } from '../core/WechatAdapter';
import { EventBus } from '../core/EventBus';
import { IGameResult } from '../core/SaveManager';

const { ccclass, property } = _decorator;

@ccclass('ShareExample')
export class ShareExample extends Component {
    @property(Label)
    private statusLabel: Label | null = null;
    
    @property(Sprite)
    private previewSprite: Sprite | null = null;
    
    @property(Button)
    private shareFriendBtn: Button | null = null;
    
    @property(Button)
    private shareTimelineBtn: Button | null = null;
    
    @property(Button)
    private downloadBtn: Button | null = null;
    
    private _shareManager: ShareManager;
    private _wechatAdapter: WechatAdapter;
    
    onLoad() {
        this._shareManager = ShareManager.instance;
        this._wechatAdapter = WechatAdapter.instance;
        
        // 订阅分享事件
        EventBus.on('share_success', this.onShareSuccess, this);
        EventBus.on('share_failed', this.onShareFailed, this);
        EventBus.on('share_image_ready', this.onShareImageReady, this);
        
        // 绑定按钮事件
        this.shareFriendBtn?.node.on(Button.EventType.CLICK, this.onShareToFriend, this);
        this.shareTimelineBtn?.node.on(Button.EventType.CLICK, this.onShareToTimeline, this);
        this.downloadBtn?.node.on(Button.EventType.CLICK, this.onDownloadImage, this);
        
        // 检查环境
        this.updateUI();
    }
    
    onDestroy() {
        EventBus.offAll(this);
    }
    
    /**
     * 更新UI状态
     */
    private updateUI(): void {
        const isWechat = this._wechatAdapter.isWechat;
        
        if (this.statusLabel) {
            this.statusLabel.string = isWechat 
                ? '✅ 微信环境已就绪' 
                : '⚠️ 非微信环境（分享功能受限）';
        }
        
        // 在非微信环境禁用部分按钮
        if (!isWechat) {
            if (this.shareFriendBtn) {
                this.shareFriendBtn.interactable = false;
            }
            if (this.shareTimelineBtn) {
                this.shareTimelineBtn.interactable = false;
            }
        }
    }
    
    /**
     * 生成示例游戏结果
     */
    private generateExampleResult(): IGameResult {
        return {
            ending: 'perfect_son',
            stats: {
                reputation: 85,
                sanity: 60,
                redPacket: 2500,
                charm: 0.3
            },
            seed: 8848,
            timestamp: Date.now(),
            chapter: 'village',
            playTime: 180000 // 3分钟
        };
    }
    
    /**
     * 分享给好友
     */
    private async onShareToFriend(): Promise<void> {
        const result = this.generateExampleResult();
        
        this.updateStatus('正在生成分享图片...');
        
        // 预生成分享图片预览
        try {
            const imageData = await this._shareManager.getShareImageData(result);
            this.showPreview(imageData);
        } catch (err) {
            console.error('Preview generation failed:', err);
        }
        
        // 调用分享
        this._shareManager.shareToFriend(result);
    }
    
    /**
     * 分享到朋友圈
     */
    private onShareToTimeline(): void {
        const result = this.generateExampleResult();
        this._shareManager.shareToTimeline(result);
    }
    
    /**
     * 下载分享图片
     */
    private onDownloadImage(): void {
        const result = this.generateExampleResult();
        this._shareManager.downloadShareImage(result);
        this.updateStatus('图片已下载');
    }
    
    /**
     * 分享成功回调
     */
    private onShareSuccess(channel: string): void {
        this.updateStatus(`✅ 分享成功！渠道: ${channel === 'friend' ? '好友' : '朋友圈'}`);
        
        // 可以给予玩家奖励
        console.log('Player shared the game, give reward!');
    }
    
    /**
     * 分享失败回调
     */
    private onShareFailed(error: any): void {
        this.updateStatus(`❌ 分享失败: ${error}`);
    }
    
    /**
     * 分享图片准备就绪
     */
    private onShareImageReady(imageData: string): void {
        this.showPreview(imageData);
    }
    
    /**
     * 显示预览
     */
    private showPreview(imageData: string): void {
        if (!this.previewSprite) return;
        
        // 从 base64 创建纹理
        const img = new Image();
        img.onload = () => {
            const texture = new Texture2D();
            texture.image = img;
            
            const spriteFrame = new SpriteFrame();
            spriteFrame.texture = texture;
            
            this.previewSprite.spriteFrame = spriteFrame;
        };
        img.src = imageData;
    }
    
    /**
     * 更新状态文本
     */
    private updateStatus(text: string): void {
        if (this.statusLabel) {
            this.statusLabel.string = text;
        }
        console.log(text);
    }
    
    // ==================== 使用示例 ====================
    
    /**
     * 示例1: 游戏结束时调用分享
     */
    public onGameEnd(result: IGameResult): void {
        // 显示分享弹窗
        console.log('游戏结束，显示分享弹窗');
        
        // 自动生成分享图片预览
        this._shareManager.getShareImageData(result).then(imageData => {
            // 显示在UI上
            this.showPreview(imageData);
        });
    }
    
    /**
     * 示例2: 从分享进入游戏
     */
    public checkShareEntry(): void {
        if (this._wechatAdapter.isFromShare()) {
            const challengeCode = this._wechatAdapter.getChallengeCode();
            console.log('从分享进入，挑战码:', challengeCode);
            
            // 解析挑战码
            if (challengeCode) {
                const config = this._shareManager.parseChallengeCode(challengeCode);
                if (config) {
                    console.log('挑战配置:', config);
                    // 使用相同配置开始游戏
                    // game.startWithChallenge(config);
                }
            }
        }
    }
    
    /**
     * 示例3: 激励视频广告 + 分享
     */
    public async watchAdForShareBonus(): Promise<void> {
        const rewarded = await this._wechatAdapter.playRewardedVideoAd();
        
        if (rewarded) {
            console.log('观看完成，获得分享奖励');
            // 给予玩家奖励
            // playerStats.modify({ redPacket: 100 });
            
            // 自动打开分享
            const result = this.generateExampleResult();
            this._shareManager.shareToFriend(result);
        } else {
            console.log('未完整观看广告');
        }
    }
}
