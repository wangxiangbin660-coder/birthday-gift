
import { useState, useRef, useEffect, type MouseEvent } from 'react';
import gsap from 'gsap';

interface EnvelopeProps {
  onOpen: () => void;
  onDisappearing: () => void;
  sealLetter: string;
}

// SVG 内联噪点纹理（无需外部加载）
const PAPER_TEXTURE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")`;

export default function Envelope({
  onOpen,
  onDisappearing,
  sealLetter
}: EnvelopeProps) {
  const [isOpened, setIsOpened] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const topFlapRef = useRef<HTMLDivElement>(null);
  const sealWrapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const floatRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    // 闲置漂浮动效
    floatRef.current = gsap.to(cardRef.current, {
      y: -8,
      duration: 2.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });

    return () => {
      floatRef.current?.kill();
      timelineRef.current?.kill();
      gsap.killTweensOf([
        cardRef.current,
        glareRef.current,
        containerRef.current,
        sealRef.current,
        sealWrapRef.current,
        topFlapRef.current
      ]);
    };
  }, []);

  // 鼠标移动 → 3D 倾斜 + 高光追踪
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isOpened || !cardRef.current) return;

    const { clientX, clientY } = e;
    const xPos = (clientX / window.innerWidth - 0.5) * 2;
    const yPos = (clientY / window.innerHeight - 0.5) * 2;

    gsap.to(cardRef.current, {
      rotateY: xPos * 12,
      rotateX: -yPos * 12,
      ease: 'power2.out',
      duration: 0.5
    });

    if (glareRef.current) {
      const rect = cardRef.current.getBoundingClientRect();

      gsap.to(glareRef.current, {
        background: `radial-gradient(circle at ${clientX - rect.left}px ${clientY - rect.top}px, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 65%)`,
        ease: 'power2.out',
        duration: 0.5
      });
    }
  };

  const handleMouseLeave = () => {
    if (isOpened || !cardRef.current) return;

    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      ease: 'power2.out',
      duration: 1
    });

    if (glareRef.current) {
      gsap.to(glareRef.current, {
        background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 100%)',
        ease: 'power2.out',
        duration: 1
      });
    }
  };

  const handleOpen = () => {
    if (isOpened) return;

    setIsOpened(true);

    // 停止漂浮，准备开启动画
    floatRef.current?.kill();

    gsap.to(cardRef.current, {
      y: 0,
      duration: 0.3
    });

    const tl = gsap.timeline({
      onComplete: () => {
        onDisappearing();

        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 1.5,
          ease: 'power2.inOut',
          onComplete: onOpen
        });
      }
    });

    timelineRef.current = tl;

    // 重置倾斜
    tl.to(
      cardRef.current,
      {
        rotateY: 0,
        rotateX: 0,
        duration: 0.5,
        ease: 'power2.out'
      },
      0
    );

    // 蜡封弹起 → 下落消失
    tl.to(
      sealRef.current,
      {
        scale: 1.25,
        duration: 0.2,
        ease: 'back.out(2)'
      },
      0.2
    ).to(
      sealRef.current,
      {
        y: 220,
        opacity: 0,
        rotation: 30,
        duration: 0.65,
        ease: 'power2.in'
      },
      '+=0.08'
    );

    // 上翻盖展开
    tl.to(
      topFlapRef.current,
      {
        rotateX: 180,
        duration: 1.5,
        ease: 'power3.inOut'
      },
      '-=0.2'
    );
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center perspective z-30"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={cardRef}
        className="relative w-[340px] h-[240px] sm:w-[500px] sm:h-[320px] preserve-3d"
        style={{
          filter:
            'drop-shadow(0 30px 60px rgba(0,0,0,0.7)) drop-shadow(0 8px 20px rgba(0,0,0,0.5))'
        }}
      >
        {/* 信封内衬 — 月光蓝白 */}
        <div
          className="absolute inset-0 rounded-sm overflow-hidden"
          style={{ background: '#ccdaee' }}
        >
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage: PAPER_TEXTURE_SVG,
              backgroundRepeat: 'repeat'
            }}
          />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 60%)'
            }}
          />
        </div>

        {/* 左侧折叠 */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            filter: 'drop-shadow(2px 0 4px rgba(0,0,0,0.14))'
          }}
        >
          <div
            className="absolute inset-0 origin-left"
            style={{
              clipPath: 'polygon(0 0, 52% 50%, 0 100%)',
              background: '#8fa8c8'
            }}
          >
            <div
              className="absolute inset-0 opacity-50"
              style={{ backgroundImage: PAPER_TEXTURE_SVG }}
            />
            <div
              className="absolute inset-0 mix-blend-overlay"
              style={{
                background:
                  'linear-gradient(to right, rgba(255,255,255,0.15), transparent)'
              }}
            />
          </div>
        </div>

        {/* 右侧折叠 */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            filter: 'drop-shadow(-2px 0 4px rgba(0,0,0,0.14))'
          }}
        >
          <div
            className="absolute inset-0 origin-right"
            style={{
              clipPath: 'polygon(100% 0, 48% 50%, 100% 100%)',
              background: '#7a98bc'
            }}
          >
            <div
              className="absolute inset-0 opacity-50"
              style={{ backgroundImage: PAPER_TEXTURE_SVG }}
            />
            <div
              className="absolute inset-0 mix-blend-overlay"
              style={{
                background:
                  'linear-gradient(to left, rgba(255,255,255,0.15), transparent)'
              }}
            />
          </div>
        </div>

        {/* 底部折叠 */}
        <div
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            filter: 'drop-shadow(0 -2px 6px rgba(0,0,0,0.2))'
          }}
        >
          <div
            className="absolute inset-0 origin-bottom"
            style={{
              clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
              background: '#8aa4c0'
            }}
          >
            <div
              className="absolute inset-0 opacity-50"
              style={{ backgroundImage: PAPER_TEXTURE_SVG }}
            />
            <div
              className="absolute inset-0 mix-blend-overlay"
              style={{
                background:
                  'linear-gradient(to top, rgba(255,255,255,0.12), transparent)'
              }}
            />
          </div>
        </div>

        {/* 顶部翻盖（动画） */}
        <div
          className="absolute inset-0 pointer-events-none z-30"
          style={{
            filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.28))'
          }}
        >
          <div
            ref={topFlapRef}
            className="absolute top-0 left-0 right-0 h-[65%] origin-top preserve-3d"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              background: '#9ab4d0'
            }}
          >
            <div
              className="absolute inset-0 opacity-50"
              style={{ backgroundImage: PAPER_TEXTURE_SVG }}
            />
            <div
              className="absolute inset-0 mix-blend-overlay"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(255,255,255,0.28), transparent 70%)'
              }}
            />
          </div>
        </div>

        {/* 高光反射层 */}
        <div
          ref={glareRef}
          className="absolute inset-0 pointer-events-none rounded-sm z-40 mix-blend-overlay"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 100%)'
          }}
        />

        {/* 蜡封 */}
        <div
          ref={sealWrapRef}
          className="absolute left-1/2 z-50 pointer-events-none"
          style={{
            top: '62%',
            transform: 'translate(-50%, -50%) translateZ(20px)'
          }}
        >
          <button
            ref={sealRef}
            type="button"
            onClick={handleOpen}
            className={`relative w-14 h-14 sm:w-16 sm:h-16 cursor-pointer pointer-events-auto transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 rounded-full ${
              !isOpened ? 'seal-idle' : ''
            }`}
            aria-label="打开信封"
          >
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full"
              style={{
                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'
              }}
            >
              <defs>
                <radialGradient
                  id="bronzeGrad"
                  cx="35%"
                  cy="35%"
                  r="65%"
                >
                  <stop offset="0%" stopColor="#f2d59f" />
                  <stop offset="30%" stopColor="#cfa06b" />
                  <stop offset="70%" stopColor="#9c6b3a" />
                  <stop offset="100%" stopColor="#5c3a1c" />
                </radialGradient>

                <filter id="embossF">
                  <feDropShadow
                    dx="0"
                    dy="1"
                    stdDeviation="0.5"
                    floodColor="#ffffff"
                    floodOpacity="0.45"
                  />
                  <feDropShadow
                    dx="0"
                    dy="-1"
                    stdDeviation="0.5"
                    floodColor="#000000"
                    floodOpacity="0.3"
                  />
                </filter>
              </defs>

              {/* 波浪形蜡封轮廓 */}
              <path
                d="M 50,5 C 60,5 65,2 72,6 C 80,10 82,18 88,24 C 94,30 98,40 95,50 C 98,60 94,70 88,76 C 82,82 80,90 72,94 C 65,98 60,95 50,95 C 40,95 35,98 28,94 C 20,90 18,82 12,76 C 6,70 2,60 5,50 C 2,40 6,30 12,24 C 18,18 20,10 28,6 C 35,2 40,5 50,5 Z"
                fill="url(#bronzeGrad)"
              />

              {/* 内环 */}
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="none"
                stroke="#7a4b24"
                strokeWidth="1"
                opacity="0.55"
                filter="url(#embossF)"
              />
              <circle
                cx="50"
                cy="50"
                r="34"
                fill="none"
                stroke="#cfa06b"
                strokeWidth="0.5"
                opacity="0.7"
              />

              {/* 藤蔓纹样 */}
              <g
                filter="url(#embossF)"
                fill="none"
                stroke="#5c3a1c"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.85"
              >
                <path d="M 28 50 Q 20 35 38 28 T 50 22" />
                <path d="M 72 50 Q 80 65 62 72 T 50 78" />
                <path d="M 32 45 Q 40 35 50 40" strokeWidth="0.8" />
                <path d="M 68 55 Q 60 65 50 60" strokeWidth="0.8" />
                <path
                  d="M 38 28 Q 35 24 40 24 Q 42 27 38 28"
                  fill="#5c3a1c"
                  strokeWidth="0.5"
                />
                <path
                  d="M 62 72 Q 65 76 60 76 Q 58 73 62 72"
                  fill="#5c3a1c"
                  strokeWidth="0.5"
                />
              </g>
            </svg>

            {/* 自定义火漆字母 */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span
                className="font-serif italic text-[#4a2e15] text-xl sm:text-2xl leading-none select-none"
                style={{
                  textShadow:
                    '0px 1px 1px rgba(255,255,255,0.55), 0px -1px 1px rgba(0,0,0,0.4)',
                  fontFamily:
                    '"Playfair Display", "Times New Roman", serif',
                  fontWeight: 500
                }}
              >
                {sealLetter || 'M'}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* 操作提示 */}
      {!isOpened && (
        <div className="absolute bottom-[calc(50%-165px)] sm:bottom-[calc(50%-200px)] left-0 right-0 text-center pointer-events-none hint-fade-in">
          <span className="text-[#5ba8e0]/40 text-xs tracking-[0.35em] font-serif">
            轻触印章，开启信封
          </span>
        </div>
      )}
    </div>
  );
}
