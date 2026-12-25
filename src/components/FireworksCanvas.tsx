import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface FireworksHandle {
  burst: (opts: { kind: 'hit' | 'rip' | 'reveal' | 'cannon'; x?: number; y?: number }) => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  colorIdx: number;
  kind: 'spark' | 'confetti' | 'ring';
  rot: number;
  vrot: number;
}

const PALETTE = [
  '#facc15', // 24K Gold
  '#ef4444', // Holly Crimson
  '#10b981', // Pine Emerald
  '#fef3c7', // Champagne Cream
  '#38bdf8', // Frost Sky
  '#f97316', // Fireplace Amber
];

function createSparkSprite(hex: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const g = ctx.createRadialGradient(24, 24, 1, 24, 24, 22);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, hex);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 48, 48);
  return c;
}

export const FireworksCanvas = forwardRef<FireworksHandle>(function FireworksCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Spark[]>([]);
  const flashRef = useRef(0);

  useImperativeHandle(ref, () => ({
    burst({ kind, x, y }) {
      if (typeof window === 'undefined') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const cx = x ?? window.innerWidth * 0.5;
      const cy = y ?? window.innerHeight * 0.48;
      const list = particlesRef.current;

      if (kind === 'hit') {
        for (let i = 0; i < 20; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 130 + Math.random() * 260;
          list.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.35,
            size: 10 + Math.random() * 14,
            colorIdx: Math.floor(Math.random() * PALETTE.length),
            kind: i % 4 === 0 ? 'confetti' : 'spark',
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 14,
          });
        }
        list.push({
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 0.36,
          size: 18,
          colorIdx: 0,
          kind: 'ring',
          rot: 0,
          vrot: 0,
        });
        return;
      }

      if (kind === 'rip') {
        flashRef.current = Math.max(flashRef.current, 0.55);
        for (let i = 0; i < 58; i++) {
          const angle = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
          const speed = 220 + Math.random() * 440;
          list.push({
            x: cx + (Math.random() - 0.5) * 80,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 90,
            life: 0,
            maxLife: 0.8 + Math.random() * 0.7,
            size: 12 + Math.random() * 18,
            colorIdx: i % 2 === 0 ? 0 : Math.floor(Math.random() * PALETTE.length),
            kind: i % 3 === 0 ? 'confetti' : 'spark',
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 12,
          });
        }
        list.push({
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 0.58,
          size: 30,
          colorIdx: 0,
          kind: 'ring',
          rot: 0,
          vrot: 0,
        });
        return;
      }

      // 'reveal' or 'cannon'
      flashRef.current = Math.max(flashRef.current, kind === 'reveal' ? 0.85 : 0.35);
      const total = kind === 'reveal' ? 115 : 85;
      for (let i = 0; i < total; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 150 + Math.random() * 520;
        list.push({
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 130,
          life: 0,
          maxLife: 1.0 + Math.random() * 1.05,
          size: 10 + Math.random() * 18,
          colorIdx: Math.floor(Math.random() * PALETTE.length),
          kind: i % 2 === 0 ? 'confetti' : 'spark',
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
        });
      }
      list.push(
        {
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 0.72,
          size: 40,
          colorIdx: 0,
          kind: 'ring',
          rot: 0,
          vrot: 0,
        },
        {
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 0.92,
          size: 20,
          colorIdx: 1,
          kind: 'ring',
          rot: 0,
          vrot: 0,
        },
      );
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = PALETTE.map(createSparkSprite);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const list = particlesRef.current;
      if (list.length === 0 && flashRef.current <= 0.005) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (flashRef.current > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.45,
          10,
          width * 0.5,
          height * 0.45,
          Math.max(width, height) * 0.55,
        );
        grad.addColorStop(0, `rgba(254, 243, 199, ${flashRef.current * 0.42})`);
        grad.addColorStop(0.45, `rgba(250, 204, 21, ${flashRef.current * 0.16})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
        flashRef.current = Math.max(0, flashRef.current - dt * 1.9);
      }

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          list[i] = list[list.length - 1];
          list.pop();
          continue;
        }
        const progress = p.life / p.maxLife;
        const fade = 1 - progress;

        if (p.kind === 'ring') {
          const radius = p.size + progress * 240;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = PALETTE[p.colorIdx];
          ctx.globalAlpha = fade * 0.72;
          ctx.lineWidth = Math.max(1.5, 5 * fade);
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        const drag = p.kind === 'confetti' ? 0.965 : 0.975;
        p.vx *= Math.pow(drag, dt * 60);
        p.vy = p.vy * Math.pow(drag, dt * 60) + (p.kind === 'confetti' ? 280 : 390) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        if (p.kind === 'spark') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.min(1, fade * 1.2);
          const s = p.size * (0.65 + 0.55 * fade);
          ctx.drawImage(sprites[p.colorIdx], p.x - s / 2, p.y - s / 2, s, s);
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.rot * 1.7));
          ctx.globalAlpha = Math.min(1, fade * 1.3);
          ctx.fillStyle = PALETTE[p.colorIdx];
          const w = p.size * 0.52;
          const h = p.size * 0.28;
          ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.restore();
        }
      }
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="xmas-fireworks-canvas" aria-hidden="true" />;
});
