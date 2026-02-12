/**
 * 微信API适配器
 * 路径: assets/scripts/core/WechatAdapter.ts
 * 
 * 功能：
 * 1. 微信环境检测
 * 2. 用户授权（用户信息、位置等）
 * 3. 云存储/云函数调用
 * 4. 广告接入
 * 5. 振动反馈
 * 6. 屏幕常亮
 * 7. 性能监控
 */

import { sys, director } from 'cc';
import { EventBus } from './EventBus';

// 微信API类型声明
declare const wx: any;

export interface IUserInfo {
    nickName: string;
    avatarUrl: string;
    gender: number;
    country: string;
    province: string;
    city: string;
    language: string;
}

export interface ILaunchOptions {
    scene: number;
    query: { [key: string]: string };
    shareTicket: string;
    referrerInfo?: {
        appId: string;
        extraData: any;
    };
}

export class WechatAdapter {
    private static _instance: WechatAdapter;
    public static get instance(): WechatAdapter {
        if (!this._instance) {
            this._instance = new WechatAdapter();
        }
        return this._instance;
    }
    
    private _isWechat: boolean = false;
    private _userInfo: IUserInfo | null = null;
    private _launchOptions: ILaunchOptions | null = null;
    
    // 广告实例
    private _bannerAd: any = null;
    private _rewardedVideoAd: any = null;
    private _interstitialAd: any = null;
    
    constructor() {
        this._checkEnvironment();
    }
    
    /**
     * 检查运行环境
     */
    private _checkEnvironment(): void {
        this._isWechat = sys.platform === sys.Platform.WECHAT_GAME;
        
        if (this._isWechat) {
            this._initWechat();
        }
    }
    
    /**
     * 初始化微信功能
     */
    private _initWechat(): void {
        if (typeof wx === 'undefined') return;
        
        // 获取启动参数
        this._launchOptions = wx.getLaunchOptionsSync();
        
        // 监听显示事件
        wx.onShow((res: ILaunchOptions) => {
            console.log('WeChat onShow:', res);
            this._launchOptions = res;
            EventBus.emit('wechat_show', res);
        });
        
        // 监听隐藏事件
        wx.onHide(() => {
            console.log('WeChat onHide');
            EventBus.emit('wechat_hide');
        });
        
        // 监听内存不足
        wx.onMemoryWarning((res: any) => {
            console.warn('Memory warning:', res);
            EventBus.emit('memory_warning', res);
        });
        
        // 保持屏幕常亮
        this._keepScreenOn();
        
        // 初始化广告
        this._initAds();
    }
    
    // ==================== 环境检测 ====================
    
    /**
     * 是否在微信环境
     */
    public get isWechat(): boolean {
        return this._isWechat;
    }
    
    /**
     * 获取启动参数
     */
    public getLaunchOptions(): ILaunchOptions | null {
        return this._launchOptions;
    }
    
    /**
     * 从分享进入
     */
    public isFromShare(): boolean {
        return !!this._launchOptions?.query?.challenge;
    }
    
    /**
     * 获取挑战码（从分享进入）
     */
    public getChallengeCode(): string | null {
        return this._launchOptions?.query?.challenge || null;
    }
    
    // ==================== 用户授权 ====================
    
    /**
     * 获取用户信息
     */
    public async getUserInfo(): Promise<IUserInfo | null> {
        if (!this._isWechat || typeof wx === 'undefined') return null;
        
        // 如果已有用户信息，直接返回
        if (this._userInfo) return this._userInfo;
        
        try {
            // 使用 getUserProfile (推荐)
            const res = await wx.getUserProfile({
                desc: '用于展示游戏排行榜和好友对战'
            });
            
            this._userInfo = res.userInfo;
            EventBus.emit('user_info_updated', this._userInfo);
            return this._userInfo;
        } catch (err) {
            console.error('Get user info failed:', err);
            return null;
        }
    }
    
    /**
     * 获取用户OpenID（需要后端配合）
     */
    public async getUserOpenId(): Promise<string | null> {
        if (!this._isWechat || typeof wx === 'undefined') return null;
        
        try {
            const loginRes = await wx.login();
            // 将 code 发送到后端换取 openid
            // 这里只是示例，实际需要后端接口
            console.log('Login code:', loginRes.code);
            return null;
        } catch (err) {
            console.error('Login failed:', err);
            return null;
        }
    }
    
    // ==================== 云存储 ====================
    
    /**
     * 保存数据到云存储
     * @param key 键
     * @param data 数据
     */
    public async saveToCloud(key: string, data: any): Promise<boolean> {
        if (!this._isWechat || typeof wx === 'undefined') return false;
        
        try {
            await wx.setUserCloudStorage({
                KVDataList: [{
                    key: key,
                    value: JSON.stringify(data)
                }]
            });
            return true;
        } catch (err) {
            console.error('Save to cloud failed:', err);
            return false;
        }
    }
    
    /**
     * 从云存储读取数据
     * @param keys 键列表
     */
    public async getFromCloud(keys: string[]): Promise<any[] | null> {
        if (!this._isWechat || typeof wx === 'undefined') return null;
        
        try {
            const res = await wx.getUserCloudStorage({
                keyList: keys
            });
            return res.KVDataList.map((item: any) => ({
                key: item.key,
                value: JSON.parse(item.value)
            }));
        } catch (err) {
            console.error('Get from cloud failed:', err);
            return null;
        }
    }
    
