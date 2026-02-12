/**
 * 对话系统
 * 路径: assets/scripts/gameplay/DialogueSystem.ts
 */

import { resources, JsonAsset } from 'cc';
import { GameContext } from './GameContext';
import { EventBus } from '../core/EventBus';

export interface IAnswerRecord {
    relativeId: string;
    questionTag: string;
    answerType: 'perfect' | 'normal' | 'bad';
    timestamp: number;
}

export interface IAnswerOption {
    id: string;
    text: string;
    requiredBlessing?: string;
    requiredSkill?: string;
    
    outcomes: {
        reputationDelta: number;
        sanityDelta: number;
        redPacketDelta: number;
        nextDialogueId?: string;
        triggerEvent?: string;
        addBuff?: string;
        ending?: string;
    };
    
    animation?: string;
    sfx?: string;
    tag?: 'fight' | 'trick' | 'lie' | 'honest';
}

export interface IDialogueNode {
    id: string;
    relativeId: string;
    question: string;
    tags: string[];
    difficulty: number;
    pressureCost: number;
    
    answers: IAnswerOption[];
    
    condition?: {
        requiredBlessing?: string;
        minReputation?: number;
        maxSanity?: number;
    };
}

export interface IAnswerResult {
    success: boolean;
    outcomes?: IAnswerOption['outcomes'];
    nextNodeId?: string;
    answerType?: 'perfect' | 'normal' | 'bad';
}

export class DialogueSystem {
    private _currentNode: IDialogueNode | null = null;
    private _dialogueMap: Map<string, IDialogueNode> = new Map();
    private _isLoaded: boolean = false;
    private _currentChapter: string = '';
    
    /**
     * 加载对话批次
     * @param chapter 章节ID
     */
    public loadDialogueBatch(chapter: string) {
        this._currentChapter = chapter;
        this._dialogueMap.clear();
        this._isLoaded = false;
        
        const path = `config/dialogues/${chapter}`;
        console.log(`[DialogueSystem] 开始加载对话: ${path}`);
        
        resources.load(path, JsonAsset, (err, asset) => {
            if (err) {
                console.error(`[DialogueSystem] 加载失败: ${chapter}`, err);
                console.log(`[DialogueSystem] 使用默认对话`);
                this.loadDefaultDialogues(chapter);
            } else {
                console.log(`[DialogueSystem] 加载成功: ${chapter}`);
                const data = asset.json;
                console.log(`[DialogueSystem] 数据内容:`, data);
                
                if (data) {
                    // 支持两种格式：
                    // 1. 直接有dialogues数组
                    // 2. 有relatives数组，每个relative有dialogues
                    let allDialogues: IDialogueNode[] = [];
                    
                    if (data.dialogues && Array.isArray(data.dialogues)) {
                        // 格式1：直接dialogues数组
                        allDialogues = data.dialogues;
                    } else if (data.relatives && Array.isArray(data.relatives)) {
                        // 格式2：从relatives中提取dialogues
                        data.relatives.forEach((relative: any) => {
                            if (relative.dialogues && Array.isArray(relative.dialogues)) {
                                allDialogues = allDialogues.concat(relative.dialogues);
                            }
                        });
                    }
                    
                    if (allDialogues.length > 0) {
                        allDialogues.forEach((node: IDialogueNode) => {
                            this._dialogueMap.set(node.id, node);
                        });
                        console.log(`[DialogueSystem] 加载了 ${allDialogues.length} 个对话节点`);
                    } else {
                        console.warn(`[DialogueSystem] 没有找到对话数据`);
                        this.loadDefaultDialogues(chapter);
                        return;
                    }
                    this._isLoaded = true;
                    EventBus.emit('dialogues_loaded', chapter);
                } else {
                    console.warn(`[DialogueSystem] 对话数据格式不正确，使用默认对话`);
                    this.loadDefaultDialogues(chapter);
                }
            }
        });
    }
    
