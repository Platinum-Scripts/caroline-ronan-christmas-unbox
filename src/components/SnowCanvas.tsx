import { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  /** 0..1 blizzard energy boost during snowball smashes & ripping */
  energy?: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  kind: 'snow' | 'ice' | 'gold';
}

function makeGlowSprite(color: string, innerAlpha: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, color.replace('ALPHA', String(innerAlpha)));
  g.addColorStop(0.45, color.replace('ALPHA', String(innerAlpha * 0.45)));
  g.addColorStop(1, color.replace('ALPHA', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}

export function SnowCanvas({ energy = 0 }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const energyRef = useRef(energy);
  energyRef.current = energy;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const snowSprite = makeGlowSprite('rgba(255, 255, 255, ALPHA)', 0.95);
    const iceSprite = makeGlowSprite('rgba(103, 232, 249, ALPHA)', 0.78);
    const goldSprite = makeGlowSprite('rgba(254, 240, 138, ALPHA)', 0.72);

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

    const count = width < 640 ? 64 : 104;
    const motes: Mote[] = [];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      const kind: Mote['kind'] = r < 0.74 ? 'snow' : r < 0.9 ? 'ice' : 'gold';
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.35) * (kind === 'snow' ? 24 : 14),
        vy: kind === 'gold' ? -(10 + Math.random() * 14) : 22 + Math.random() * 44,
        size: kind === 'snow' ? 6 + Math.random() * 13 : 9 + Math.random() * 14,
        alpha: kind === 'snow' ? 0.4 + Math.random() * 0.55 : 0.3 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        kind,
      });
    }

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

      const boost = 1 + energyRef.current * 2.4;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.phase += dt * (1.4 + energyRef.current * 1.6);
        m.x += (m.vx + Math.sin(m.phase) * 16) * dt * boost;
        m.y += m.vy * dt * boost;

        if (m.y > height + 40) {
          m.y = -30;
          m.x = Math.random() * width;
        } else if (m.y < -40) {
          m.y = height + 30;
          m.x = Math.random() * width;
        }
        if (m.x > width + 40) m.x = -30;
        if (m.x < -40) m.x = width + 40;

        const twinkle = 0.75 + 0.25 * Math.sin(m.phase * 1.9);
        ctx.globalAlpha = Math.min(1, m.alpha * twinkle);
        const sprite = m.kind === 'snow' ? snowSprite : m.kind === 'ice' ? iceSprite : goldSprite;
        const s = m.size * (1 + energyRef.current * 0.14);
        ctx.drawImage(sprite, m.x - s / 2, m.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />;
}
