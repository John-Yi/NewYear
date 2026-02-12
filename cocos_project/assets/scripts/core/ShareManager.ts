/**
 * 微信分享管理器
 * 路径: assets/scripts/core/ShareManager.ts
 * 
 * 功能：
 * 1. 生成分享图片（Canvas绘制）
 * 2. 调用微信分享API
 * 3. 分享数据追踪
 * 4. 挑战码生成与解析
 */

import { sys, native, director } from 'cc';
import { EventBus } from './EventBus';
import { IGameResult } from './SaveManager';

// 微信API类型声明（避免直接依赖）
declare const wx: any;

export interface IShareConfig {
    title: string;
    imageUrl: string;
    query: string;
}

export interface IChallengeCode {
    chapter: string;
    seed: number;
    difficulty: string;
    version: string;
}

export class ShareManager {
    private static _instance: ShareManager;
    public static get instance(): ShareManager {
        if (!this._instance) {
            this._instance = new ShareManager();
        }
        return this._instance;
    }
    
    // 是否在微信环境中
    private _isWechat: boolean = false;
    
    // 分享标题模板
    private readonly _shareTitles: { [key: string]: string } = {
        'perfect_son': '完美通关！我是亲戚眼中的别人家的孩子 👑',
        'mental_breakdown': '抗压失败，在饭桌上崩溃了... 🤯',
        'escaped_early': '溜了溜了，这饭不吃也罢 🏃',
        'rich_man': '红包大亨！过年收入过万 💰',
        'fight_god': '家族战神！怼翻全场 ⚔️',
        'combo_master': '四连超凡！连续通关4章 🔥',
        'truth_teller': '人间清醒！低面子高存款 😎',
        'default': '来挑战《过年模拟器》吧！你能撑过几轮亲戚？'
    };
    
    // 结局描述
    private readonly _endingDesc: { [key: string]: string } = {
        'perfect_son': '完美生存者',
        'mental_breakdown': '精神崩溃',
        'escaped_early': '战术撤退',
        'rich_man': '红包大亨',
        'fight_god': '家族战神',
        'combo_master': '四连超凡',
        'truth_teller': '人间清醒',
        'single_diamond': '钻石单身汉',
        'forced_blind_date': '被迫相亲',
        'tech_priest': '赛博祭司',
        'eating_king': '干饭之王',
        'tear_shedder': '泪洒现场',
        'drunk_escape': '装醉逃过',
        'child_heart': '童心未泯',
        'bathroom_god': '厕所战神',
        'wifi_repairman': 'WiFi修理工',
        'ghost_escape': '神秘消失',
        'round_table_knight': '圆桌骑士',
        'speed_runner': '速通达人',
        'frugal_master': '节俭标兵',
        'buff_collector': 'Buff收藏家',
        'fourth_wall': '第四面墙',
        'liar_master': '谎言大师',
        'honest_brave': '诚实勇者'
    };
    
    constructor() {
        this._checkEnvironment();
    }
    
    /**
     * 检查运行环境
     */
    private _checkEnvironment(): void {
        if (sys.platform === sys.Platform.WECHAT_GAME) {
            this._isWechat = true;
            this._initWechatShare();
        } else {
            console.log('Not in WeChat environment, share features disabled');
        }
    }
    
