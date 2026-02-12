import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { GameState } from '@/types/game';
import * as htmlToImage from 'html-to-image';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  gameState: GameState;
  achievement: string;
  accuracy: number;
}

export function ShareModal({ open, onClose, gameState, achievement, accuracy }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [qrcodeUrl, setQrcodeUrl] = useState('');
  const shareCardRef = useRef<HTMLDivElement>(null);

  // 生成二维码
  useEffect(() => {
    if (open) {
      // 生成当前页面的URL作为二维码内容
      const currentUrl = window.location.href;
      // 使用qrcode.js CDN生成二维码
      const qrCodeScript = document.createElement('script');
      qrCodeScript.src = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.1/build/qrcode.min.js';
      qrCodeScript.onload = () => {
        if (typeof (window as any).QRCode !== 'undefined') {
          const canvas = document.createElement('canvas');
          canvas.width = 128;
          canvas.height = 128;
          (window as any).QRCode.toCanvas(canvas, currentUrl, { width: 128, margin: 1 }, (error: any) => {
            if (error) {
              console.error('生成二维码失败:', error);
            } else {
              setQrcodeUrl(canvas.toDataURL('image/png'));
            }
          });
        }
      };
      document.body.appendChild(qrCodeScript);
      return () => {
        document.body.removeChild(qrCodeScript);
      };
    }
  }, [open]);

  const handleCopy = async () => {
    const isVictory = gameState.phase === 'victory';
    const text = `【过年模拟器】\n${isVictory ? '🎉 成功通关！' : '💦 遗憾落败'}\n获得称号：${achievement}\n正确率：${accuracy}%\n获得红包：${gameState.stats.redPackets}个\n完成轮数：${gameState.currentRound}/${gameState.maxRounds}\n获得Buff：${gameState.buffs.length}个\n\n来挑战一下你能撑到第几轮！`;
    
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  // 生成截图并下载
  const handleScreenshot = async () => {
    if (shareCardRef.current) {
      try {
        // 生成截图
        const dataUrl = await htmlToImage.toPng(shareCardRef.current, {
          backgroundColor: '#ffffff',
          pixelRatio: 2
        });
        
        // 创建下载链接
        const link = document.createElement('a');
        link.download = `过年模拟器-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error('生成截图失败:', error);
      }
    }
  };

  const isVictory = gameState.phase === 'victory';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-white rounded-2xl border-4 border-yellow-500 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl text-red-700">分享战绩</DialogTitle>
        </DialogHeader>

        {/* 分享卡片 */}
        <div 
          ref={shareCardRef}
          className="bg-gradient-to-b from-red-600 to-red-800 rounded-xl p-6 text-white select-all relative"
          id="share-card"
        >
          {/* 标题 */}
          <div className="text-center mb-4">
            <div className="text-4xl mb-2">🧧</div>
            <h2 className="text-2xl font-bold">过年模拟器</h2>
            <p className="text-red-200 text-sm">Spring Festival Simulator</p>
          </div>

          {/* 结果 */}
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-4 text-center">
            <div className="text-5xl mb-2">{isVictory ? '🎉' : '💦'}</div>
            <div className="text-xl font-bold">{isVictory ? '成功通关！' : '遗憾落败'}</div>
            <div className="text-2xl font-bold text-yellow-300 mt-2">{achievement}</div>
          </div>

          {/* 数据 */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">🎯</div>
              <div className="text-xs text-red-200">正确率</div>
              <div className="text-lg font-bold">{accuracy}%</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">🧧</div>
              <div className="text-xs text-red-200">红包</div>
              <div className="text-lg font-bold">{gameState.stats.redPackets}</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">🎮</div>
              <div className="text-xs text-red-200">轮数</div>
              <div className="text-lg font-bold">{gameState.currentRound}/{gameState.maxRounds}</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">✨</div>
              <div className="text-xs text-red-200">Buff</div>
              <div className="text-lg font-bold">{gameState.buffs.length}个</div>
            </div>
          </div>

          {/* Buff列表 */}
          {gameState.buffs.length > 0 && (
            <div className="mb-4">
              <div className="text-xs text-red-200 mb-2 text-center">获得技能</div>
              <div className="flex flex-wrap justify-center gap-1">
                {gameState.buffs.slice(0, 4).map((buff, idx) => (
                  <span key={idx} className="text-lg" title={buff.name}>
                    {buff.icon}
                  </span>
                ))}
                {gameState.buffs.length > 4 && (
                  <span className="text-sm text-red-200">+{gameState.buffs.length - 4}</span>
                )}
              </div>
            </div>
          )}

          {/* 底部 */}
          <div className="text-center text-xs text-red-200 relative">
            <p>来挑战过年模拟器</p>
            <p className="mt-1">看看你能撑到第几轮！</p>
            {/* 二维码 */}
            {qrcodeUrl && (
              <div className="absolute bottom-0 right-0 w-24 h-24 bg-white p-2 rounded-lg">
                <img src={qrcodeUrl} alt="扫码玩游戏" className="w-full h-full" />
                <div className="text-[10px] text-center text-gray-800 mt-1">扫码玩游戏</div>
              </div>
            )}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="space-y-3 mt-4">
          <Button
            onClick={handleScreenshot}
            className="w-full py-4 text-lg font-bold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl"
          >
            📸 生成截图
          </Button>
          <Button
            onClick={handleCopy}
            className="w-full py-4 text-lg font-bold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl"
          >
            {copied ? '✅ 已复制' : '📋 复制战绩'}
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full py-4 text-lg border-2 border-red-300 text-red-600 hover:bg-red-50 rounded-xl"
          >
            关闭
          </Button>
        </div>

        {/* 提示 */}
        <div className="mt-4 text-center text-xs text-gray-400">
          生成的截图包含二维码，扫描即可进入游戏<br/>
          复制后可以粘贴到朋友圈分享
        </div>
      </DialogContent>
    </Dialog>
  );
}
