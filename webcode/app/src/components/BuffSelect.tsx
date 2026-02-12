import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Buff } from '@/types/game';
import { getRandomBuffs } from '@/data/gameData';

interface BuffSelectProps {
  currentBuffs: Buff[];
  onSelect: (buff: Buff) => void;
  onSkip: () => void;
}

const rarityColors = {
  common: 'border-gray-300 bg-gray-50',
  rare: 'border-blue-300 bg-blue-50',
  epic: 'border-purple-300 bg-purple-50',
  legendary: 'border-yellow-400 bg-yellow-50',
};

const rarityNames = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说',
};

export function BuffSelect({ currentBuffs, onSelect, onSkip }: BuffSelectProps) {
  const [buffOptions, setBuffOptions] = useState<Buff[]>([]);

  useEffect(() => {
    setBuffOptions(getRandomBuffs(3));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 flex items-center justify-center p-4">
      <Card className="max-w-4xl w-full bg-white/95 backdrop-blur-sm border-4 border-yellow-500 rounded-3xl p-8 shadow-2xl">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">✨</div>
          <h1 className="text-3xl font-bold text-red-700 mb-2">获得新技能！</h1>
          <p className="text-gray-600">每通过3轮，你可以选择一个Buff来强化自己</p>
        </div>

        {/* 当前Buff */}
        {currentBuffs.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-500 mb-2">当前Buff:</h3>
            <div className="flex flex-wrap gap-2">
              {currentBuffs.map((buff, idx) => (
                <span 
                  key={idx} 
                  className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  {buff.icon} {buff.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Buff选项 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {buffOptions.map((buff) => (
            <button
              key={buff.id}
              onClick={() => onSelect(buff)}
              className={`group relative border-2 ${rarityColors[buff.rarity]} hover:shadow-xl rounded-xl p-6 transition-all hover:scale-105 text-left`}
            >
              {/* 稀有度标签 */}
              <div className="absolute top-2 right-2">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  buff.rarity === 'legendary' ? 'bg-yellow-400 text-yellow-900' :
                  buff.rarity === 'epic' ? 'bg-purple-400 text-purple-900' :
                  buff.rarity === 'rare' ? 'bg-blue-400 text-blue-900' :
                  'bg-gray-300 text-gray-700'
                }`}>
                  {rarityNames[buff.rarity]}
                </span>
              </div>

              <div className="text-center">
                <div className="text-5xl mb-3">{buff.icon}</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">{buff.name}</h3>
                <p className="text-sm text-gray-600">{buff.description}</p>
              </div>

              {/* 选中效果 */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold shadow-lg">
                  选择
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* 跳过按钮 */}
        <Button
          onClick={onSkip}
          variant="outline"
          className="w-full py-4 text-lg border-2 border-gray-300 text-gray-600 hover:bg-gray-50 rounded-xl"
        >
          跳过（不选Buff）
        </Button>

        {/* Buff说明 */}
        <div className="mt-6 text-center text-xs text-gray-400">
          💡 提示: Buff效果会叠加，合理搭配可以更轻松通关！
        </div>
      </Card>
    </div>
  );
}
