/**
 * 游戏上下文 - 核心游戏管理器
 * 路径: assets/scripts/gameplay/GameContext.ts
 */

import { _decorator, Component, director } from 'cc';
import { PlayerStats, IPlayerStats } from './PlayerStats';
import { BlessingManager } from './BlessingManager';
import { DifficultyDirector } from './DifficultyDirector';
import { DialogueSystem, IAnswerRecord } from './DialogueSystem';
import { EventBus } from '../core/EventBus';

const { ccclass, property } = _decorator;

export interface IGameState {
    currentSeed: number;
    currentRound: number;
    activeBuffs: string[];
    history: IAnswerRecord[];
}

@ccclass('GameContext')
export class GameContext extends Component {
    // 单例模式
    private static _instance: GameContext = null;
    public static get instance(): GameContext { 
        return this._instance; 
    }
    
    // 核心系统
    public playerStats: PlayerStats;
    public blessingManager: BlessingManager;
    public difficultyDirector: DifficultyDirector;
    public dialogueSystem: DialogueSystem;
    
    // 游戏状态
    public currentSeed: number = 0;
    public currentRound: number = 0;
    public activeBuffs: string[] = [];
    public history: IAnswerRecord[] = [];
    
    // 游戏配置
    public currentChapter: string = 'village';
    public isGameOver: boolean = false;
    
    onLoad() {
        if (GameContext._instance) {
            this.destroy();
            return;
        }
        GameContext._instance = this;
        director.addPersistRootNode(this.node);
        
        this.initialize();
    }
    
    onDestroy() {
        if (GameContext._instance === this) {
            GameContext._instance = null;
        }
        EventBus.offAll(this);
    }
    
    private initialize() {
        this.playerStats = new PlayerStats();
        this.blessingManager = new BlessingManager();
        this.difficultyDirector = new DifficultyDirector();
        this.dialogueSystem = new DialogueSystem();
        this.currentSeed = Date.now();
        
        // 订阅游戏结束事件
        EventBus.on(PlayerStats.EVENT_SANITY_ZERO, this.onSanityZero, this);
        EventBus.on(PlayerStats.EVENT_REPUTATION_ZERO, this.onReputationZero, this);
    }
    
    /**
     * 重置游戏
     * @param blessingIds 选中的祝福ID列表
     * @param chapter 当前章节
     */
    public resetGame(blessingIds: string[], chapter: string = 'village') {
        this.playerStats.reset();
        this.activeBuffs = blessingIds;
        this.currentRound = 0;
        this.history = [];
        this.currentChapter = chapter;
        this.isGameOver = false;
        this.currentSeed = Date.now();
        
        // 应用祝福效果
        this.blessingManager.applyBlessings(blessingIds, this);
        
        // 初始化对话系统
        this.dialogueSystem.loadDialogueBatch(chapter);
    }
    
    /**
     * 获取下一个对话
     */
    public getNextDialogue() {
        return this.dialogueSystem.getNextDialogue(this);
    }
    
    /**
     * 选择回答
     * @param answerId 回答选项ID
     */
    public selectAnswer(answerId: string) {
        const result = this.dialogueSystem.selectAnswer(answerId, this);
        if (result.success) {
            this.currentRound++;
        }
        return result;
    }
    
    /**
     * 理智归零处理
     */
    private onSanityZero() {
        this.isGameOver = true;
        EventBus.emit('game_over', { reason: 'sanity_zero', ending: 'breakdown' });
    }
    
    /**
     * 面子归零处理
     */
    private onReputationZero() {
        this.isGameOver = true;
        EventBus.emit('game_over', { reason: 'reputation_zero', ending: 'disgraced' });
    }
    
    /**
     * 检查是否满足条件
     * @param condition 条件配置
     */
    public checkCondition(condition: { 
        requiredBlessing?: string;
        minReputation?: number;
        maxSanity?: number;
    }): boolean {
        const stats = this.playerStats.data;
        
        if (condition.requiredBlessing && 
            !this.activeBuffs.includes(condition.requiredBlessing)) {
            return false;
        }
        
        if (condition.minReputation !== undefined && 
            stats.reputation < condition.minReputation) {
            return false;
        }
        
        if (condition.maxSanity !== undefined && 
            stats.sanity > condition.maxSanity) {
            return false;
        }
        
        return true;
    }
    
    /**
     * 添加Buff
     * @param buffId Buff ID
     */
    public addBuff(buffId: string) {
        if (!this.activeBuffs.includes(buffId)) {
            this.activeBuffs.push(buffId);
            EventBus.emit('buff_added', buffId);
        }
    }
    
    /**
     * 移除Buff
     * @param buffId Buff ID
     */
    public removeBuff(buffId: string) {
        const index = this.activeBuffs.indexOf(buffId);
        if (index !== -1) {
            this.activeBuffs.splice(index, 1);
            EventBus.emit('buff_removed', buffId);
        }
    }
    
    /**
     * 检查是否有指定Buff
     * @param buffId Buff ID
     */
    public hasBuff(buffId: string): boolean {
        return this.activeBuffs.includes(buffId);
    }
    
    /**
     * 获取游戏状态快照
     */
    public getSnapshot(): IGameState {
        return {
            currentSeed: this.currentSeed,
            currentRound: this.currentRound,
            activeBuffs: [...this.activeBuffs],
            history: [...this.history]
        };
    }
}