    /**
     * 加载默认对话（备用）
     */
    private loadDefaultDialogues(chapter: string) {
        const defaults: { [key: string]: IDialogueNode[] } = {
            'village': [
                {
                    id: 'v1_greeting',
                    relativeId: 'aunt_wang',
                    question: '哎呀，小王回来了！让姨妈看看，是不是瘦了？',
                    tags: ['greeting'],
                    difficulty: 1,
                    pressureCost: 5,
                    answers: [
                        { id: 'v1a_polite', text: '姨妈好！最近工作有点忙', outcomes: { reputationDelta: 5, sanityDelta: -3, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v1a_deflect', text: '在健身呢，姨妈您身体还好吧？', outcomes: { reputationDelta: 10, sanityDelta: 0, redPacketDelta: 0 }, tag: 'trick' },
                        { id: 'v1a_escape', text: '（接电话）喂？什么？我马上来！', outcomes: { reputationDelta: -5, sanityDelta: 5, redPacketDelta: 0 }, tag: 'trick' }
                    ]
                },
                {
                    id: 'v2_salary',
                    relativeId: 'aunt_wang',
                    question: '工资涨了吗？现在一个月挣多少钱啊？',
                    tags: ['salary', 'privacy'],
                    difficulty: 2,
                    pressureCost: 10,
                    answers: [
                        { id: 'v2a_honest', text: '如实回答：月薪8000', outcomes: { reputationDelta: -5, sanityDelta: -5, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v2a_vague', text: '糊弄学：够花，够花', outcomes: { reputationDelta: 0, sanityDelta: -3, redPacketDelta: 0 }, tag: 'trick' },
                        { id: 'v2a_fight', text: '【战斗】关你什么事？', outcomes: { reputationDelta: -10, sanityDelta: 10, redPacketDelta: 0 }, tag: 'fight' }
                    ]
                },
                {
                    id: 'v3_girlfriend',
                    relativeId: 'uncle',
                    question: '有女朋友了吗？什么时候带回来给叔叔看看？',
                    tags: ['girlfriend', 'pressure'],
                    difficulty: 2,
                    pressureCost: 8,
                    answers: [
                        { id: 'v3a_lie', text: '【谎言】有了，下次带回来', outcomes: { reputationDelta: 10, sanityDelta: -5, redPacketDelta: 50 }, tag: 'trick' },
                        { id: 'v3a_truth', text: '还没遇到合适的', outcomes: { reputationDelta: 0, sanityDelta: -3, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v3a_deflect', text: '叔叔，您先给我介绍一个？', outcomes: { reputationDelta: 5, sanityDelta: 0, redPacketDelta: 0 }, tag: 'trick' }
                    ]
                },
                {
                    id: 'v4_house',
                    relativeId: 'uncle',
                    question: '买房了吗？现在房价这么贵，要不要家里支援？',
                    tags: ['house', 'money'],
                    difficulty: 3,
                    pressureCost: 12,
                    answers: [
                        { id: 'v4a_proud', text: '买了，在市中心，200平', outcomes: { reputationDelta: 15, sanityDelta: -10, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v4a_humble', text: '还在攒钱，不急', outcomes: { reputationDelta: 5, sanityDelta: 0, redPacketDelta: 100 }, tag: 'honest' },
                        { id: 'v4a_fight', text: '【战斗】您先支援我200万？', outcomes: { reputationDelta: -15, sanityDelta: 15, redPacketDelta: 0 }, tag: 'fight' }
                    ]
                },
                {
                    id: 'v5_car',
                    relativeId: 'cousin',
                    question: '哥，你开车回来的吗？什么车啊？',
                    tags: ['car', 'comparison'],
                    difficulty: 1,
                    pressureCost: 5,
                    answers: [
                        { id: 'v5a_truth', text: '坐地铁回来的，环保', outcomes: { reputationDelta: 0, sanityDelta: 5, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v5a_lie', text: '【谎言】宝马，停在村口了', outcomes: { reputationDelta: 10, sanityDelta: -5, redPacketDelta: 0 }, tag: 'trick' },
                        { id: 'v5a_reverse', text: '你呢？考驾照了吗？', outcomes: { reputationDelta: 5, sanityDelta: 0, redPacketDelta: 0 }, tag: 'trick' }
                    ]
                },
                {
                    id: 'v6_job',
                    relativeId: 'aunt_wang',
                    question: '你那个工作不稳定，要不要考个公务员？',
                    tags: ['job', 'pressure'],
                    difficulty: 2,
                    pressureCost: 8,
                    answers: [
                        { id: 'v6a_agree', text: '在准备了，明年考', outcomes: { reputationDelta: 5, sanityDelta: -5, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v6a_proud', text: '我现在年薪30万，不需要', outcomes: { reputationDelta: 10, sanityDelta: -8, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v6a_fight', text: '【战斗】您儿子考上公务员了吗？', outcomes: { reputationDelta: -10, sanityDelta: 10, redPacketDelta: 0 }, tag: 'fight' }
                    ]
                },
                {
                    id: 'v7_child',
                    relativeId: 'uncle',
                    question: '什么时候要孩子啊？你爸妈等着抱孙子呢！',
                    tags: ['child', 'pressure'],
                    difficulty: 3,
                    pressureCost: 15,
                    answers: [
                        { id: 'v7a_vague', text: '顺其自然', outcomes: { reputationDelta: 0, sanityDelta: -3, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v7a_fight', text: '【战斗】您先给我找个对象？', outcomes: { reputationDelta: -5, sanityDelta: 10, redPacketDelta: 0 }, tag: 'fight' },
                        { id: 'v7a_escape', text: '（突然肚子疼）我去下厕所！', outcomes: { reputationDelta: 0, sanityDelta: 5, redPacketDelta: 0 }, tag: 'trick' }
                    ]
                },
                {
                    id: 'v8_redpacket',
                    relativeId: 'cousin',
                    question: '哥，新年快乐！红包呢？',
                    tags: ['redpacket', 'money'],
                    difficulty: 1,
                    pressureCost: 3,
                    answers: [
                        { id: 'v8a_give', text: '给，500块，拿去买糖吃', outcomes: { reputationDelta: 10, sanityDelta: 0, redPacketDelta: -500 }, tag: 'honest' },
                        { id: 'v8a_bargain', text: '叫声好听的再给', outcomes: { reputationDelta: 5, sanityDelta: 0, redPacketDelta: -200 }, tag: 'trick' },
                        { id: 'v8a_refuse', text: '【战斗】你工作了该你给我红包', outcomes: { reputationDelta: -5, sanityDelta: 5, redPacketDelta: 0 }, tag: 'fight' }
                    ]
                },
                {
                    id: 'v9_food',
                    relativeId: 'aunt_wang',
                    question: '在外面吃不好吧？你看你瘦的，多吃点！',
                    tags: ['food', 'concern'],
                    difficulty: 1,
                    pressureCost: 2,
                    answers: [
                        { id: 'v9a_thanks', text: '谢谢姨妈，您做的菜最好吃了', outcomes: { reputationDelta: 10, sanityDelta: 0, redPacketDelta: 20 }, tag: 'honest' },
                        { id: 'v9a_truth', text: '我在减肥呢', outcomes: { reputationDelta: 0, sanityDelta: 0, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v9a_eat', text: '（狂吃）真香！', outcomes: { reputationDelta: 5, sanityDelta: 5, redPacketDelta: 10 }, tag: 'honest' }
                    ]
                },
                {
                    id: 'v10_leave',
                    relativeId: 'system',
                    question: '终于应付完所有亲戚了，你感觉如何？',
                    tags: ['end'],
                    difficulty: 1,
                    pressureCost: 0,
                    answers: [
                        { id: 'v10a_good', text: '虽然累，但很温暖', outcomes: { reputationDelta: 10, sanityDelta: 10, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v10a_tired', text: '明年还是找个借口不回来了...', outcomes: { reputationDelta: -5, sanityDelta: -5, redPacketDelta: 0 }, tag: 'honest' },
                        { id: 'v10a_next', text: '准备迎接下一章！', outcomes: { reputationDelta: 5, sanityDelta: 5, redPacketDelta: 0 }, tag: 'honest' }
                    ]
                }
            ]
        };
        
        const nodes = defaults[chapter] || defaults['village'];
        nodes.forEach(node => this._dialogueMap.set(node.id, node));
        this._isLoaded = true;
        EventBus.emit('dialogues_loaded', chapter);
    }
    
    /**
     * 获取下一个对话
     */
    public getNextDialogue(context: GameContext): IDialogueNode | null {
        if (!this._isLoaded) {
            console.warn('Dialogues not loaded yet');
            return null;
        }
        
        const director = context.difficultyDirector;
        const spawn = director.calculateIntensity(context);
        const difficultyLevel = director.calculateDifficultyLevel(context);
        
        // 根据生成规则选择合适的对话节点
        const candidates = Array.from(this._dialogueMap.values()).filter(node => {
            // 确保tags是数组
            const tags = node.tags || [];
            
            // 检查是否已使用过
            const used = context.history.some(h => h.relativeId === node.relativeId && 
                                                   tags.length > 0 && h.questionTag === tags[0]);
            if (used) return false;
            
            // 检查条件
            if (node.condition) {
                if (!context.checkCondition(node.condition)) {
                    return false;
                }
            }
            
            // 检查免疫标签
            for (const tag of tags) {
                if (context.blessingManager.isImmune(context.activeBuffs, tag)) {
                    return false;
                }
            }
            
            // 难度匹配
            return Math.abs(node.difficulty - difficultyLevel) <= 1;
        });
        
        if (candidates.length === 0) {
            // 没有可用对话，返回默认或结束
            console.log(`[DialogueSystem] 没有可用对话节点`);
            console.log(`[DialogueSystem] 总对话数: ${this._dialogueMap.size}`);
            console.log(`[DialogueSystem] 已使用对话数: ${context.history.length}`);
            console.log(`[DialogueSystem] 当前回合: ${context.currentRound}`);
            
            // 每个章节至少进行10次对话才结束
            const MIN_ROUNDS_PER_CHAPTER = 10;
            
            // 如果已经达到最少回合数，返回结束节点
            if (context.currentRound >= MIN_ROUNDS_PER_CHAPTER) {
                console.log(`[DialogueSystem] 已达到最少回合数 ${MIN_ROUNDS_PER_CHAPTER}，章节结束`);
                return this.getChapterEndNode(context);
            }
            
            // 否则放宽条件，允许重复使用对话，但不递归
            console.log(`[DialogueSystem] 回合数不足 ${MIN_ROUNDS_PER_CHAPTER}，放宽条件选择对话`);
            
            // 从所有对话中随机选择一个（忽略历史记录和难度限制）
            const allNodes = Array.from(this._dialogueMap.values());
            // 排除结束节点
            const validNodes = allNodes.filter(node => node.tags && !node.tags.includes('end'));
            
            if (validNodes.length > 0) {
                const seed = context.currentSeed + context.currentRound;
                const randomIndex = this.seededRandom(seed, validNodes.length);
                this._currentNode = validNodes[randomIndex];
                console.log(`[DialogueSystem] 随机选择对话: ${this._currentNode.id}`);
                return this._currentNode;
            }
            
            // 如果还是没有，返回结束节点
            console.log(`[DialogueSystem] 没有可用对话，直接结束章节`);
            return this.getChapterEndNode(context);
        }
        
        console.log(`[DialogueSystem] 找到 ${candidates.length} 个候选对话`);
        
        // 基于游戏种子随机选择
        const seed = context.currentSeed + context.currentRound;
        const randomIndex = this.seededRandom(seed, candidates.length);
        this._currentNode = candidates[randomIndex];
        
        return this._currentNode;
    }
    
    /**
     * 获取章节结束节点
     */
    private getChapterEndNode(context: GameContext): IDialogueNode {
        const stats = context.playerStats.data;
        let ending = 'normal';
        let message = '本章结束！';
        
        if (stats.reputation >= 80 && stats.sanity >= 60) {
            ending = 'perfect';
            message = '🎉 完美通关！你是亲戚眼中的骄傲！';
        } else if (stats.reputation >= 50) {
            ending = 'good';
            message = '👍 表现不错，亲戚们还算满意。';
        } else if (stats.sanity <= 20) {
            ending = 'breakdown';
            message = '😵 你崩溃了...需要休息一下。';
        } else {
            ending = 'normal';
            message = '😐 勉强应付过去了。';
        }
        
        return {
            id: 'chapter_end',
            relativeId: 'system',
            question: `${message}\n\n最终得分：\n声望：${Math.floor(stats.reputation)}\n理智：${Math.floor(stats.sanity)}\n红包：${stats.redPacket}`,
            tags: ['end'],
            difficulty: 1,
            pressureCost: 0,
            answers: [
                {
                    id: 'end_continue',
                    text: '返回章节选择',
                    outcomes: { 
                        reputationDelta: 0, 
                        sanityDelta: 0, 
                        redPacketDelta: 0,
                        triggerEvent: 'return_to_menu'
                    }
                }
            ]
        };
    }
    
    /**
     * 选择回答
     */
    public selectAnswer(answerId: string, context: GameContext): IAnswerResult {
        if (!this._currentNode) {
            return { success: false };
        }
        
        const answer = this._currentNode.answers.find(a => a.id === answerId);
        if (!answer) {
            return { success: false };
        }
        
        // 应用Buff修正
        const finalOutcomes = this.applyBuffModifiers(answer.outcomes, context);
        
        // 应用属性变化
        context.playerStats.modify({
            reputation: finalOutcomes.reputationDelta,
            sanity: finalOutcomes.sanityDelta,
            redPacket: finalOutcomes.redPacketDelta
        });
        
        // 记录历史
        const answerType = this.calculateAnswerType(finalOutcomes);
        context.history.push({
            relativeId: this._currentNode.relativeId,
            questionTag: this._currentNode.tags[0],
            answerType: answerType,
            timestamp: Date.now()
        });
        
        // 触发事件
        if (finalOutcomes.triggerEvent) {
            EventBus.emit('special_event', finalOutcomes.triggerEvent);
        }
        
        // 添加Buff
        if (finalOutcomes.addBuff) {
            context.addBuff(finalOutcomes.addBuff);
        }
        
        return {
            success: true,
            outcomes: finalOutcomes,
            nextNodeId: finalOutcomes.nextDialogueId,
            answerType: answerType
        };
    }
    
    /**
     * 应用Buff修正
     */
    private applyBuffModifiers(outcomes: IAnswerOption['outcomes'], context: GameContext): IAnswerOption['outcomes'] {
        let modified = { ...outcomes };
        
        // 应用所有激活的Buff
        context.activeBuffs.forEach(buffId => {
            switch(buffId) {
                case 'sweet_talker':
                    if (modified.reputationDelta > 0) {
                        modified.reputationDelta = Math.floor(modified.reputationDelta * 1.2);
                    }
                    break;
                case 'calm_mind':
                    if (modified.sanityDelta < 0) {
                        modified.sanityDelta = Math.floor(modified.sanityDelta * 0.7);
                    }
                    break;
                case 'rich_start':
                    if (modified.redPacketDelta > 0) {
                        modified.redPacketDelta = Math.floor(modified.redPacketDelta * 1.3);
                    }
                    break;
            }
        });
        
        return modified;
    }
    
    /**
     * 计算回答类型
     */
    private calculateAnswerType(outcomes: IAnswerOption['outcomes']): 'perfect' | 'normal' | 'bad' {
        const total = outcomes.reputationDelta + outcomes.sanityDelta * 0.5;
        if (total > 10) return 'perfect';
        if (total < -5) return 'bad';
        return 'normal';
    }
    
    /**
     * 获取当前节点
     */
    public getCurrentNode(): IDialogueNode | null {
        return this._currentNode;
    }
    
    /**
     * 种子随机数
     */
    private seededRandom(seed: number, max: number): number {
        const x = Math.sin(seed) * 10000;
        return Math.floor((x - Math.floor(x)) * max);
    }
}