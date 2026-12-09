
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { CardData } from '../types/card';

const STARS = [
  { cx: 15, cy: 20, r: 1.2 },
  { cx: 85, cy: 15, r: 0.9 },
  { cx: 10, cy: 75, r: 1.0 },
  { cx: 90, cy: 70, r: 1.1 },
  { cx: 50, cy: 8, r: 0.8 },
  { cx: 30, cy: 88, r: 1.0 },
  { cx: 70, cy: 85, r: 0.9 },
  { cx: 5, cy: 48, r: 0.7 },
  { cx: 95, cy: 42, r: 0.8 },
];

// 照片围绕祝福文字分布
const PHOTO_LAYOUT = [
  { left: '2%', top: '12%', rotate: -9 },
  { left: '82%', top: '12%', rotate: 7 },
  { left: '1%', top: '30%', rotate: 5 },
  { left: '83%', top: '30%', rotate: -8 },
  { left: '2%', top: '49%', rotate: -6 },
  { left: '82%', top: '49%', rotate: 9 },
  { left: '1%', top: '68%', rotate: 8 },
  { left: '83%', top: '68%', rotate: -5 },
  { left: '3%', top: '83%', rotate: -7 },
  { left: '81%', top: '83%', rotate: 6 },
  { left: '17%', top: '5%', rotate: 6 },
  { left: '66%', top: '84%', rotate: -9 },
];

interface FinalChapterProps {
  data: CardData;
}

