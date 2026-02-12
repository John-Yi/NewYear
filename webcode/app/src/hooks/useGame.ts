import { useState, useCallback, useEffect } from 'react';
import type { GameState, AnswerOption } from '@/types/game';
import { characters, getRandomQuestion, getRandomRelative, getRandomBuffs, getAchievement } from '@/data/gameData';

const MAX_ROUNDS = 15;

const initialState: GameState = {
  phase: 'menu',
  character: null,
  stats: {
    charm: 0,
    eloquence: 0,
    patience: 0,
    maxPatience: 0,
    redPackets: 0,
  },
  currentRound: 0,
  maxRounds: MAX_ROUNDS,
  currentQuestion: null,
  currentRelative: null,
  buffs: [],
  history: [],
  correctCount: 0,
  totalAnswered: 0,
};

export function useGame() {
  const [gameState, setGameState] = useState<GameState>(initialState);

  // 开始游戏 - 选择角色
  const startGame = useCallback((characterId: string) => {
    const character = characters.find(c => c.id === characterId);
    if (!character) return;

    setGameState({
      ...initialState,
      phase: 'playing',
      character,
      stats: { ...character.stats },
      currentRound: 1,
    });
  }, []);

  // 生成新问题
  const generateQuestion = useCallback(() => {
    setGameState(prev => {
      // 根据魅力值计算难度
      const baseDifficulty = Math.max(1, Math.min(5, 3 - Math.floor(prev.stats.charm / 3)));
      const relative = getRandomRelative(baseDifficulty);
      const question = getRandomQuestion(relative.type);
      
      return {
        ...prev,
        currentRelative: relative,
        currentQuestion: question,
      };
    });
  }, []);

  // 回答问题
  const answerQuestion = useCallback((option: AnswerOption) => {
    setGameState(prev => {
      if (!prev.currentQuestion || !prev.currentRelative) return prev;

      const isCorrect = option.score >= 2;
      const newHistory = [...prev.history, {
        round: prev.currentRound,
        relativeName: prev.currentRelative.name,
        question: prev.currentQuestion.question,
        answer: option.text,
        score: option.score,
        patienceChange: isCorrect ? 0 : -2,
      }];

      // 计算buff效果
      let patienceLoss = isCorrect ? 0 : -2;
      let extraRedPacket = 0;

      prev.buffs.forEach(buff => {
        switch (buff.effect.type) {
          case 'patience':
            if (!isCorrect) patienceLoss = -1;
            break;
          case 'redPacket':
            if (isCorrect) extraRedPacket += buff.effect.value;
            break;
          case 'silence':
            // 沉默效果在生成问题时处理
            break;
        }
      });

      // 检查紧急呼叫
      let emergencyHeal = 0;
      const hasEmergency = prev.buffs.some(b => b.effect.type === 'emergency');
      if (hasEmergency) {
        const patiencePercent = (prev.stats.patience / prev.stats.maxPatience) * 100;
        if (patiencePercent < 30) {
          emergencyHeal = Math.floor(prev.stats.maxPatience * 0.2);
        }
      }

      const newStats = {
        ...prev.stats,
        patience: Math.min(
          prev.stats.maxPatience,
          Math.max(0, prev.stats.patience + patienceLoss + emergencyHeal)
        ),
        redPackets: prev.stats.redPackets + option.redPacket + extraRedPacket,
      };

      // 检查游戏结束
      if (newStats.patience <= 0) {
        return {
          ...prev,
          stats: newStats,
          history: newHistory,
          totalAnswered: prev.totalAnswered + 1,
          correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
          phase: 'game-over',
        };
      }

      // 检查是否需要选择buff（每3轮）
      const nextRound = prev.currentRound + 1;
      if (nextRound > MAX_ROUNDS) {
        return {
          ...prev,
          stats: newStats,
          history: newHistory,
          totalAnswered: prev.totalAnswered + 1,
          correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
          phase: 'victory',
        };
      }

      // 检查是否需要选择buff
      if (nextRound % 3 === 1 && nextRound > 1) {
        return {
          ...prev,
          stats: newStats,
          currentRound: nextRound,
          history: newHistory,
          totalAnswered: prev.totalAnswered + 1,
          correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
          phase: 'buff-select',
        };
      }

      return {
        ...prev,
        stats: newStats,
        currentRound: nextRound,
        history: newHistory,
        totalAnswered: prev.totalAnswered + 1,
        correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
      };
    });
  }, []);

  // 选择Buff
  const selectBuff = useCallback((buff: import('@/types/game').Buff) => {
    setGameState(prev => {
      const newBuffs = [...prev.buffs, buff];
      
      // 应用buff效果
      const newStats = { ...prev.stats };
      switch (buff.effect.type) {
        case 'charm':
          newStats.charm += buff.effect.value;
          break;
        case 'eloquence':
          newStats.eloquence += buff.effect.value;
          break;
        case 'patience':
          // 厚脸皮在回答时处理
          break;
      }

      return {
        ...prev,
        buffs: newBuffs,
        stats: newStats,
        phase: 'playing',
      };
    });
  }, []);

  // 跳过buff选择（继续游戏）
  const skipBuff = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      phase: 'playing',
    }));
  }, []);

  // 重置游戏
  const resetGame = useCallback(() => {
    setGameState(initialState);
  }, []);

  // 获取当前成就
  const getCurrentAchievement = useCallback(() => {
    return getAchievement(gameState);
  }, [gameState]);

  // 计算准确率
  const getAccuracy = useCallback(() => {
    if (gameState.totalAnswered === 0) return 0;
    return Math.round((gameState.correctCount / gameState.totalAnswered) * 100);
  }, [gameState]);

  // 当进入playing阶段时生成问题
  useEffect(() => {
    if (gameState.phase === 'playing' && !gameState.currentQuestion) {
      generateQuestion();
    }
  }, [gameState.phase, gameState.currentQuestion, generateQuestion]);

  // 进入下一轮时生成新问题
  useEffect(() => {
    if (gameState.phase === 'playing' && gameState.currentRound > 0) {
      generateQuestion();
    }
  }, [gameState.currentRound, gameState.phase, generateQuestion]);

  return {
    gameState,
    characters,
    startGame,
    answerQuestion,
    selectBuff,
    skipBuff,
    resetGame,
    getCurrentAchievement,
    getAccuracy,
    getRandomBuffs,
  };
}
