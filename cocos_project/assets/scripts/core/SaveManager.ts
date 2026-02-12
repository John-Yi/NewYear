/**
 * 存档管理器
 * 路径: assets/scripts/core/SaveManager.ts
 */

import { sys } from 'cc';

export interface IGameResult {
    ending: string;
    stats: {
        reputation: number;
        sanity: number;
        redPacket: number;
        charm: number;
    };
    seed: number;
    timestamp: number;
    chapter: string;
    playTime: number;
}

export interface IGameSave {
    unlockedChapters: string[];
    completedChapters: string[];
    endings: string[];
    lastRun: ICurrentRun | null;
    totalPlayTime: number;
    version: string;
}

export interface ICurrentRun {
    currentChapter: string;
    stats: {
        reputation: number;
        sanity: number;
        redPacket: number;
        charm: number;
    };
    inventory: string[];
    buffs: string[];
    flags: {
        lies: number;
        fights: number;
        tricks: number;
    };
    completed: boolean;
    startTime: number;
    history: IAnswerRecord[];
}

export interface IAnswerRecord {
    relativeId: string;
    questionTag: string;
    answerType: 'perfect' | 'normal' | 'bad';
    timestamp: number;
}

export class SaveManager {
    private static readonly KEY_SAVE = 'ny_simulator_save';
    private static readonly KEY_HISTORY = 'ny_simulator_history';
    private static readonly KEY_UNLOCKS = 'ny_simulator_unlocks';
    private static readonly VERSION = '1.0.0';
    
    /**
     * 获取默认存档数据
     */
    public static getDefaultSave(): IGameSave {
        return {
            unlockedChapters: ['village'],
            completedChapters: [],
            endings: [],
            lastRun: null,
            totalPlayTime: 0,
            version: this.VERSION
        };
    }
    
    /**
     * 保存游戏数据
     */
    public static saveGame(saveData: IGameSave): boolean {
        try {
            const data = JSON.stringify(saveData);
            sys.localStorage.setItem(this.KEY_SAVE, data);
            return true;
        } catch (e) {
            console.error('Save game failed:', e);
            return false;
        }
    }
    
    /**
     * 加载游戏数据
     */
    public static loadGame(): IGameSave {
        try {
            const data = sys.localStorage.getItem(this.KEY_SAVE);
            if (data) {
                const save = JSON.parse(data) as IGameSave;
                // 版本检查
                if (save.version !== this.VERSION) {
                    console.warn('Save version mismatch, using default');
                    return this.getDefaultSave();
                }
                return save;
            }
        } catch (e) {
            console.error('Load game failed:', e);
        }
        return this.getDefaultSave();
    }
    
    /**
     * 保存游戏结果
     */
    public static saveGameResult(result: IGameResult): boolean {
        try {
            const history = this.getHistory();
            history.push(result);
            // 只保留最近50条记录
            if (history.length > 50) {
                history.shift();
            }
            sys.localStorage.setItem(this.KEY_HISTORY, JSON.stringify(history));
            
            // 检查解锁
            this.checkUnlocks(result);
            return true;
        } catch (e) {
            console.error('Save game result failed:', e);
            return false;
        }
    }
    
    /**
     * 获取历史记录
     */
    public static getHistory(): IGameResult[] {
        try {
            const data = sys.localStorage.getItem(this.KEY_HISTORY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Get history failed:', e);
            return [];
        }
    }
    
    /**
     * 检查并更新解锁内容
     */
    private static checkUnlocks(result: IGameResult): void {
        try {
            const unlocks = this.getUnlocks();
            
            // 根据结局解锁内容
            switch (result.ending) {
                case 'perfect_son':
                    unlocks.add('character_elite');
                    break;
                case 'fight_god':
                    unlocks.add('buff_fighter_plus');
                    break;
                case 'combo_master':
                    unlocks.add('scene_bonus');
                    break;
            }
            
            // 红包成就
            if (result.stats.redPacket > 10000) {
                unlocks.add('scene_bedroom');
            }
            
            // 速通成就
            if (result.playTime < 600000) { // 10分钟
                unlocks.add('title_speedrunner');
            }
            
            sys.localStorage.setItem(this.KEY_UNLOCKS, JSON.stringify([...unlocks]));
        } catch (e) {
            console.error('Check unlocks failed:', e);
        }
    }
    
    /**
     * 获取已解锁内容
     */
    public static getUnlocks(): Set<string> {
        try {
            const data = sys.localStorage.getItem(this.KEY_UNLOCKS);
            return data ? new Set(JSON.parse(data)) : new Set();
        } catch (e) {
            console.error('Get unlocks failed:', e);
            return new Set();
        }
    }
    
    /**
     * 清除所有存档
     */
    public static clearAll(): void {
        sys.localStorage.removeItem(this.KEY_SAVE);
        sys.localStorage.removeItem(this.KEY_HISTORY);
        sys.localStorage.removeItem(this.KEY_UNLOCKS);
    }
    
    /**
     * 导出存档（用于分享）
     */
    public static exportSave(): string {
        const save = this.loadGame();
        return btoa(JSON.stringify(save));
    }
    
    /**
     * 导入存档
     */
    public static importSave(data: string): boolean {
        try {
            const save = JSON.parse(atob(data)) as IGameSave;
            if (save.version === this.VERSION) {
                return this.saveGame(save);
            }
            return false;
        } catch (e) {
            console.error('Import save failed:', e);
            return false;
        }
    }
}