export default function FinalChapter({ data }: FinalChapterProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const lineTopRef = useRef<HTMLDivElement>(null);
  const lineBotRef = useRef<HTMLDivElement>(null);
  const sigRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(
      containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 2.2, ease: 'power2.inOut' }
    )
      .fromTo(
        starsRef.current,
        { opacity: 0, scale: 0.5 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.5)' },
        '-=1'
      )
      .fromTo(
        lineTopRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 1.4, ease: 'power3.out' },
        '-=0.8'
      )
      .fromTo(
        scriptRef.current,
        { opacity: 0, y: 16, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 2.2, ease: 'power3.out' },
        '-=0.6'
      )
      .fromTo(
        titleRef.current,
        { opacity: 0, scale: 0.88, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 2.5, ease: 'power3.out' },
        '-=1.2'
      )
      .fromTo(
        lineBotRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 1.2, ease: 'power3.out' },
        '-=1'
      )
      .fromTo(
        sigRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 1.8, ease: 'power2.out' },
        '-=0.8'
      );

    // 照片逐张浮现
    const photos = containerRef.current?.querySelectorAll('.memory-photo');

    if (photos && photos.length > 0) {
      gsap.fromTo(
        photos,
        { opacity: 0, scale: 0.65, y: 25 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.1,
          stagger: 0.13,
          delay: 0.8,
          ease: 'back.out(1.5)',
        }
      );
    }

    const floatTween = gsap.to(titleRef.current, {
      y: -8,
      duration: 3.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 3,
    });

    const scriptFloat = gsap.to(scriptRef.current, {
      y: -6,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 3.5,
    });

    return () => {
      tl.kill();
      floatTween.kill();
      scriptFloat.kill();
    };
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className="absolute inset-0 z-10"
        style={{
          overflow: 'hidden',
          width: '77vw',
        }}
      >
        {/* 星空背景 */}
        <div
          ref={starsRef}
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {STARS.map((s, i) => (
              <circle
                key={i}
                cx={`${s.cx}%`}
                cy={`${s.cy}%`}
                r={s.r}
                fill="#5ba8e0"
                opacity="0.5"
              />
            ))}
          </svg>
        </div>

        {/* 照片：散落在文字四周 */}
        {data.photoUrls.map((photo, index) => {
          const position = PHOTO_LAYOUT[index % PHOTO_LAYOUT.length];

          return (
            <button
              key={index}
              type="button"
              className="memory-photo"
              onClick={() => setSelectedPhoto(photo)}
              aria-label={`点击查看第${index + 1}张照片`}
              style={{
                position: 'absolute',
                left: position.left,
                top: position.top,
                width: 'clamp(65px, 8.5vw, 125px)',
                height: 'clamp(76px, 10vw, 145px)',
                padding: '6px 6px 21px',
                border: 'none',
                borderRadius: '3px',
                background: '#fffaf0',
                boxShadow: '0 5px 20px rgba(0,0,0,0.4)',
                transform: `rotate(${position.rotate}deg)`,
                cursor: 'zoom-in',
                zIndex: 3,
                transition: 'transform 0.35s ease, box-shadow 0.35s ease',
                boxSizing: 'border-box',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform =
                  `rotate(0deg) scale(1.12)`;
                e.currentTarget.style.zIndex = '8';
                e.currentTarget.style.boxShadow =
                  '0 10px 28px rgba(0,0,0,0.55)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform =
                  `rotate(${position.rotate}deg)`;
                e.currentTarget.style.zIndex = '3';
                e.currentTarget.style.boxShadow =
                  '0 5px 20px rgba(0,0,0,0.4)';
              }}
            >
              <img
                src={photo}
                alt={`回忆照片${index + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />

              <span
                style={{
                  position: 'absolute',
                  bottom: '5px',
                  left: 0,
                  right: 0,
                  textAlign: 'center',
                  fontFamily: 'serif',
                  fontSize: '8px',
                  letterSpacing: '2px',
                  color: '#a58d6b',
                }}
              >
                MEMORIES
              </span>
            </button>
          );
        })}

        {/* 中央祝福内容 */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none"
          style={{
            zIndex: 2,
            padding: '20px',
          }}
        >
          {/* 上装饰线 */}
          <div
            ref={lineTopRef}
            style={{
              width: '120px',
              height: '1px',
              background:
                'linear-gradient(to right, transparent, #5ba8e0, transparent)',
              marginBottom: '12px',
              flexShrink: 0,
            }}
          />

          {/* 英文标题 */}
          <div
            ref={scriptRef}
            style={{
              fontFamily: '"Great Vibes", cursive',
              fontSize: 'clamp(1.8rem, 5vw, 3rem)',
              color: '#5ba8e0',
              letterSpacing: '0.02em',
              lineHeight: 1.2,
              marginBottom: '20px',
              textShadow: '0 2px 20px rgba(91,168,224,0.4)',
            }}
          >
            Happy Birthday
          </div>

          {/* 中文祝福 */}
          <div
            ref={titleRef}
            style={{
              fontFamily: '"Noto Serif SC", serif',
              color: '#f5e8ce',
              letterSpacing: '0.16em',
              lineHeight: 1.8,
              textShadow: '0 2px 12px rgba(0,0,0,0.4)',
              maxWidth: '75%',
              overflowWrap: 'anywhere',
            }}
          >
            <p
              style={{
                fontSize: 'clamp(0.85rem, 2.5vw, 1.1rem)',
                opacity: 0.7,
                marginBottom: '0.3em',
              }}
            >
              致：{data.recipientName}
            </p>

            <p
              style={{
                fontSize: 'clamp(1.5rem, 5vw, 2.6rem)',
                marginBottom: '0.2em',
              }}
            >
              {data.greetingTitle}
            </p>

            <p
              style={{
                fontSize: 'clamp(0.9rem, 3vw, 1.5rem)',
                opacity: 0.8,
                whiteSpace: 'pre-wrap',
              }}
            >
              {data.greetingMessage}
            </p>
          </div>

          {/* 下装饰线 */}
          <div
            ref={lineBotRef}
            style={{
              width: '80px',
              height: '1px',
              background:
                'linear-gradient(to right, transparent, rgba(91,168,224,0.55), transparent)',
              marginTop: '25px',
            }}
          />

          {/* 署名日期 */}
          <div
            ref={sigRef}
            style={{
              fontFamily: '"Noto Serif SC", serif',
              color: 'rgba(91,168,224,0.75)',
              fontSize: 'clamp(0.7rem, 1.8vw, 0.85rem)',
              letterSpacing: '0.2em',
              marginTop: '18px',
              overflowWrap: 'anywhere',
            }}
          >
            {data.senderName} · {data.date}
          </div>
        </div>
      </div>

      {/* 点击照片后的放大预览 */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0,0,0,0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '25px',
            cursor: 'zoom-out',
            backdropFilter: 'blur(8px)',
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            aria-label="关闭照片"
            style={{
              position: 'absolute',
              top: '22px',
              right: '28px',
              width: '42px',
              height: '42px',
              border: '1px solid rgba(255,255,255,0.5)',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              fontSize: '28px',
              lineHeight: 1,
              cursor: 'pointer',
            }}
          >
            ×
          </button>

          <img
            src={selectedPhoto}
            alt="放大的回忆照片"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '85vw',
              maxHeight: '82vh',
              objectFit: 'contain',
              padding: '12px 12px 35px',
              background: '#fffaf0',
              borderRadius: '3px',
              boxShadow: '0 15px 60px rgba(0,0,0,0.6)',
              cursor: 'default',
            }}
          />

          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              color: 'rgba(255,255,255,0.65)',
              fontSize: '12px',
              letterSpacing: '3px',
            }}
          >
            MEMORY · FOREVER
          </div>
        </div>
      )}
    </>
  );
}
