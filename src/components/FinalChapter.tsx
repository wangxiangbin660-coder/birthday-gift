import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// 装饰星点数据（固定，避免随机重排）
const STARS = [
  { cx: 15, cy: 20, r: 1.2 }, { cx: 85, cy: 15, r: 0.9 },
  { cx: 10, cy: 75, r: 1.0 }, { cx: 90, cy: 70, r: 1.1 },
  { cx: 50, cy: 8,  r: 0.8 }, { cx: 30, cy: 88, r: 1.0 },
  { cx: 70, cy: 85, r: 0.9 }, { cx: 5,  cy: 48, r: 0.7 },
  { cx: 95, cy: 42, r: 0.8 },
];

export default function FinalChapter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef    = useRef<HTMLDivElement>(null);   // 草书 "Happy Birthday"
  const titleRef     = useRef<HTMLDivElement>(null);   // 主祝福语
  const lineTopRef   = useRef<HTMLDivElement>(null);
  const lineBotRef   = useRef<HTMLDivElement>(null);
  const sigRef       = useRef<HTMLDivElement>(null);   // 署名
  const starsRef     = useRef<HTMLDivElement>(null);   // 角落星点

  useEffect(() => {
    const tl = gsap.timeline();

    // 背景淡入
    tl.fromTo(containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 2.2, ease: 'power2.inOut' }
    )
    // 角落星点
    .fromTo(starsRef.current,
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.5)' },
      '-=1'
    )
    // 上装饰线从中心展开
    .fromTo(lineTopRef.current,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 1.4, ease: 'power3.out' },
      '-=0.8'
    )
    // 草书标题
    .fromTo(scriptRef.current,
      { opacity: 0, y: 16, filter: 'blur(8px)' },
      { opacity: 1, y: 0,  filter: 'blur(0px)', duration: 2.2, ease: 'power3.out' },
      '-=0.6'
    )
    // 中文主祝福
    .fromTo(titleRef.current,
      { opacity: 0, scale: 0.88, y: 20 },
      { opacity: 1, scale: 1,    y: 0,  duration: 2.5, ease: 'power3.out' },
      '-=1.2'
    )
    // 下装饰线
    .fromTo(lineBotRef.current,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 1.2, ease: 'power3.out' },
      '-=1.5'
    )
    // 署名
    .fromTo(sigRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0,  duration: 1.8, ease: 'power2.out' },
      '-=0.8'
    );

    // 主祝福语轻浮动
    const floatTween = gsap.to(titleRef.current, {
      y: -10, duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 3
    });

    // 草书缓慢飘移
    const scriptFloat = gsap.to(scriptRef.current, {
      y: -6, duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 3.5
    });

    return () => {
      tl.kill();
      floatTween.kill();
      scriptFloat.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex flex-col items-center justify-center z-10 px-8"
    >
      {/* 角落星点装饰 */}
      <div ref={starsRef} className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {STARS.map((s, i) => (
            <circle key={i} cx={`${s.cx}%`} cy={`${s.cy}%`} r={s.r} fill="#5ba8e0" opacity="0.5" />
          ))}
        </svg>
      </div>

      {/* 上装饰线 */}
      <div
        ref={lineTopRef}
        className="origin-center mb-6"
        style={{
          width: '120px',
          height: '1px',
          background: 'linear-gradient(to right, transparent, #5ba8e0, transparent)',
        }}
      />

      {/* 草书英文装饰 */}
      <div
        ref={scriptRef}
        style={{
          fontFamily: '"Great Vibes", cursive',
          fontSize: 'clamp(2rem, 6vw, 3.2rem)',
          color: '#5ba8e0',
          letterSpacing: '0.02em',
          lineHeight: 1.2,
          marginBottom: '0.6rem',
          textShadow: '0 2px 20px rgba(91,168,224,0.4)',
        }}
        aria-hidden="true"
      >
        Happy Birthday
      </div>

      {/* 中文主祝福语 */}
      <div
        ref={titleRef}
        className="text-center"
        style={{
          fontFamily: '"Noto Serif SC", serif',
          color: '#f5e8ce',
          letterSpacing: '0.3em',
          lineHeight: 1.9,
          textShadow: '0 2px 12px rgba(0,0,0,0.4)',
        }}
      >
        <p style={{ fontSize: 'clamp(1.6rem, 5.5vw, 2.8rem)', marginBottom: '0.1em' }}>生日快乐</p>
        <p style={{ fontSize: 'clamp(1.1rem, 3.5vw, 1.8rem)', opacity: 0.75 }}>愿你岁岁平安，天天开心</p>
      </div>

      {/* 下装饰线 */}
      <div
        ref={lineBotRef}
        className="origin-center mt-6"
        style={{
          width: '80px',
          height: '1px',
          background: 'linear-gradient(to right, transparent, rgba(91,168,224,0.55), transparent)',
        }}
      />

      {/* 署名 */}
      <div
        ref={sigRef}
        className="absolute bottom-10 text-center"
        style={{
          fontFamily: '"Noto Serif SC", serif',
          color: 'rgba(91,168,224,0.55)',
          fontSize: 'clamp(0.7rem, 1.8vw, 0.85rem)',
          letterSpacing: '0.32em',
        }}
      >
        某某 · XXXX.XX.XX
      </div>
    </div>
  );
}
