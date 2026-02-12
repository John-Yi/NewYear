import { useState, useCallback, useEffect } from 'react';
import { useGame } from '@/hooks/useGame';
import { MainMenu } from '@/components/MainMenu';
import { CharacterSelect } from '@/components/CharacterSelect';
import { GameScreen } from '@/components/GameScreen';
import { BuffSelect } from '@/components/BuffSelect';
import { GameOver } from '@/components/GameOver';
import { ShareModal } from '@/components/ShareModal';
import { Toaster } from '@/components/ui/sonner';

type AppPhase = 'menu' | 'character-select' | 'game';

function App() {
  const [appPhase, setAppPhase] = useState<AppPhase>('menu');
  const [showShare, setShowShare] = useState(false);
  
  const { 
    gameState, 
    characters, 
    startGame, 
    answerQuestion, 
    selectBuff, 
    skipBuff, 
    resetGame,
    getCurrentAchievement,
    getAccuracy,
  } = useGame();

  // 监听游戏状态变化
  useEffect(() => {
    if (gameState.phase === 'menu') {
      setAppPhase('menu');
    }
  }, [gameState.phase]);

  // 开始游戏 - 显示角色选择
  const handleStart = useCallback(() => {
    setAppPhase('character-select');
  }, []);

  // 选择角色
  const handleSelectCharacter = useCallback((characterId: string) => {
    startGame(characterId);
    setAppPhase('game');
  }, [startGame]);

  // 返回主菜单
  const handleBackToMenu = useCallback(() => {
    resetGame();
    setAppPhase('menu');
  }, [resetGame]);

  // 重新开始
  const handleRestart = useCallback(() => {
    resetGame();
    setAppPhase('menu');
  }, [resetGame]);

  // 渲染当前阶段
  const renderPhase = () => {
    // 主菜单
    if (appPhase === 'menu') {
      return <MainMenu onStart={handleStart} />;
    }

    // 角色选择
    if (appPhase === 'character-select') {
      return (
        <CharacterSelect
          characters={characters}
          onSelect={handleSelectCharacter}
          onBack={handleBackToMenu}
        />
      );
    }

    // 游戏阶段
    if (appPhase === 'game') {
      // 根据游戏状态显示不同界面
      switch (gameState.phase) {
        case 'playing':
          return (
            <GameScreen
              gameState={gameState}
              onAnswer={answerQuestion}
            />
          );
        
        case 'buff-select':
          return (
            <BuffSelect
              currentBuffs={gameState.buffs}
              onSelect={selectBuff}
              onSkip={skipBuff}
            />
          );
        
        case 'game-over':
        case 'victory':
          return (
            <GameOver
              gameState={gameState}
              achievement={getCurrentAchievement()}
              accuracy={getAccuracy()}
              onRestart={handleRestart}
              onShare={() => setShowShare(true)}
            />
          );
        
        default:
          return <MainMenu onStart={handleStart} />;
      }
    }

    return <MainMenu onStart={handleStart} />;
  };

  return (
    <>
      {renderPhase()}
      <ShareModal
        open={showShare}
        onClose={() => setShowShare(false)}
        gameState={gameState}
        achievement={getCurrentAchievement()}
        accuracy={getAccuracy()}
      />
      <Toaster />
    </>
  );
}

export default App;
