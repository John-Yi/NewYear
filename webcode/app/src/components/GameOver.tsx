import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { GameState } from '@/types/game';

interface GameOverProps {
  gameState: GameState;
  achievement: string;
  accuracy: number;
  onRestart: () => void;
  onShare: () => void;
}

export function GameOver({ gameState, achievement, accuracy, onRestart, onShare }: GameOverProps) {
  const isVictory = gameState.phase === 'victory';

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full bg-white/95 backdrop-blur-sm border-4 border-yellow-500 rounded-3xl p-8 shadow-2xl">
        {/* 结果图标 */}
        <div className="text-center mb-6">
          <div className="text-7xl mb-4">{isVictory ? '🎉' : '💔'}</div>
          <h1 className={`text-4xl font-bold mb-2 ${isVictory ? 'text-green-600' : 'text-red-600'}`}>
            {isVictory ? '通关成功！' : '游戏结束'}
          </h1>
          <p className="text-gray-600">
            {isVictory ? '你成功撑到了年夜饭！' : '你的耐心耗尽了...'}
          </p>
        </div>

        {/* 称号 */}
        <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl p-4 mb-6 text-center">
          <div className="text-sm text-gray-600 mb-1">获得称号</div>
          <div className="text-2xl font-bold text-yellow-700">{achievement}</div>
        </div>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🎯</div>
            <div className="text-sm text-gray-600">正确率</div>
            <div className="text-xl font-bold text-red-700">{accuracy}%</div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🧧</div>
            <div className="text-sm text-gray-600">获得红包</div>
            <div className="text-xl font-bold text-red-700">{gameState.stats.redPackets}</div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🎮</div>
            <div className="text-sm text-gray-600">完成轮数</div>
            <div className="text-xl font-bold text-red-700">{gameState.currentRound}/{gameState.maxRounds}</div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">✨</div>
            <div className="text-sm text-gray-600">获得Buff</div>
            <div className="text-xl font-bold text-red-700">{gameState.buffs.length}个</div>
          </div>
        </div>

        {/* Buff列表 */}
        {gameState.buffs.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-500 mb-2">本次获得的Buff:</h3>
            <div className="flex flex-wrap gap-2">
              {gameState.buffs.map((buff, idx) => (
                <span 
                  key={idx} 
                  className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm"
                >
                  {buff.icon} {buff.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 按钮 */}
        <div className="space-y-3">
          <Button
            onClick={onShare}
            className="w-full py-4 text-lg font-bold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl"
          >
            📤 分享朋友圈
          </Button>
          <Button
            onClick={onRestart}
            className="w-full py-4 text-lg font-bold bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl"
          >
            🔄 再玩一次
          </Button>
        </div>

        {/* 失败提示 */}
        {!isVictory && (
          <div className="mt-4 p-3 bg-gray-100 rounded-xl text-center text-sm text-gray-600">
            💡 提示: 尝试选择不同的角色，或者合理搭配Buff来应对亲戚！
          </div>
        )}
      </Card>
    </div>
  );
}
