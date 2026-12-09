
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { CardData } from '../types/card';

interface ScratchPaperProps {
  onComplete: () => void;
  data: CardData;
}

export default function ScratchPaper({ onComplete, data }: ScratchPaperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isRevealedRef = useRef(false);
  const [isRevealedUI, setIsRevealedUI] = useState(false);
  const isDrawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const checkTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    gsap.fromTo(
      containerRef.current,
      { opacity: 0, y: 28, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 2, ease: 'power2.out' }
    );

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const fillCanvas = () => {
      ctx.fillStyle = '#c8d8f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;

      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * 14;
        d[i] = Math.min(255, Math.max(0, d[i] + n));
        d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
        d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
      }

      ctx.putImageData(imgData, 0, 0);

      const edgeGrad = ctx.createLinearGradient(0, 0, 0, 30);
      edgeGrad.addColorStop(0, 'rgba(0,0,0,0.06)');
      edgeGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, canvas.width, 30);
    };

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        fillCanvas();
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const getPos = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const src = 'touches' in e ? e.touches[0] : e;

      return {
        x: src.clientX - rect.left,
        y: src.clientY - rect.top,
      };
    };

    const scheduleCheck = () => {
      if (checkTimeoutRef.current !== null || isRevealedRef.current) return;

      checkTimeoutRef.current = window.setTimeout(() => {
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

        let transparent = 0;
        const total = pixels.length / 4;

        for (let i = 3; i < pixels.length; i += 16) {
          if (pixels[i] < 128) transparent += 4;
        }

        if (transparent / total > 0.75) {
          isRevealedRef.current = true;
          setIsRevealedUI(true);

          gsap.to(canvas, {
            opacity: 0,
            duration: 1.5,
            ease: 'power2.inOut',
            onComplete: () => {
              gsap.to(containerRef.current, {
                opacity: 0,
                duration: 2,
                delay: 1.2,
                ease: 'power2.inOut',
                onComplete,
              });
            },
          });
        }

        checkTimeoutRef.current = null;
      }, 200);
    };

    const scratch = (x: number, y: number) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = 85;

      if (lastPos.current) {
        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      lastPos.current = { x, y };
      scheduleCheck();
    };

    const handleDown = (e: MouseEvent | TouchEvent) => {
      if (isRevealedRef.current) return;

      isDrawing.current = true;
      const pos = getPos(e);
      scratch(pos.x, pos.y);
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing.current || isRevealedRef.current) return;

      e.preventDefault();

      const pos = getPos(e);
      scratch(pos.x, pos.y);
    };

    const handleUp = () => {
      isDrawing.current = false;
      lastPos.current = null;
    };

    canvas.addEventListener('mousedown', handleDown);
    canvas.addEventListener('mousemove', handleMove, { passive: false });
    canvas.addEventListener('mouseup', handleUp);
    canvas.addEventListener('mouseleave', handleUp);
    canvas.addEventListener('touchstart', handleDown, { passive: false });
    canvas.addEventListener('touchmove', handleMove, { passive: false });
    canvas.addEventListener('touchend', handleUp);
    canvas.addEventListener('touchcancel', handleUp);

    return () => {
      window.removeEventListener('resize', resizeCanvas);

      canvas.removeEventListener('mousedown', handleDown);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseup', handleUp);
      canvas.removeEventListener('mouseleave', handleUp);
      canvas.removeEventListener('touchstart', handleDown);
      canvas.removeEventListener('touchmove', handleMove);
      canvas.removeEventListener('touchend', handleUp);
      canvas.removeEventListener('touchcancel', handleUp);

      if (checkTimeoutRef.current !== null) {
        window.clearTimeout(checkTimeoutRef.current);
      }
    };
  }, [onComplete]);

  return (
    <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
      <div
        ref={containerRef}
        className="relative w-[340px] h-[240px] sm:w-[500px] sm:h-[320px] pointer-events-auto overflow-hidden rounded-[2px]"
        style={{
          background: '#eef4fc',
          boxShadow:
            '0 25px 60px rgba(0,0,0,0.6), 0 8px 20px rgba(0,0,0,0.4), inset 0 0 80px rgba(140,180,220,0.2)',
        }}
      >
        {/* 动态贺卡内容 */}
        <div
          className="absolute inset-0 p-8 sm:p-12 flex flex-col justify-between select-none"
          style={{
            fontFamily: '"Noto Serif SC", serif',
            color: '#1a2e4a',
          }}
        >
          <div
            style={{
              fontSize: 'clamp(0.85rem, 2vw, 1rem)',
              letterSpacing: '0.12em',
              opacity: 0.7,
            }}
          >
            {data.recipientName}：
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <div
              style={{
                fontFamily: '"Great Vibes", cursive',
                fontSize: 'clamp(1.5rem, 4vw, 2.2rem)',
                color: '#5ba8e0',
                lineHeight: 1.2,
                letterSpacing: '0.03em',
              }}
            >
              Happy Birthday
            </div>

            <div
              style={{
                fontSize: 'clamp(1.4rem, 4.5vw, 2rem)',
                letterSpacing: '0.18em',
                lineHeight: 1.8,
                textAlign: 'center',
                overflowWrap: 'anywhere',
              }}
            >
              <p>{data.greetingTitle}</p>
              <p style={{ whiteSpace: 'pre-wrap' }}>
                {data.greetingMessage}
              </p>
            </div>
          </div>

          <div
            style={{
              textAlign: 'right',
              fontSize: 'clamp(0.8rem, 1.8vw, 0.95rem)',
              letterSpacing: '0.1em',
            }}
          >
            <p>—— {data.senderName}</p>
            <p
              style={{
                opacity: 0.55,
                marginTop: '0.2em',
                fontSize: '0.9em',
              }}
            >
              {data.date}
            </p>
          </div>
        </div>

        {/* 刮涂遮罩画布 */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
        />

        {/* 纸面纹理 */}
        <div
          className="absolute inset-0 pointer-events-none mix-blend-multiply"
          style={{
            opacity: 0.18,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* 操作提示 */}
        {!isRevealedUI && (
          <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none hint-fade-in">
            <span
              style={{
                fontFamily: '"Noto Serif SC", serif',
                fontSize: '0.72rem',
                letterSpacing: '0.3em',
                color: 'rgba(58, 96, 144, 0.45)',
              }}
            >
              滑动纸面，点亮祝福
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
