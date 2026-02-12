/**
 * 动态难度导演系统
 * 路径: assets/scripts/gameplay/DifficultyDirector.ts
 */

import { GameContext } from './GameContext';

export interface IEventSpawn {
    type: string;
    relativeCount: number;
    difficultyMultiplier?: number;
    isHelpful?: boolean;
    relativeTypes?: string[];
    specialEvent?: string;
}

export class DifficultyDirector {
    
    /**
     * 计算当前强度
     * @param context 游戏上下文
     */
    public calculateIntensity(context: GameContext): IEventSpawn {
        const stats = context.playerStats.data;
        const round = context.currentRound;
        
        // 高难度检测：面子过高触发圆桌会议
        if (stats.reputation > 80 && stats.charm > 0.5 && round > 5) {
            return {
                type: 'round_table_interrogation',
                relativeCount: 7,
                difficultyMultiplier: 2.0,
                relativeTypes: ['aunt', 'uncle', 'grandpa', 'cousin', 'neighbor'],
                specialEvent: 'boss_battle'
            };
        }
        
        // 救援机制：理智过低触发援助
        if (stats.sanity < 20) {
            return {
                type: 'cousin_rescue',
                relativeCount: 1,
                isHelpful: true,
                relativeTypes: ['cousin'],
                difficultyMultiplier: 0.5
            };
        }
        
        // 面子危机：面子过低时遇到更难的亲戚
        if (stats.reputation < 20) {
            return {
                type: 'crisis_encounter',
                relativeCount: 1,
                difficultyMultiplier: 1.5,
                relativeTypes: ['strict_uncle', 'aunt'],
                specialEvent: 'pressure_surge'
            };
        }
        
        // 根据章节调整难度
        const chapterMultiplier = this.getChapterMultiplier(context.currentChapter);
        
        // 标准生成
        return {
            type: 'normal_question',
            relativeCount: 1,
            difficultyMultiplier: (1.0 + (round * 0.1)) * chapterMultiplier,
            relativeTypes: this.getRelativeTypesForChapter(context.currentChapter, round)
        };
    }
    
    /**
     * 获取章节难度倍率
     */
    private getChapterMultiplier(chapter: string): number {
        const multipliers: { [key: string]: number } = {
            'village': 1.0,      // 第一章：村口遭遇战
            'livingroom': 1.3,   // 第二章：客厅大混战
            'bedroom': 1.6,      // 第三章：卧室躲猫猫
            'dinner': 2.0        // 第四章：年夜饭终局
        };
        return multipliers[chapter] || 1.0;
    }
    
    /**
     * 获取章节对应的亲戚类型
     */
    private getRelativeTypesForChapter(chapter: string, round: number): string[] {
        const types: { [key: string]: string[] } = {
            'village': ['aunt', 'neighbor', 'villager'],
            'livingroom': ['uncle', 'aunt', 'grandpa'],
            'bedroom': ['cousin', 'sibling', 'nephew'],
            'dinner': ['grandpa', 'uncle', 'aunt', 'cousin', 'parent']
        };
        
        const baseTypes = types[chapter] || ['aunt'];
        
        // 后期回合增加更多亲戚类型
        if (round > 3) {
            return baseTypes;
        }
        return baseTypes.slice(0, 2);
    }
    
    /**
     * 计算问题难度等级
     * @param context 游戏上下文
     */
    public calculateDifficultyLevel(context: GameContext): number {
        const stats = context.playerStats.data;
        const round = context.currentRound;
        
        let level = Math.min(5, Math.floor(round / 2) + 1);
        
        // 根据属性调整
        if (stats.charm > 0.3) level += 1;
        if (stats.sanity < 50) level -= 1;
        if (stats.reputation > 70) level += 1;
        
        return Math.max(1, Math.min(5, level));
    }
    
    /**
     * 选择下一个亲戚类型
     * @param context 游戏上下文
     */
    public selectNextRelative(context: GameContext): string {
        const spawn = this.calculateIntensity(context);
        
        if (spawn.relativeTypes && spawn.relativeTypes.length > 0) {
            const index = Math.floor(Math.random() * spawn.relativeTypes.length);
            return spawn.relativeTypes[index];
        }
        
        return 'aunt'; // 默认
    }
    
    /**
     * 检查是否触发特殊事件
     * @param context 游戏上下文
     */
    public checkSpecialEvent(context: GameContext): string | null {
        const stats = context.playerStats.data;
        const history = context.history;
        
        // 连续3次完美回答触发"亲戚围攻"
        const recentAnswers = history.slice(-3);
        if (recentAnswers.length === 3 && 
            recentAnswers.every(h => h.answerType === 'perfect')) {
            return 'siege_mode';
        }
        
        // 红包超过2000触发"借钱事件"
        if (stats.redPacket > 2000) {
            return 'borrow_money';
        }
        
        // 第10回合触发"年夜饭"
        if (context.currentRound === 10) {
            return 'dinner_time';
        }
        
        return null;
    }
}
