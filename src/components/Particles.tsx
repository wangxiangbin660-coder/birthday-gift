import { useEffect, useRef } from 'react';

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'dust' | 'butterfly' | 'petal';
  angle: number;
  spin: number;
}

// 星夜蓝调色板：天蓝 / 月光银蓝 / 深蓝 / 浅紫蓝
const BUTTERFLY_COLORS = ['#7ec8f0', '#5aa8d8', '#a0c8f0', '#b0d8ff', '#88b8e8'];
const PETAL_COLORS     = ['#c0d8f8', '#d0e8ff', '#a8c8f0', '#b8d4f8', '#e0eeff'];
const DUST_COLOR       = '#88c8f8';

export default function Particles({ active }: { active: boolean }) {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef      = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    const createParticle = (x: number, y: number, type: Particle['type']): Particle => {
      const angle = Math.random() * Math.PI * 2;
      const speed = type === 'dust' ? Math.random() * 1.2 + 0.4 :
                    type === 'petal' ? Math.random() * 1.5 + 0.8 :
                    Math.random() * 2.2 + 1;
      return {
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (type === 'dust' ? 0.8 : 1.8),
        size: type === 'dust'     ? Math.random() * 2   + 1   :
              type === 'petal'    ? Math.random() * 5   + 3   :
              /* butterfly */       Math.random() * 4   + 3,
        color: type === 'dust'    ? DUST_COLOR :
               type === 'petal'   ? pick(PETAL_COLORS) :
               pick(BUTTERFLY_COLORS),
        alpha: 1,
        life: 0,
        maxLife: Math.random() * 110 + 60,
        type,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.18,
      };
    };

    // 激活时爆发粒子
    if (active) {
      for (let i = 0; i < 18; i++) {
        const cx = canvas.width / 2 + (Math.random() - 0.5) * 200;
        const cy = canvas.height / 2 + (Math.random() - 0.5) * 280;
        particlesRef.current.push(createParticle(cx, cy, 'butterfly'));
      }
      for (let i = 0; i < 16; i++) {
        const cx = canvas.width / 2 + (Math.random() - 0.5) * 200;
        const cy = canvas.height / 2 + (Math.random() - 0.5) * 280;
        particlesRef.current.push(createParticle(cx, cy, 'petal'));
      }
      for (let i = 0; i < 26; i++) {
        const cx = canvas.width / 2 + (Math.random() - 0.5) * 200;
        const cy = canvas.height / 2 + (Math.random() - 0.5) * 280;
        particlesRef.current.push(createParticle(cx, cy, 'dust'));
      }
    }

    // 绘制蝴蝶（翅膀拍动）
    const drawButterfly = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const flap = Math.sin(p.life * 0.22) * 0.5 + 0.5;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle   = p.color;
      ctx.beginPath();
      ctx.ellipse(-p.size / 2 * flap, 0, p.size / 2 * flap, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse( p.size / 2 * flap, 0, p.size / 2 * flap, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // 绘制花瓣（椭圆旋转）
    const drawPetal = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha * 0.75;
      ctx.fillStyle   = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.5, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (active && Math.random() < 0.1) {
        const cx = canvas.width  / 2 + (Math.random() - 0.5) * 240;
        const cy = canvas.height / 2 + (Math.random() - 0.5) * 320;
        const r  = Math.random();
        const t: Particle['type'] = r > 0.78 ? 'butterfly' : r > 0.5 ? 'petal' : 'dust';
        particlesRef.current.push(createParticle(cx, cy, t));
      }

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.life++;
        p.x     += p.vx;
        p.y     += p.vy;
        p.angle += p.spin;
        p.alpha  = 1 - p.life / p.maxLife;

        // 蝴蝶和花瓣添加轻微飘荡
        if (p.type !== 'dust') {
          p.vx += (Math.random() - 0.5) * 0.18;
          p.vy += (Math.random() - 0.5) * 0.12;
        }

        if (p.life >= p.maxLife) { particlesRef.current.splice(i, 1); continue; }

        if (p.type === 'dust') {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle   = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'butterfly') {
          drawButterfly(p);
        } else {
          drawPetal(p);
        }
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animRef.current);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-40"
      style={{ mixBlendMode: 'screen' }}
      aria-hidden="true"
    />
  );
}
