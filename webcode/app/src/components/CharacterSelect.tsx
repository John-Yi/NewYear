import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Character } from '@/types/game';

interface CharacterSelectProps {
  characters: Character[];
  onSelect: (characterId: string) => void;
  onBack: () => void;
}

export function CharacterSelect({ characters, onSelect, onBack }: CharacterSelectProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 flex items-center justify-center p-4">
      <Card className="max-w-4xl w-full bg-white/95 backdrop-blur-sm border-4 border-yellow-500 rounded-3xl p-8 shadow-2xl">
        {/* 标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-red-700 mb-2">选择你的角色</h1>
          <p className="text-gray-600">不同角色有不同的初始属性</p>
        </div>

        {/* 角色卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {characters.map((char) => (
            <button
              key={char.id}
              onClick={() => onSelect(char.id)}
              className="group relative bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 hover:border-red-500 rounded-xl p-6 transition-all hover:shadow-lg hover:scale-105 text-left"
            >
              <div className="flex items-start gap-4">
                <div className="text-5xl">{char.icon}</div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-red-700 mb-1">{char.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{char.description}</p>
                  
                  {/* 属性条 */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs w-12">魅力</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-pink-500 rounded-full"
                          style={{ width: `${(char.stats.charm / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs w-6">{char.stats.charm}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs w-12">口才</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${(char.stats.eloquence / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs w-6">{char.stats.eloquence}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs w-12">耐心</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full"
                          style={{ width: `${(char.stats.patience / 150) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs w-6">{char.stats.patience}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* 选中标记 */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-2xl">✨</span>
              </div>
            </button>
          ))}
        </div>

        {/* 返回按钮 */}
        <Button
          onClick={onBack}
          variant="outline"
          className="w-full py-4 text-lg border-2 border-red-300 text-red-600 hover:bg-red-50 rounded-xl"
        >
          ← 返回
        </Button>
      </Card>
    </div>
  );
}