    /**
     * 初始化微信分享
     */
    private _initWechatShare(): void {
        if (!this._isWechat || typeof wx === 'undefined') return;
        
        // 监听被动分享（用户点击右上角分享）
        wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
        });
        
        // 设置被动分享内容
        wx.onShareAppMessage(() => {
            return this._getDefaultShareData();
        });
        
        // 监听分享成功
        wx.onShowShareMenu(() => {
            console.log('Share menu shown');
        });
    }
    
    /**
     * 获取默认分享数据
     */
    private _getDefaultShareData(): IShareConfig {
        return {
            title: '过年模拟器：亲戚危机 - 你能撑过几轮？',
            imageUrl: '', // 使用默认分享图
            query: 'source=passive_share'
        };
    }
    
    /**
     * 主动分享到聊天
     * @param result 游戏结果
     */
    public shareToFriend(result: IGameResult): void {
        if (!this._isWechat || typeof wx === 'undefined') {
            console.warn('WeChat API not available');
            EventBus.emit('share_failed', '请在微信环境中使用分享功能');
            return;
        }
        
        const shareData = this._generateShareData(result);
        
        // 生成分享图片
        this._generateShareImage(result).then(imageUrl => {
            shareData.imageUrl = imageUrl;
            
            wx.shareAppMessage({
                title: shareData.title,
                imageUrl: shareData.imageUrl,
                query: shareData.query,
                success: () => {
                    console.log('Share success');
                    EventBus.emit('share_success', 'friend');
                    this._trackShare(result, 'friend');
                },
                fail: (err: any) => {
                    console.error('Share failed:', err);
                    EventBus.emit('share_failed', err);
                }
            });
        }).catch(err => {
            console.error('Generate share image failed:', err);
            // 使用文字分享
            wx.shareAppMessage({
                title: shareData.title,
                query: shareData.query
            });
        });
    }
    
    /**
     * 分享到朋友圈
     * @param result 游戏结果
     */
    public shareToTimeline(result: IGameResult): void {
        if (!this._isWechat || typeof wx === 'undefined') {
            console.warn('WeChat API not available');
            return;
        }
        
        // 朋友圈分享不支持自定义图片，使用文字
        const shareData = this._generateShareData(result);
        
        wx.shareToTimeline({
            title: shareData.title,
            query: shareData.query,
            success: () => {
                console.log('Timeline share success');
                EventBus.emit('share_success', 'timeline');
            },
            fail: (err: any) => {
                console.error('Timeline share failed:', err);
            }
        });
    }
    
    /**
     * 生成分享数据
     */
    private _generateShareData(result: IGameResult): IShareConfig {
        const endingName = this._endingDesc[result.ending] || '生存者';
        const title = this._shareTitles[result.ending] || this._shareTitles['default'];
        
        // 生成挑战码
        const challengeCode = this._generateChallengeCode({
            chapter: result.chapter,
            seed: result.seed,
            difficulty: 'normal',
            version: '1.0'
        });
        
        return {
            title: title,
            imageUrl: '',
            query: `challenge=${challengeCode}&ending=${result.ending}&chapter=${result.chapter}`
        };
    }
    
    /**
     * 生成分享图片
     * @param result 游戏结果
     */
    private _generateShareImage(result: IGameResult): Promise<string> {
        return new Promise((resolve, reject) => {
            try {
                // 创建Canvas
                const canvas = document.createElement('canvas');
                canvas.width = 600;
                canvas.height = 800;
                const ctx = canvas.getContext('2d');
                
                if (!ctx) {
                    reject(new Error('Canvas context not available'));
                    return;
                }
                
                // 绘制背景
                this._drawBackground(ctx);
                
                // 绘制标题
                this._drawTitle(ctx);
                
                // 绘制结果
                this._drawResult(ctx, result);
                
                // 绘制属性
                this._drawStats(ctx, result);
                
                // 绘制挑战码
                this._drawChallengeCode(ctx, result);
                
                // 绘制二维码区域提示
                this._drawQRHint(ctx);
                
                // 转换为图片
                const dataUrl = canvas.toDataURL('image/png');
                resolve(dataUrl);
                
            } catch (err) {
                reject(err);
            }
        });
    }
    
    /**
     * 绘制背景
     */
    private _drawBackground(ctx: CanvasRenderingContext2D): void {
        // 渐变背景
        const gradient = ctx.createLinearGradient(0, 0, 0, 800);
        gradient.addColorStop(0, '#8B0000');
        gradient.addColorStop(0.5, '#DC143C');
        gradient.addColorStop(1, '#4a0000');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 600, 800);
        
        // 装饰边框
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 8;
        ctx.strokeRect(20, 20, 560, 760);
        
        // 内边框
        ctx.lineWidth = 3;
        ctx.strokeRect(35, 35, 530, 730);
    }
    
    /**
     * 绘制标题
     */
    private _drawTitle(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 48px serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 10;
        ctx.fillText('🏮 过年模拟器 🏮', 300, 100);
        ctx.shadowBlur = 0;
        
        ctx.font = '24px serif';
        ctx.fillStyle = '#FFA500';
        ctx.fillText('Spring Festival Survivor', 300, 140);
    }
    
    /**
     * 绘制结果
     */
    private _drawResult(ctx: CanvasRenderingContext2D, result: IGameResult): void {
        const endingName = this._endingDesc[result.ending] || '生存者';
        
        // 结局标签背景
        ctx.fillStyle = 'rgba(255,215,0,0.2)';
        ctx.fillRect(100, 180, 400, 80);
        
        ctx.font = 'bold 36px serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText('结局达成', 300, 215);
        
        ctx.font = 'bold 42px serif';
        ctx.fillStyle = '#FFD700';
        ctx.fillText(endingName, 300, 255);
    }
    
    /**
     * 绘制属性
     */
    private _drawStats(ctx: CanvasRenderingContext2D, result: IGameResult): void {
        const stats = result.stats;
        const startY = 320;
        const lineHeight = 50;
        
        ctx.font = '28px serif';
        ctx.textAlign = 'left';
        
        const statsData = [
            { label: '面子值', value: Math.floor(stats.reputation), icon: '👤', color: '#FFD700' },
            { label: '耐心值', value: Math.floor(stats.sanity), icon: '💙', color: '#87CEEB' },
            { label: '红包', value: stats.redPacket, icon: '🧧', color: '#FF6347' },
            { label: '魅力', value: Math.floor(stats.charm * 100) + '%', icon: '✨', color: '#FFA500' }
        ];
        
        statsData.forEach((stat, index) => {
            const y = startY + index * lineHeight;
            
            // 图标
            ctx.font = '32px serif';
            ctx.fillText(stat.icon, 150, y);
            
            // 标签
            ctx.font = '24px serif';
            ctx.fillStyle = '#CCCCCC';
            ctx.fillText(stat.label, 200, y);
            
            // 数值
            ctx.font = 'bold 28px serif';
            ctx.fillStyle = stat.color;
            ctx.fillText(String(stat.value), 400, y);
        });
    }
    
    /**
     * 绘制挑战码
     */
    private _drawChallengeCode(ctx: CanvasRenderingContext2D, result: IGameResult): void {
        const code = this._generateChallengeCode({
            chapter: result.chapter,
            seed: result.seed,
            difficulty: 'normal',
            version: '1.0'
        });
        
        // 背景
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(100, 540, 400, 100);
        
        ctx.font = '20px serif';
        ctx.fillStyle = '#AAAAAA';
        ctx.textAlign = 'center';
        ctx.fillText('挑战码 - 好友输入可挑战相同配置', 300, 570);
        
        ctx.font = 'bold 32px monospace';
        ctx.fillStyle = '#FFD700';
        ctx.fillText(code, 300, 610);
        
        // 装饰线
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(120, 625);
        ctx.lineTo(480, 625);
        ctx.stroke();
    }
    
    /**
     * 绘制二维码提示
     */
    private _drawQRHint(ctx: CanvasRenderingContext2D): void {
        ctx.font = '18px serif';
        ctx.fillStyle = '#888888';
        ctx.textAlign = 'center';
        ctx.fillText('扫码体验游戏', 300, 680);
        
        // 二维码占位框
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 2;
        ctx.strokeRect(250, 700, 100, 100);
        
        ctx.font = '14px serif';
        ctx.fillStyle = '#666666';
        ctx.fillText('QR', 300, 755);
    }
    
    /**
     * 生成挑战码
     */
    private _generateChallengeCode(config: IChallengeCode): string {
        const chapterPrefix = config.chapter.toUpperCase().substring(0, 4);
        const seedStr = config.seed.toString().padStart(4, '0').slice(-4);
        return `${chapterPrefix}-${seedStr}`;
    }
    
    /**
     * 解析挑战码
     * @param code 挑战码
     */
    public parseChallengeCode(code: string): IChallengeCode | null {
        const match = code.match(/^([A-Z]{4})-(\d{4})$/);
        if (!match) return null;
        
        const chapterMap: { [key: string]: string } = {
            'VILL': 'village',
            'LIVI': 'livingroom',
            'BEDR': 'bedroom',
            'DINN': 'dinner'
        };
        
        const chapter = chapterMap[match[1]];
        if (!chapter) return null;
        
        return {
            chapter: chapter,
            seed: parseInt(match[2]),
            difficulty: 'normal',
            version: '1.0'
        };
    }
    
    /**
     * 追踪分享
     */
    private _trackShare(result: IGameResult, channel: string): void {
        // 可以发送到分析服务
        console.log(`Share tracked: ${channel}, ending: ${result.ending}`);
        
        // 发送自定义分析事件（如果支持）
        if (this._isWechat && typeof wx !== 'undefined' && wx.reportEvent) {
            wx.reportEvent('share_game', {
                ending: result.ending,
                chapter: result.chapter,
                channel: channel
            });
        }
    }
    
    /**
     * 获取分享图片（用于显示在UI中）
     * @param result 游戏结果
     */
    public async getShareImageData(result: IGameResult): Promise<string> {
        return this._generateShareImage(result);
    }
    
    /**
     * 下载分享图片
     * @param result 游戏结果
     */
    public downloadShareImage(result: IGameResult): void {
        this._generateShareImage(result).then(dataUrl => {
            // 在浏览器环境中下载
            if (sys.platform === sys.Platform.DESKTOP_BROWSER) {
                const link = document.createElement('a');
                link.download = `过年模拟器_${result.ending}.png`;
                link.href = dataUrl;
                link.click();
            }
            
            EventBus.emit('share_image_ready', dataUrl);
        });
    }
    
    /**
     * 是否在微信环境
     */
    public get isWechat(): boolean {
        return this._isWechat;
    }
    
    /**
     * 获取结局描述
     */
    public getEndingDesc(endingId: string): string {
        return this._endingDesc[endingId] || '神秘结局';
    }
    
    /**
     * 获取分享标题
     */
    public getShareTitle(endingId: string): string {
        return this._shareTitles[endingId] || this._shareTitles['default'];
    }
}
