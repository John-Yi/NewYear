// 游戏类型定义

// 游戏状态
export type GamePhase = 'menu' | 'character-select' | 'playing' | 'buff-select' | 'result' | 'game-over' | 'victory';

// 玩家属性
export interface PlayerStats {
  charm: number;      // 魅力值
  eloquence: number;  // 口才
  patience: number;   // 耐心（生命值）
  maxPatience: number;
  redPackets: number; // 红包数
}

// 角色类型
export interface Character {
  id: string;
  name: string;
  description: string;
  icon: string;
  stats: PlayerStats;
}

// 亲戚类型
export type RelativeType = 'care' | 'marriage' | 'compare' | 'preach' | 'boss';

export interface Relative {
  type: RelativeType;
  name: string;
  title: string;
  avatar: string;
  difficulty: number;
}

// 问题
export interface Question {
  id: string;
  relativeType: RelativeType;
  question: string;
  difficulty: number;
  options: AnswerOption[];
}

// 回答选项
export interface AnswerOption {
  id: string;
  text: string;
  score: number;      // 得分（影响耐心变化）
  redPacket: number;  // 红包奖励
  feedback: string;   // 反馈文字
}

// Buff类型
export interface Buff {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  effect: BuffEffect;
}

// Buff效果
export interface BuffEffect {
  type: 'charm' | 'eloquence' | 'patience' | 'skip' | 'redPacket' | 'silence' | 'reduceDifficulty' | 'emergency';
  value: number;
}

// 游戏状态
export interface GameState {
  phase: GamePhase;
  character: Character | null;
  stats: PlayerStats;
  currentRound: number;
  maxRounds: number;
  currentQuestion: Question | null;
  currentRelative: Relative | null;
  buffs: Buff[];
  history: RoundHistory[];
  correctCount: number;
  totalAnswered: number;
}

// 回合历史
export interface RoundHistory {
  round: number;
  relativeName: string;
  question: string;
  answer: string;
  score: number;
  patienceChange: number;
}

// 成就/称号
export interface Achievement {
  id: string;
  title: string;
  description: string;
  condition: (gameState: GameState) => boolean;
}

// 分享数据
export interface ShareData {
  title: string;
  achievement: string;
  rounds: number;
  accuracy: number;
  buffs: string[];
}
