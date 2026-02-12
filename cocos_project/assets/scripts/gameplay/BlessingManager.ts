/**
 * 祝福系统管理器
 * 路径: assets/scripts/gameplay/BlessingManager.ts
 */

import { resources, JsonAsset } from 'cc';
import { GameContext } from './GameContext';
import { EventBus } from '../core/EventBus';

export interface IBlessingConfig {
    id: string;
    name: string;
    desc: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    effects: {
        statModifier?: {
            charm?: number;
            redPacketMultiplier?: number;
            reputationMod?: number;
            sanityMod?: number;
        };
        unlockSkill?: string[];
        immuneTags?: string[];
        startStats?: {
            reputation?: number;
            sanity?: number;
            redPacket?: number;
            charm?: number;
        };
    };
}

export class BlessingManager {
    private _config: Map<string, IBlessingConfig> = new Map();
    private _isLoaded: boolean = false;
    private _loadCallbacks: Array<() => void> = [];
    
    constructor() {
        this.loadConfig();
    }
    
    /**
     * 加载祝福配置
     */
    private loadConfig() {
        resources.load('config/blessings', JsonAsset, (err, asset) => {
            if (err) {
                console.error('Failed to load blessings config:', err);
                // 使用默认配置
                this.loadDefaultConfig();
            } else {
                const list: IBlessingConfig[] = asset.json;
                list.forEach(b => this._config.set(b.id, b));
                this._isLoaded = true;
            }
            
            // 执行等待的回调
            this._loadCallbacks.forEach(cb => cb());
            this._loadCallbacks = [];
        });
    }
    
    /**
     * 加载默认配置（备用）
     */
    private loadDefaultConfig() {
        const defaults: IBlessingConfig[] = [
            {
                id: 'sweet_talker',
                name: '嘴甜王者',
                desc: '所有回答+20%好感，但红包-30%',
                rarity: 'rare',
                effects: {
                    statModifier: {
                        charm: 0.2,
                        redPacketMultiplier: 0.7,
                        reputationMod: 1.2
                    }
                }
            },
            {
                id: 'master_of_deflection',
                name: '太极宗师',
                desc: '解锁转移话题选项，50%概率让亲戚互攻',
                rarity: 'epic',
                effects: {
                    unlockSkill: ['deflection'],
                    immuneTags: ['salary', 'marriage']
                }
            },
            {
                id: 'calm_mind',
                name: '佛系青年',
                desc: '耐心消耗-30%，恢复+20%',
                rarity: 'rare',
                effects: {
                    statModifier: {
                        sanityMod: 0.7
                    }
                }
            },
            {
                id: 'rich_start',
                name: '带资进组',
                desc: '开局+1000红包，可购买高级道具',
                rarity: 'rare',
                effects: {
                    startStats: {
                        redPacket: 1000
                    }
                }
            },
            {
                id: 'trick_master',
                name: '糊弄学大师',
                desc: '解锁"糊弄"选项，大概率免疫伤害',
                rarity: 'epic',
                effects: {
                    unlockSkill: ['trick'],
                    immuneTags: ['pressure']
                }
            },
            {
                id: 'tech_priest',
                name: '赛博祭司',
                desc: '工作类问题必定完美回答',
                rarity: 'legendary',
                effects: {
                    unlockSkill: ['tech_answer'],
                    immuneTags: ['work', 'salary']
                }
            }
        ];
        
        defaults.forEach(b => this._config.set(b.id, b));
        this._isLoaded = true;
    }
    
    /**
     * 等待配置加载完成
     */
    public onLoaded(callback: () => void) {
        if (this._isLoaded) {
            callback();
        } else {
            this._loadCallbacks.push(callback);
        }
    }
    
    /**
     * 获取随机祝福
     * @param count 数量
     * @param excludeIds 排除的ID
     */
    public getRandomBlessings(count: number = 3, excludeIds: string[] = []): IBlessingConfig[] {
        const all = Array.from(this._config.values()).filter(b => !excludeIds.includes(b.id));
        
        // 按稀有度加权随机
        const weights = { common: 50, rare: 30, epic: 15, legendary: 5 };
        const weighted: IBlessingConfig[] = [];
        
        all.forEach(b => {
            const weight = weights[b.rarity] || 10;
            for (let i = 0; i < weight; i++) {
                weighted.push(b);
            }
        });
        
        // 随机选择
        const result: IBlessingConfig[] = [];
        const used = new Set<string>();
        
        while (result.length < count && used.size < all.length) {
            const randomIndex = Math.floor(Math.random() * weighted.length);
            const blessing = weighted[randomIndex];
            
            if (!used.has(blessing.id)) {
                used.add(blessing.id);
                result.push(blessing);
            }
        }
        
        return result;
    }
    
    /**
     * 应用祝福效果
     * @param ids 祝福ID列表
     * @param context 游戏上下文
     */
    public applyBlessings(ids: string[], context: GameContext) {
        ids.forEach(id => {
            const config = this._config.get(id);
            if (!config) {
                console.warn(`Blessing not found: ${id}`);
                return;
            }
            
            // 应用初始属性
            if (config.effects.startStats) {
                const startStats = config.effects.startStats;
                const modifier: any = {};
                if (startStats.reputation) modifier.reputation = startStats.reputation;
                if (startStats.sanity) modifier.sanity = startStats.sanity;
                if (startStats.redPacket) modifier.redPacket = startStats.redPacket;
                if (startStats.charm) modifier.charm = startStats.charm;
                
                context.playerStats.modify(modifier);
            }
            
            // 应用属性修正器
            if (config.effects.statModifier) {
                const mod = config.effects.statModifier;
                if (mod.charm) {
                    context.playerStats.modify({ charm: mod.charm });
                }
            }
            
            // 解锁技能
            if (config.effects.unlockSkill) {
                EventBus.emit('unlock_skills', config.effects.unlockSkill);
            }
            
            console.log(`Applied blessing: ${config.name}`);
        });
        
        EventBus.emit('blessings_applied', ids);
    }
    
    /**
     * 获取祝福配置
     * @param id 祝福ID
     */
    public getBlessing(id: string): IBlessingConfig | undefined {
        return this._config.get(id);
    }
    
    /**
     * 获取所有祝福
     */
    public getAllBlessings(): IBlessingConfig[] {
        return Array.from(this._config.values());
    }
    
    /**
     * 检查是否免疫某类问题
     * @param blessingIds 祝福ID列表
     * @param tag 问题标签
     */
    public isImmune(blessingIds: string[], tag: string): boolean {
        for (const id of blessingIds) {
            const config = this._config.get(id);
            if (config?.effects.immuneTags?.includes(tag)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * 计算属性修正
     * @param blessingIds 祝福ID列表
     * @param statName 属性名
     * @param baseValue 基础值
     */
    public calculateModifier(
        blessingIds: string[], 
        statName: 'reputation' | 'sanity' | 'redPacket',
        baseValue: number
    ): number {
        let multiplier = 1;
        
        blessingIds.forEach(id => {
            const config = this._config.get(id);
            if (config?.effects.statModifier) {
                const mod = config.effects.statModifier;
                if (statName === 'reputation' && mod.reputationMod) {
                    multiplier *= mod.reputationMod;
                }
                if (statName === 'sanity' && mod.sanityMod) {
                    multiplier *= mod.sanityMod;
                }
                if (statName === 'redPacket' && mod.redPacketMultiplier) {
                    multiplier *= mod.redPacketMultiplier;
                }
            }
        });
        
        return baseValue * multiplier;
    }
}
