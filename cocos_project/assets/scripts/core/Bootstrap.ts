/**
 * Bootstrap - 游戏启动入口
 * 路径: assets/scripts/core/Bootstrap.ts
 * 
 * 功能：
 * 1. 初始化游戏上下文
 * 2. 预加载资源
 * 3. 跳转到主菜单
 */

import { _decorator, Component, director, ProgressBar, Label, resources, JsonAsset } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { UIManager } from '../ui/UIManager';
import { EventBus } from './EventBus';

const { ccclass, property } = _decorator;

@ccclass('Bootstrap')
export class Bootstrap extends Component {
    @property(ProgressBar)
    private progressBar: ProgressBar | null = null;
    
    @property(Label)
    private statusLabel: Label | null = null;
    
    @property(Label)
    private versionLabel: Label | null = null;
    
    private _loadProgress: number = 0;
    private _totalTasks: number = 4;
    private _completedTasks: number = 0;
    
    onLoad() {
        // 显示版本
        if (this.versionLabel) {
            this.versionLabel.string = 'v1.0.0';
        }
        
        // 开始加载
        this.startLoading();
    }
    
    /**
     * 开始加载
     */
    private async startLoading(): Promise<void> {
        this.updateStatus('正在初始化...');
        
        // 任务1: 初始化GameContext
        await this.initGameContext();
        this.completeTask();
        
        // 任务2: 预加载配置
        await this.preloadConfigs();
        this.completeTask();
        
        // 任务3: 初始化UIManager
        await this.initUIManager();
        this.completeTask();
        
        // 任务4: 准备完成
        await this.finalizeLoading();
        this.completeTask();
    }
    
    /**
     * 初始化游戏上下文
     */
    private initGameContext(): Promise<void> {
        return new Promise((resolve) => {
            this.updateStatus('初始化游戏核心...');
            
            // 查找或创建GameContext
            let gameContext = GameContext.instance;
            if (!gameContext) {
                const node = new Node('GameContext');
                gameContext = node.addComponent(GameContext);
                director.addPersistRootNode(node);
            }
            
            setTimeout(resolve, 500);
        });
    }
    
    /**
     * 预加载配置
     */
    private preloadConfigs(): Promise<void> {
        return new Promise((resolve) => {
            this.updateStatus('加载游戏配置...');
            
            const configs = [
                'config/blessings',
                'config/items',
                'config/dialogues/village'
            ];
            
            let loaded = 0;
            configs.forEach(path => {
                resources.load(path, JsonAsset, (err) => {
                    loaded++;
                    if (loaded >= configs.length) {
                        resolve();
                    }
                });
            });
            
            // 超时处理
            setTimeout(resolve, 2000);
        });
    }
    
    /**
     * 初始化UI管理器
     */
    private initUIManager(): Promise<void> {
        return new Promise((resolve) => {
            this.updateStatus('初始化UI系统...');
            
            // UIManager会在场景中自动初始化
            setTimeout(resolve, 300);
        });
    }
    
    /**
     * 完成加载
     */
    private finalizeLoading(): Promise<void> {
        return new Promise((resolve) => {
            this.updateStatus('准备就绪！');
            
            // 延迟跳转到主菜单
            setTimeout(() => {
                director.loadScene('MainMenu');
                resolve();
            }, 1000);
        });
    }
    
    /**
     * 完成任务
     */
    private completeTask(): void {
        this._completedTasks++;
        this._loadProgress = this._completedTasks / this._totalTasks;
        
        if (this.progressBar) {
            this.progressBar.progress = this._loadProgress;
        }
    }
    
    /**
     * 更新状态文本
     */
    private updateStatus(text: string): void {
        if (this.statusLabel) {
            this.statusLabel.string = text;
        }
        console.log(`[Bootstrap] ${text}`);
    }
}