    /**
     * 删除云存储数据
     * @param keys 键列表
     */
    public async removeFromCloud(keys: string[]): Promise<boolean> {
        if (!this._isWechat || typeof wx === 'undefined') return false;
        
        try {
            await wx.removeUserCloudStorage({
                keyList: keys
            });
            return true;
        } catch (err) {
            console.error('Remove from cloud failed:', err);
            return false;
        }
    }
    
    // ==================== 广告 ====================
    
    /**
     * 初始化广告
     */
    private _initAds(): void {
        if (!this._isWechat || typeof wx === 'undefined') return;
        
        // Banner广告
        if (wx.createBannerAd) {
            this._bannerAd = wx.createBannerAd({
                adUnitId: 'your-banner-ad-unit-id',
                style: {
                    left: 0,
                    top: 0,
                    width: 300
                }
            });
            
            this._bannerAd.onError((err: any) => {
                console.error('Banner ad error:', err);
            });
        }
        
        // 激励视频广告
        if (wx.createRewardedVideoAd) {
            this._rewardedVideoAd = wx.createRewardedVideoAd({
                adUnitId: 'your-rewarded-video-ad-unit-id'
            });
            
            this._rewardedVideoAd.onError((err: any) => {
                console.error('Rewarded video ad error:', err);
            });
        }
        
        // 插屏广告
        if (wx.createInterstitialAd) {
            this._interstitialAd = wx.createInterstitialAd({
                adUnitId: 'your-interstitial-ad-unit-id'
            });
            
            this._interstitialAd.onError((err: any) => {
                console.error('Interstitial ad error:', err);
            });
        }
    }
    
    /**
     * 显示Banner广告
     */
    public showBannerAd(): void {
        if (this._bannerAd) {
            this._bannerAd.show().catch((err: any) => {
                console.error('Show banner ad failed:', err);
            });
        }
    }
    
    /**
     * 隐藏Banner广告
     */
    public hideBannerAd(): void {
        if (this._bannerAd) {
            this._bannerAd.hide();
        }
    }
    
    /**
     * 播放激励视频广告
     * @returns 是否完整观看
     */
    public async playRewardedVideoAd(): Promise<boolean> {
        if (!this._rewardedVideoAd) return false;
        
        return new Promise((resolve) => {
            let rewarded = false;
            
            const onClose = (res: any) => {
                // 用户点击了【关闭广告】按钮
                // 小于 2.1.0 的基础库版本，res 是一个 undefined
                if (res && res.isEnded || res === undefined) {
                    // 正常播放结束，可以下发游戏奖励
                    rewarded = true;
                }
                
                this._rewardedVideoAd.offClose(onClose);
                resolve(rewarded);
            };
            
            this._rewardedVideoAd.onClose(onClose);
            
            this._rewardedVideoAd.show().catch(() => {
                // 失败重试
                this._rewardedVideoAd.load().then(() => {
                    this._rewardedVideoAd.show();
                }).catch((err: any) => {
                    console.error('Rewarded video ad show failed:', err);
                    resolve(false);
                });
            });
        });
    }
    
    /**
     * 显示插屏广告
     */
    public showInterstitialAd(): void {
        if (this._interstitialAd) {
            this._interstitialAd.show().catch((err: any) => {
                console.error('Show interstitial ad failed:', err);
            });
        }
    }
    
    // ==================== 设备功能 ====================
    
    /**
     * 短振动
     */
    public vibrateShort(): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.vibrateShort) {
            wx.vibrateShort({ type: 'light' });
        }
    }
    
    /**
     * 长振动
     */
    public vibrateLong(): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.vibrateLong) {
            wx.vibrateLong();
        }
    }
    
    /**
     * 保持屏幕常亮
     */
    private _keepScreenOn(): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.setKeepScreenOn) {
            wx.setKeepScreenOn({
                keepScreenOn: true
            });
        }
    }
    
    /**
     * 设置屏幕亮度
     * @param value 0-1
     */
    public setScreenBrightness(value: number): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.setScreenBrightness) {
            wx.setScreenBrightness({
                value: Math.max(0, Math.min(1, value))
            });
        }
    }
    
    // ==================== 性能与调试 ====================
    
    /**
     * 触发性能测试
     */
    public triggerGC(): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.triggerGC) {
            wx.triggerGC();
        }
    }
    
    /**
     * 获取性能数据
     */
    public getPerformance(): any {
        if (this._isWechat && typeof wx !== 'undefined' && wx.getPerformance) {
            return wx.getPerformance();
        }
        return null;
    }
    
    /**
     * 上报分析事件
     */
    public reportEvent(eventName: string, data: any): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.reportEvent) {
            wx.reportEvent(eventName, data);
        }
    }
    
    /**
     * 打开客服会话
     */
    public openCustomerService(): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.openCustomerServiceConversation) {
            wx.openCustomerServiceConversation({
                sessionFrom: 'game',
                showMessageCard: true,
                sendMessageTitle: '过年模拟器反馈',
                sendMessagePath: 'pages/index/index',
                sendMessageImg: ''
            });
        }
    }
    
    /**
     * 退出小游戏
     */
    public exitGame(): void {
        if (this._isWechat && typeof wx !== 'undefined' && wx.exitMiniProgram) {
            wx.exitMiniProgram();
        }
    }
}
