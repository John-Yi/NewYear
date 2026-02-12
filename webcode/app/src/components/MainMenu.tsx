import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface MainMenuProps {
  onStart: () => void;
}

export function MainMenu({ onStart }: MainMenuProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full bg-white/95 backdrop-blur-sm border-4 border-yellow-500 rounded-3xl p-8 shadow-2xl">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🧧</div>
          <h1 className="text-4xl font-bold text-red-700 mb-2">过年模拟器</h1>
          <p className="text-red-500 text-lg">Spring Festival Simulator</p>
        </div>

        {/* 游戏介绍 */}
        <div className="bg-red-50 rounded-xl p-4 mb-8">
          <h2 className="font-bold text-red-700 mb-2">🎮 游戏说明</h2>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• 选择角色，应对亲戚的"灵魂拷问"</li>
            <li>• 回答问题维持耐心值，获得红包</li>
            <li>• 每3轮获得一个Roguelike Buff</li>
            <li>• 撑过15轮，成功吃到年夜饭！</li>
          </ul>
        </div>

        {/* 开始按钮 */}
        <Button
          onClick={onStart}
          className="w-full py-6 text-xl font-bold bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl shadow-lg transform transition hover:scale-105"
        >
          🎊 开始游戏
        </Button>

        {/* 底部装饰 */}
        <div className="flex justify-center gap-4 mt-6 text-3xl">
          <span>🏮</span>
          <span>🎆</span>
          <span>🏮</span>
        </div>
      </Card>
    </div>
  );
}
