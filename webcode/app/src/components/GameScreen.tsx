import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { GameState, AnswerOption } from '@/types/game';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface GameScreenProps {
  gameState: GameState;
  onAnswer: (option: AnswerOption) => void;
}

export function GameScreen({ gameState, onAnswer }: GameScreenProps) {
  const [selectedOption, setSelectedOption] = useState<AnswerOption | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  if (!gameState.currentQuestion || !gameState.currentRelative) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 flex items-center justify-center">
        <div className="text-white text-2xl">加载中...</div>
      </div>
    );
  }

  const handleSelect = (option: AnswerOption) => {
    setSelectedOption(option);
    setShowFeedback(true);
  };

  const handleContinue = () => {
    if (selectedOption) {
      onAnswer(selectedOption);
      setSelectedOption(null);
      setShowFeedback(false);
    }
  };

  const patiencePercent = (gameState.stats.patience / gameState.stats.maxPatience) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 p-4">
      <div className="max-w-2xl mx-auto">
        {/* 顶部状态栏 */}
        <Card className="mb-4 bg-white/95 backdrop-blur-sm border-2 border-yellow-500 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <span className="text-2xl">{gameState.character?.icon}</span>
              <div>
                <div className="font-bold text-red-700">{gameState.character?.name}</div>
                <div className="text-xs text-gray-500">第 {gameState.currentRound}/{gameState.maxRounds} 轮</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl">🧧</div>
                <div className="text-sm font-bold text-red-600">{gameState.stats.redPackets}</div>
              </div>
            </div>
          </div>
          
          {/* 属性条 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs w-10">耐心</span>
              <div className="flex-1">
                <Progress 
                  value={patiencePercent} 
                  className="h-3"
                />
              </div>
              <span className="text-xs w-12 text-right">{gameState.stats.patience}/{gameState.stats.maxPatience}</span>
            </div>
            <div className="flex gap-4 text-xs">
              <span className="text-pink-600">魅力: {gameState.stats.charm}</span>
              <span className="text-blue-600">口才: {gameState.stats.eloquence}</span>
            </div>
          </div>

          {/* Buff显示 */}
          {gameState.buffs.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                {gameState.buffs.map((buff, idx) => (
                  <span 
                    key={idx} 
                    className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs"
                    title={buff.description}
                  >
                    {buff.icon} {buff.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* 亲戚对话 */}
        <Card className="mb-4 bg-white/95 backdrop-blur-sm border-2 border-red-300 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="text-5xl">{gameState.currentRelative.avatar}</div>
            <div>
              <div className="font-bold text-lg text-red-700">{gameState.currentRelative.name}</div>
              <div className="text-sm text-gray-500">{gameState.currentRelative.title}</div>
              <div className="flex gap-1 mt-1">
                {Array.from({ length: gameState.currentRelative.difficulty }).map((_, i) => (
                  <span key={i} className="text-yellow-500">★</span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="bg-red-50 rounded-xl p-4">
            <p className="text-lg text-gray-800">{gameState.currentQuestion.question}</p>
          </div>
        </Card>

        {/* 选项 */}
        <div className="space-y-3">
          {gameState.currentQuestion.options.map((option, idx) => (
            <button
              key={option.id}
              onClick={() => handleSelect(option)}
              disabled={showFeedback}
              className="w-full text-left bg-white/95 hover:bg-yellow-50 border-2 border-red-200 hover:border-red-400 disabled:opacity-50 rounded-xl p-4 transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1 text-gray-800">{option.text}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 反馈弹窗 */}
      <Dialog open={showFeedback} onOpenChange={() => {}}>
        <DialogContent className="max-w-md bg-white rounded-2xl border-4 border-yellow-500">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl text-red-700">
              {selectedOption && selectedOption.score >= 2 ? '🎉 应对成功！' : '💦 应对一般'}
            </DialogTitle>
          </DialogHeader>
          
          {selectedOption && (
            <div className="space-y-4">
              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-gray-800">{selectedOption.feedback}</p>
              </div>
              
              <div className="flex justify-center gap-6">
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {selectedOption.score >= 2 ? '👍' : '👎'}
                  </div>
                  <div className="text-sm text-gray-600">
                    得分: {selectedOption.score}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl mb-1">🧧</div>
                  <div className="text-sm text-gray-600">
                    +{selectedOption.redPacket} 红包
                  </div>
                </div>
              </div>

              <Button
                onClick={handleContinue}
                className="w-full py-4 text-lg font-bold bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl"
              >
                继续 →
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
