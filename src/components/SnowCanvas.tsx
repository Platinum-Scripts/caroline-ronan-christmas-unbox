import { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  /** 0..1 ambient energy boost during box hits & ripping */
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
  kind: 'snow' | 'gold' | 'bokeh';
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

    const snowSprite = makeGlowSprite('rgba(240, 249, 255, ALPHA)', 0.9);
    const goldSprite = makeGlowSprite('rgba(250, 204, 21, ALPHA)', 0.85);
    const bokehSprite = makeGlowSprite('rgba(251, 191, 36, ALPHA)', 0.25);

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

    const count = width < 640 ? 48 : 78;
    const motes: Mote[] = [];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      const kind: Mote['kind'] = r < 0.68 ? 'snow' : r < 0.9 ? 'gold' : 'bokeh';
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (kind === 'bokeh' ? 8 : 16),
        vy: kind === 'gold' ? -(10 + Math.random() * 18) : 14 + Math.random() * 28,
        size: kind === 'bokeh' ? 38 + Math.random() * 44 : kind === 'gold' ? 7 + Math.random() * 10 : 5 + Math.random() * 10,
        alpha: kind === 'bokeh' ? 0.16 + Math.random() * 0.2 : 0.28 + Math.random() * 0.52,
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

      const boost = 1 + energyRef.current * 2.1;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.phase += dt * (1.2 + energyRef.current * 1.4);
        m.x += (m.vx + Math.sin(m.phase) * 12) * dt * boost;
        m.y += m.vy * dt * boost;

        if (m.y > height + 60) {
          m.y = -40;
          m.x = Math.random() * width;
        } else if (m.y < -60) {
          m.y = height + 40;
          m.x = Math.random() * width;
        }
        if (m.x > width + 60) m.x = -40;
        if (m.x < -60) m.x = width + 40;

        const twinkle = 0.72 + 0.28 * Math.sin(m.phase * 1.7);
        ctx.globalAlpha = Math.min(1, m.alpha * twinkle * (1 + energyRef.current * 0.35));
        const sprite = m.kind === 'snow' ? snowSprite : m.kind === 'gold' ? goldSprite : bokehSprite;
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
