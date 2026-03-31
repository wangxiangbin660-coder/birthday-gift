import { useCallback, useEffect, useRef, useState } from 'react';
import Envelope from './components/Envelope';
import ScratchPaper from './components/ScratchPaper';
import FinalChapter from './components/FinalChapter';
import AudioToggle from './components/AudioToggle';
import Particles from './components/Particles';

type Stage = 'envelope' | 'scratch' | 'final';

export default function App() {
  const [stage, setStage] = useState<Stage>('envelope');
  const [particlesActive, setParticlesActive] = useState(false);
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

    // 刮奖阶段延迟关闭重粒子效果
    if (particlesTimeoutRef.current !== null) {
      window.clearTimeout(particlesTimeoutRef.current);
    }
    particlesTimeoutRef.current = window.setTimeout(() => {
      setParticlesActive(false);
    }, 5000);
  };

  // useCallback 确保函数引用稳定，避免 ScratchPaper 的 useEffect 因 onComplete 变化重跑
  const handleScratchComplete = useCallback(() => {
    setStage('final');
  }, []);

  return (
    <main className="relative w-full h-screen min-h-[100dvh] overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% 35%, #0d2040 0%, #050d1a 55%, #020810 100%)' }}
    >
      {/* 星夜蓝晕：中心光源，营造月光氛围 */}
      <div
        className="absolute inset-0 pointer-events-none ambient-pulse"
        style={{
          background: 'radial-gradient(ellipse 70% 60% at 50% 38%, rgba(91,168,224,0.12) 0%, rgba(58,120,180,0.06) 50%, transparent 100%)',
        }}
      />

      {/* 精细噪点纹理：用 SVG filter 生成，无需外部资源 */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06]" aria-hidden="true">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>

      {/* 边缘暗角，聚焦中心 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 90% 85% at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      <AudioToggle />

      {/* 粒子层：信封消失触发爆发，最终章持续飘散 */}
      <Particles active={particlesActive || stage === 'final'} />

      {stage === 'envelope' && (
        <Envelope onOpen={handleEnvelopeOpen} onDisappearing={handleEnvelopeDisappearing} />
      )}

      {stage === 'scratch' && (
        <ScratchPaper onComplete={handleScratchComplete} />
      )}

      {stage === 'final' && (
        <FinalChapter />
      )}
    </main>
  );
}
