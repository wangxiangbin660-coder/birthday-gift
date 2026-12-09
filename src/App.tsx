
import { useCallback, useEffect, useRef, useState } from 'react';
import Envelope from './components/Envelope';
import ScratchPaper from './components/ScratchPaper';
import FinalChapter from './components/FinalChapter';
import AudioToggle from './components/AudioToggle';
import Particles from './components/Particles';
import CardEditor from './components/CardEditor';
import type { CardData } from './types/card';

type Stage = 'envelope' | 'scratch' | 'final';

export default function App() {
  const [stage, setStage] = useState<Stage>('envelope');
  const [particlesActive, setParticlesActive] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const [cardData, setCardData] = useState<CardData>({
    recipientName: '亲爱的朋友',
    greetingTitle: '生日快乐',
    greetingMessage: '愿你岁岁平安，天天开心',
    senderName: '你的朋友',
    date: '2026.12.09',
    sealLetter: 'M',
    photoUrls: [],
  });

  const particlesTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (particlesTimeoutRef.current !== null) {
        window.clearTimeout(particlesTimeoutRef.current);
      }
    };
  }, []);

  const handleEnvelopeDisappearing = () => {
    setParticlesActive(true);
  };

  const handleEnvelopeOpen = () => {
    setStage('scratch');

    if (particlesTimeoutRef.current !== null) {
      window.clearTimeout(particlesTimeoutRef.current);
    }

    particlesTimeoutRef.current = window.setTimeout(() => {
      setParticlesActive(false);
    }, 5000);
  };

  const handleScratchComplete = useCallback(() => {
    setStage('final');
  }, []);

  return (
    <main
      className="relative w-full h-screen min-h-[100dvh] overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 35%, #0d2040 0%, #050d1a 55%, #020810 100%)',
      }}
    >
      {/* 星夜蓝晕 */}
      <div
        className="absolute inset-0 pointer-events-none ambient-pulse"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 38%, rgba(91,168,224,0.12) 0%, rgba(58,120,180,0.06) 50%, transparent 100%)',
        }}
      />

      {/* 精细噪点纹理 */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06]"
        aria-hidden="true"
      >
        <filter id="noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>

      {/* 边缘暗角 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 90% 85% at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      {/* 音乐控制 */}
      {!previewMode && <AudioToggle />}

      {/* 粒子层 */}
      <Particles active={particlesActive || stage === 'final'} />

      {/* 贺卡编辑器：预览模式下隐藏 */}
      {!previewMode && (
        <div
          className="fixed top-4 right-4 z-[100] overflow-y-auto"
          style={{
            maxHeight: 'calc(100vh - 32px)',
          }}
        >
          <CardEditor
            data={cardData}
            onChange={setCardData}
          />
        </div>
      )}

      {/* 预览 / 返回编辑按钮 */}
      <button
        type="button"
        onClick={() => setPreviewMode((current) => !current)}
        style={{
          position: 'fixed',
          top: '16px',
          left: '16px',
          zIndex: 200,
          padding: '10px 18px',
          border: '1px solid rgba(212,175,55,0.65)',
          borderRadius: '6px',
          background: 'rgba(10,24,42,0.82)',
          color: '#e8cc91',
          fontSize: '13px',
          letterSpacing: '1px',
          cursor: 'pointer',
          backdropFilter: 'blur(8px)',
        }}
      >
        {previewMode ? '返回编辑' : '预览成品'}
      </button>

      {/* 第一幕：火漆信封 */}
      {stage === 'envelope' && (
        <Envelope
          onOpen={handleEnvelopeOpen}
          onDisappearing={handleEnvelopeDisappearing}
          sealLetter={cardData.sealLetter}
        />
      )}

      {/* 第二幕：刮刮乐 */}
      {stage === 'scratch' && (
        <ScratchPaper
          onComplete={handleScratchComplete}
          data={cardData}
        />
      )}

      {/* 第三幕：最终祝福 */}
      {stage === 'final' && (
        <FinalChapter data={cardData} />
      )}
    </main>
  );
}
