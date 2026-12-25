import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Hand, Sparkles } from 'lucide-react';
import { holidayAudio } from '../audio/holidayAudio';

export interface FrostWindowScratchProps {
  imagePath: string;
  imageAlt: string;
  giftTitle: string;
  isRevealed: boolean;
  onProgressChange: (pct: number) => void;
  onWipePoint?: (clientX: number, clientY: number) => void;
  onRevealComplete: () => void;
}

const REVEAL_THRESHOLD_PCT = 54;
const WIPE_POINT_THROTTLE_MS = 65;
const PROGRESS_CHECK_INTERVAL_MS = 140;
const ALPHA_CLEARED_THRESHOLD = 80;
const SAMPLE_PIXEL_STRIDE = 8;

const STRING_LIGHTS = [
  { cx: 32, cy: 17, color: '#fef08a', delay: '0s' },
  { cx: 74, cy: 23, color: '#fde047', delay: '0.45s' },
  { cx: 118, cy: 19, color: '#fed7aa', delay: '0.9s' },
  { cx: 162, cy: 24, color: '#fef08a', delay: '0.25s' },
  { cx: 206, cy: 18, color: '#fde68a', delay: '0.7s' },
  { cx: 250, cy: 24, color: '#fef08a', delay: '1.15s' },
  { cx: 294, cy: 18, color: '#fed7aa', delay: '0.35s' },
  { cx: 338, cy: 23, color: '#fde047', delay: '0.8s' },
  { cx: 382, cy: 19, color: '#fef08a', delay: '1.25s' },
  { cx: 424, cy: 23, color: '#fde68a', delay: '0.55s' },
  { cx: 468, cy: 17, color: '#fef08a', delay: '1.0s' },
];

/**
 * Deterministic PRNG so frost crystals & snow sparkles look lush and consistent
 * across resizes without flickering.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Procedurally paints a 100% opaque winter snow & frosted glass layer covering
 * the entire window pane: icy blue-white base, misty frost fog, feathery frost
 * ferns in the corners, fluffy snowdrifts at the bottom and along the mullions,
 * and crystalline ice sparkle flecks.
 */
function paintFrostLayer(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  if (width <= 0 || height <= 0) return;

  const rand = mulberry32(12252026);
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  // 1. Completely opaque icy white / pale-blue base gradient (100% hides photo underneath)
  const baseGrad = ctx.createLinearGradient(0, 0, width * 0.28, height);
  baseGrad.addColorStop(0, '#eef7ff');
  baseGrad.addColorStop(0.35, '#dceefb');
  baseGrad.addColorStop(0.7, '#cfe7fa');
  baseGrad.addColorStop(1, '#e6f4ff');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft frosted-glass fog clouds across all four panes
  for (let i = 0; i < 34; i++) {
    const cx = rand() * width;
    const cy = rand() * height;
    const r = (0.14 + rand() * 0.24) * Math.max(width, height);
    const fogGrad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    const tint = i % 3 === 0 ? '255, 255, 255' : i % 3 === 1 ? '214, 236, 255' : '191, 224, 250';
    const alpha = 0.26 + rand() * 0.28;
    fogGrad.addColorStop(0, `rgba(${tint}, ${alpha.toFixed(2)})`);
    fogGrad.addColorStop(0.6, `rgba(${tint}, ${(alpha * 0.45).toFixed(2)})`);
    fogGrad.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.fillStyle = fogGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // 3. Delicate frosted rime / icy crystal fern strokes creeping from outer corners
  const drawFrostBranch = (
    startX: number,
    startY: number,
    angle: number,
    length: number,
    depth: number,
  ) => {
    if (depth <= 0 || length < 5) return;
    const endX = startX + Math.cos(angle) * length;
    const endY = startY + Math.sin(angle) * length;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 + depth * 0.14).toFixed(2)})`;
    ctx.lineWidth = Math.max(1, depth * 0.9);
    ctx.lineCap = 'round';
    ctx.stroke();

    const midX = startX + (endX - startX) * 0.55;
    const midY = startY + (endY - startY) * 0.55;
    drawFrostBranch(midX, midY, angle - 0.55, length * 0.52, depth - 1);
    drawFrostBranch(midX, midY, angle + 0.55, length * 0.52, depth - 1);
    drawFrostBranch(endX, endY, angle + (rand() - 0.5) * 0.35, length * 0.62, depth - 1);
  };

  const cornerLength = Math.min(width, height) * 0.22;
  const corners = [
    { x: 0, y: 0, baseAngles: [0.32, 0.72, 1.15] },
    { x: width, y: 0, baseAngles: [Math.PI - 0.32, Math.PI - 0.72, Math.PI - 1.15] },
    { x: 0, y: height, baseAngles: [-0.32, -0.78, -1.2] },
    { x: width, y: height, baseAngles: [Math.PI + 0.32, Math.PI + 0.78, Math.PI + 1.2] },
  ];
  corners.forEach((corner) => {
    corner.baseAngles.forEach((angle) => {
      drawFrostBranch(corner.x, corner.y, angle, cornerLength * (0.75 + rand() * 0.4), 3);
    });
  });

  // 4. Fluffy snowdrifts piled along the bottom, bottom corners, and window cross mullions
  const drawSnowBank = (yBase: number, maxHeight: number, cornerBoost: number) => {
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * width;
      const edgeDist = Math.min(t, 1 - t);
      const cornerPile = Math.exp(-edgeDist * 7.5) * cornerBoost;
      const mullionPile = Math.exp(-Math.abs(t - 0.5) * 14) * (cornerBoost * 0.52);
      const wave =
        Math.sin(t * Math.PI * 5 + 0.4) * (maxHeight * 0.22) +
        Math.cos(t * Math.PI * 9) * (maxHeight * 0.12);
      const h = Math.max(4, maxHeight + cornerPile + mullionPile + wave);
      ctx.lineTo(x, yBase - h);
    }
    ctx.lineTo(width, yBase + 4);
    ctx.lineTo(0, yBase + 4);
    ctx.closePath();

    const snowGrad = ctx.createLinearGradient(0, yBase - maxHeight - cornerBoost, 0, yBase);
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(0.55, '#f2f9ff');
    snowGrad.addColorStop(1, '#d8ecfc');
    ctx.fillStyle = snowGrad;
    ctx.fill();
  };

  // Bottom ledge snowdrift inside glass
  drawSnowBank(height, height * 0.11, height * 0.14);

  // Soft snow tucked just above the horizontal center mullion (y = 50%)
  drawSnowBank(height * 0.5, height * 0.042, height * 0.055);

  // Fluffy snow clumps near vertical center mullion corners
  const clumpSpots = [
    { x: width * 0.5, y: height * 0.49, rx: width * 0.06, ry: height * 0.045 },
    { x: width * 0.5, y: height * 0.96, rx: width * 0.085, ry: height * 0.065 },
    { x: width * 0.06, y: height * 0.95, rx: width * 0.12, ry: height * 0.085 },
    { x: width * 0.94, y: height * 0.95, rx: width * 0.12, ry: height * 0.085 },
  ];
  clumpSpots.forEach((spot) => {
    const g = ctx.createRadialGradient(spot.x, spot.y, 2, spot.x, spot.y, Math.max(spot.rx, spot.ry));
    g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    g.addColorStop(0.7, 'rgba(241, 249, 255, 0.72)');
    g.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, spot.rx, spot.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Fine frost grain & shimmering crystalline ice sparkle flecks
  const fleckCount = Math.min(260, Math.max(120, Math.floor((width * height) / 1900)));
  for (let i = 0; i < fleckCount; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.7 + rand() * 1.9;
    ctx.fillStyle =
      i % 4 === 0
        ? `rgba(147, 197, 253, ${(0.25 + rand() * 0.3).toFixed(2)})`
        : `rgba(255, 255, 255, ${(0.55 + rand() * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp 4-point ice crystal star glints
  for (let i = 0; i < 24; i++) {
    const x = width * (0.06 + rand() * 0.88);
    const y = height * (0.06 + rand() * 0.88);
    const arm = 3.5 + rand() * 5.5;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.65 + rand() * 0.35).toFixed(2)})`;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle cool frost vignette along outer glass edges
  const edgeGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.25,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  edgeGrad.addColorStop(1, 'rgba(186, 230, 253, 0.34)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

export function FrostWindowScratch({
  imagePath,
  imageAlt,
  giftTitle,
  isRevealed,
  onProgressChange,
  onWipePoint,
  onRevealComplete,
}: FrostWindowScratchProps) {
  const paneRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const lightHaloId = `cabinLightHalo-${uid}`;
  const sillSnowId = `sillSnowGrad-${uid}`;

  const [hasStarted, setHasStarted] = useState(isRevealed);
  const [locallyRevealed, setLocallyRevealed] = useState(isRevealed);
  const [frostReady, setFrostReady] = useState(isRevealed);

  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const hasStartedRef = useRef(isRevealed);
  const hasCompletedRef = useRef(isRevealed);
  const dprRef = useRef(1);
  const lastWipeEmitRef = useRef(0);
  const lastProgressCheckRef = useRef(0);

  const onProgressChangeRef = useRef(onProgressChange);
  const onWipePointRef = useRef(onWipePoint);
  const onRevealCompleteRef = useRef(onRevealComplete);

  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
    onWipePointRef.current = onWipePoint;
    onRevealCompleteRef.current = onRevealComplete;
  }, [onProgressChange, onWipePoint, onRevealComplete]);

  // Sync when parent reveals via fallback button or already-opened state
  useEffect(() => {
    if (isRevealed) {
      hasCompletedRef.current = true;
      hasStartedRef.current = true;
      isDrawingRef.current = false;
      lastPosRef.current = null;
      setHasStarted(true);
      setLocallyRevealed(true);
      setFrostReady(true);
    }
  }, [isRevealed]);

  // Mount & ResizeObserver to keep frost canvas crisp & properly sized (useLayoutEffect avoids any pre-paint flash)
  useLayoutEffect(() => {
    const pane = paneRef.current;
    const canvas = canvasRef.current;
    if (!pane || !canvas) return;

    const syncCanvasSize = () => {
      const rect = pane.getBoundingClientRect();
      const cssWidth = Math.round(rect.width);
      const cssHeight = Math.round(rect.height);
      if (cssWidth <= 0 || cssHeight <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.round(cssWidth * dpr);
      const targetHeight = Math.round(cssHeight * dpr);

      if (canvas.width === targetWidth && canvas.height === targetHeight) return;

      // Preserve any already-wiped frost state across mobile viewport/URL-bar resizes
      let previousSnapshot: HTMLCanvasElement | null = null;
      if (
        hasStartedRef.current &&
        !hasCompletedRef.current &&
        canvas.width > 0 &&
        canvas.height > 0
      ) {
        previousSnapshot = document.createElement('canvas');
        previousSnapshot.width = canvas.width;
        previousSnapshot.height = canvas.height;
        const snapCtx = previousSnapshot.getContext('2d');
        snapCtx?.drawImage(canvas, 0, 0);
      }

      dprRef.current = dpr;
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      if (hasCompletedRef.current) {
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        setFrostReady(true);
        return;
      }

      if (previousSnapshot) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(previousSnapshot, 0, 0, targetWidth, targetHeight);
      } else {
        paintFrostLayer(ctx, targetWidth, targetHeight);
      }
      setFrostReady(true);
    };

    syncCanvasSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
      });
      resizeObserver.observe(pane);
    }
    window.addEventListener('resize', syncCanvasSize);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, []);

  const eraseDab = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    const grad = ctx.createRadialGradient(x, y, radius * 0.12, x, y, radius);
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.94)');
    grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const wipeSegment = useCallback(
    (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const cssWidth = canvas.width / (dprRef.current || 1);
      // Responsive feathered glove brush radius: ~34–42px in CSS pixels
      const cssRadius = Math.max(34, Math.min(42, cssWidth * 0.082));
      const radius = cssRadius * (dprRef.current || 1);

      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = Math.hypot(dx, dy);
      const step = Math.max(4, radius * 0.24);
      const steps = Math.max(1, Math.ceil(dist / step));

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        eraseDab(ctx, from.x + dx * t, from.y + dy * t, radius);
      }
      ctx.restore();
    },
    [eraseDab],
  );

  const measureClearedProgress = useCallback((force = false) => {
    if (hasCompletedRef.current) return;
    const now = performance.now();
    if (!force && now - lastProgressCheckRef.current < PROGRESS_CHECK_INTERVAL_MS) return;
    lastProgressCheckRef.current = now;

    const canvas = canvasRef.current;
    if (!canvas || canvas.width <= 0 || canvas.height <= 0) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const totalPixels = canvas.width * canvas.height;
    let sampled = 0;
    let cleared = 0;

    for (let p = 0; p < totalPixels; p += SAMPLE_PIXEL_STRIDE) {
      sampled++;
      if (data[p * 4 + 3] < ALPHA_CLEARED_THRESHOLD) {
        cleared++;
      }
    }

    const pct = sampled > 0 ? Math.min(100, Math.round((cleared / sampled) * 100)) : 0;
    onProgressChangeRef.current(pct);

    if (pct >= REVEAL_THRESHOLD_PCT && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      isDrawingRef.current = false;
      lastPosRef.current = null;
      setLocallyRevealed(true);
      onRevealCompleteRef.current();
    }
  }, []);

  const toCanvasPoint = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const emitWipeFeedback = useCallback((clientX: number, clientY: number) => {
    holidayAudio.playFrostWipe();
    const now = performance.now();
    if (now - lastWipeEmitRef.current >= WIPE_POINT_THROTTLE_MS) {
      lastWipeEmitRef.current = now;
      onWipePointRef.current?.(clientX, clientY);
    }
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (hasCompletedRef.current || isRevealed) return;
      e.preventDefault();
      holidayAudio.unlock();

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }

      isDrawingRef.current = true;
      activePointerIdRef.current = e.pointerId;

      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        setHasStarted(true);
      }

      const pt = toCanvasPoint(e.clientX, e.clientY);
      if (pt) {
        lastPosRef.current = pt;
        wipeSegment(pt, pt);
        emitWipeFeedback(e.clientX, e.clientY);
        measureClearedProgress(false);
      }
    },
    [emitWipeFeedback, isRevealed, measureClearedProgress, toCanvasPoint, wipeSegment],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current || hasCompletedRef.current || isRevealed) return;
      if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
      e.preventDefault();

      const pt = toCanvasPoint(e.clientX, e.clientY);
      if (!pt) return;

      const prev = lastPosRef.current ?? pt;
      wipeSegment(prev, pt);
      lastPosRef.current = pt;

      emitWipeFeedback(e.clientX, e.clientY);
      measureClearedProgress(false);
    },
    [emitWipeFeedback, isRevealed, measureClearedProgress, toCanvasPoint, wipeSegment],
  );

  const endStroke = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;

      isDrawingRef.current = false;
      activePointerIdRef.current = null;
      lastPosRef.current = null;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }

      measureClearedProgress(true);
    },
    [measureClearedProgress],
  );

  const fullyRevealed = isRevealed || locallyRevealed;

  return (
    <div
      className={`cabin-window-wrapper${fullyRevealed ? ' is-revealed' : ''}`}
      aria-label={
        fullyRevealed
          ? `${giftTitle} revealed inside the cozy Christmas window`
          : `Frosted Christmas house window hiding ${giftTitle}. Wipe away the snow to peek inside.`
      }
    >
      <style>{`
        @layer frost-window-defaults {
          .cabin-window-wrapper {
            position: relative;
            width: 100%;
            max-width: 620px;
            margin: 0 auto;
            padding: 18px 8px 6px;
            box-sizing: border-box;
          }

          .cabin-window-frame {
            position: relative;
            padding: 14px;
            border-radius: 16px 16px 6px 6px;
            background:
              linear-gradient(155deg, #7c4a26 0%, #5c3317 42%, #43220d 100%);
            border: 2.5px solid #9a6338;
            box-shadow:
              inset 0 2px 3px rgba(255, 224, 178, 0.32),
              inset 0 -3px 6px rgba(20, 8, 2, 0.65),
              0 18px 42px rgba(4, 14, 48, 0.62),
              0 0 0 1px rgba(26, 12, 4, 0.72);
          }

          .cabin-window-frame::before {
            content: '';
            position: absolute;
            inset: 6px;
            border-radius: 11px 11px 4px 4px;
            border: 1.5px solid rgba(255, 228, 181, 0.16);
            pointer-events: none;
          }

          .cabin-garland-crown {
            position: absolute;
            top: -19px;
            left: -6px;
            right: -6px;
            height: 44px;
            z-index: 6;
            pointer-events: none;
            filter: drop-shadow(0 5px 8px rgba(4, 14, 40, 0.55));
          }

          .cabin-garland-svg {
            width: 100%;
            height: 100%;
            display: block;
            overflow: visible;
          }

          .cabin-string-light {
            animation: cabin-light-twinkle 2.4s ease-in-out infinite;
            transform-origin: center;
          }

          @keyframes cabin-light-twinkle {
            0%, 100% { opacity: 0.72; }
            50% { opacity: 1; }
          }

          .cabin-window-pane {
            position: relative;
            width: 100%;
            aspect-ratio: 4 / 3;
            border-radius: 7px;
            overflow: hidden;
            background: #dceefb;
            box-shadow:
              inset 0 0 0 2px #2c1507,
              inset 0 6px 20px rgba(0, 0, 0, 0.58);
          }

          .window-gift-photo {
            position: relative;
            z-index: 1;
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            user-select: none;
            -webkit-user-drag: none;
          }

          .window-warm-vignette {
            position: absolute;
            inset: 0;
            z-index: 2;
            pointer-events: none;
            background:
              radial-gradient(circle at 12% 16%, rgba(253, 224, 71, 0.24) 0%, transparent 34%),
              radial-gradient(circle at 88% 18%, rgba(251, 146, 60, 0.2) 0%, transparent 34%),
              radial-gradient(ellipse at 50% 52%, transparent 56%, rgba(120, 53, 15, 0.34) 86%, rgba(67, 26, 6, 0.52) 100%);
            box-shadow:
              inset 0 0 28px rgba(254, 240, 138, 0.32),
              inset 0 0 58px rgba(217, 119, 6, 0.22);
          }

          .window-frost-canvas {
            position: absolute;
            inset: 0;
            z-index: 3;
            width: 100%;
            height: 100%;
            display: block;
            cursor: grab;
            user-select: none;
            -webkit-user-select: none;
            -webkit-touch-callout: none;
          }

          .window-frost-canvas:active {
            cursor: grabbing;
          }

          .window-mullions {
            position: absolute;
            inset: 0;
            z-index: 4;
            pointer-events: none;
            transition: opacity 620ms ease;
          }

          .cabin-window-wrapper.is-revealed .window-mullions {
            opacity: 0;
          }

          .window-mullion-v {
            position: absolute;
            top: 0;
            bottom: 0;
            left: 50%;
            width: 11px;
            transform: translateX(-50%);
            background: linear-gradient(90deg, #3b1d0a 0%, #7c4925 32%, #8e562e 52%, #4b260f 100%);
            box-shadow:
              -2px 0 6px rgba(0, 0, 0, 0.42),
              2px 0 6px rgba(0, 0, 0, 0.42);
          }

          .window-mullion-h {
            position: absolute;
            left: 0;
            right: 0;
            top: 50%;
            height: 11px;
            transform: translateY(-50%);
            background: linear-gradient(180deg, #986036 0%, #724220 45%, #3b1d0a 100%);
            box-shadow:
              0 -2px 5px rgba(224, 242, 254, 0.28),
              0 3px 7px rgba(0, 0, 0, 0.48);
          }

          .window-mullion-h::before {
            content: '';
            position: absolute;
            left: 4px;
            right: 4px;
            top: -2px;
            height: 3px;
            border-radius: 999px;
            background: linear-gradient(90deg, rgba(255,255,255,0.65), rgba(224,242,254,0.85) 30%, rgba(255,255,255,0.92) 55%, rgba(224,242,254,0.7));
            opacity: 0.85;
            transition: opacity 550ms ease;
          }

          .cabin-window-wrapper.is-revealed .window-mullion-h::before {
            opacity: 0.28;
          }

          .window-mullion-joint {
            position: absolute;
            top: 50%;
            left: 50%;
            width: 15px;
            height: 15px;
            transform: translate(-50%, -50%);
            border-radius: 2px;
            background: radial-gradient(circle at 35% 35%, #9d6338, #4d2810 80%);
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.45);
          }

          .window-wipe-hint {
            position: absolute;
            inset: 0;
            z-index: 5;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            transition: opacity 240ms ease, transform 240ms ease;
          }

          .window-wipe-hint.is-hidden {
            opacity: 0;
            transform: scale(0.95);
          }

          .window-wipe-hint-pill {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 11px 18px;
            border-radius: 999px;
            background: rgba(7, 25, 76, 0.86);
            border: 2px solid rgba(224, 242, 254, 0.82);
            color: #ffffff;
            font-family: var(--font-display, system-ui, sans-serif);
            font-size: clamp(0.92rem, 3vw, 1.08rem);
            font-weight: 700;
            letter-spacing: 0.01em;
            box-shadow:
              0 12px 28px rgba(4, 15, 56, 0.55),
              0 0 22px rgba(125, 211, 252, 0.45);
            backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px);
            animation: hint-float-bob 2.5s ease-in-out infinite;
          }

          .window-wipe-hand-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: #fef08a;
            animation: hand-wipe-sway 1.6s ease-in-out infinite;
          }

          @keyframes hint-float-bob {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
          }

          @keyframes hand-wipe-sway {
            0%, 100% { transform: translateX(-4px) rotate(-10deg); }
            50% { transform: translateX(4px) rotate(12deg); }
          }

          .cabin-windowsill {
            position: relative;
            width: calc(100% + 16px);
            margin-left: -8px;
            height: 22px;
            margin-top: -2px;
            border-radius: 5px 5px 10px 10px;
            background: linear-gradient(180deg, #8b552c 0%, #643717 48%, #3c1d0a 100%);
            border: 2px solid #9f673c;
            border-top-color: #b77b4b;
            box-shadow:
              0 10px 22px rgba(4, 14, 48, 0.62),
              inset 0 2px 2px rgba(255, 228, 181, 0.28);
            z-index: 5;
          }

          .cabin-sill-snow {
            position: absolute;
            top: -11px;
            left: 2px;
            width: calc(100% - 4px);
            height: 17px;
            display: block;
            pointer-events: none;
            filter: drop-shadow(0 2px 3px rgba(7, 25, 76, 0.35));
          }

          @media (max-width: 520px) {
            .cabin-window-frame {
              padding: 10px;
            }
            .window-mullion-v {
              width: 9px;
            }
            .window-mullion-h {
              height: 9px;
            }
          }
        }
      `}</style>

      <div className="cabin-window-frame">
        {/* Pine garland & warm twinkling Christmas string lights along the top frame */}
        <div className="cabin-garland-crown" aria-hidden="true">
          <svg
            className="cabin-garland-svg"
            viewBox="0 0 500 44"
            preserveAspectRatio="none"
          >
            <defs>
              <radialGradient id={lightHaloId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Layered dark & bright pine bough swags */}
            <path
              d="M8,16 Q70,30 130,18 Q190,32 250,20 Q310,32 370,18 Q430,30 492,16"
              fill="none"
              stroke="#14532d"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d="M12,15 Q70,27 130,16 Q190,29 250,18 Q310,29 370,16 Q430,27 488,15"
              fill="none"
              stroke="#166534"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M22,14 Q74,23 130,15 Q190,25 250,16 Q310,25 370,15 Q426,23 478,14"
              fill="none"
              stroke="#22c55e"
              strokeWidth="3.5"
              strokeDasharray="6 9"
              strokeLinecap="round"
              opacity="0.72"
            />

            {/* Festive red holly berries tucked into the garland */}
            <g fill="#ef4444">
              <circle cx="96" cy="21" r="2.7" />
              <circle cx="101" cy="23" r="2.3" />
              <circle cx="247" cy="20" r="2.8" />
              <circle cx="253" cy="22" r="2.4" />
              <circle cx="399" cy="21" r="2.7" />
              <circle cx="404" cy="23" r="2.3" />
            </g>

            {/* Twinkling warm Christmas string-light dots */}
            {STRING_LIGHTS.map((light) => (
              <g
                key={`${light.cx}-${light.cy}`}
                className="cabin-string-light"
                style={{ animationDelay: light.delay }}
              >
                <circle cx={light.cx} cy={light.cy} r="9.5" fill={`url(#${lightHaloId})`} />
                <circle cx={light.cx} cy={light.cy} r="3.4" fill={light.color} />
                <circle cx={light.cx - 0.8} cy={light.cy - 0.8} r="1.1" fill="#ffffff" />
              </g>
            ))}
          </svg>
        </div>

        {/* 4:3 Window Glass Pane */}
        <div ref={paneRef} className="cabin-window-pane">
          {/* Bottom layer: cozy living-room gift photo */}
          <img
            src={imagePath}
            alt={imageAlt}
            className="window-gift-photo"
            draggable={false}
            style={{ opacity: frostReady || fullyRevealed ? 1 : 0 }}
          />

          {/* Warm Christmas-tree golden glow vignette around photo edges */}
          <div className="window-warm-vignette" aria-hidden="true" />

          {/* Interactive HTML5 Canvas Frost Layer */}
          <canvas
            ref={canvasRef}
            className="window-frost-canvas"
            aria-label={`Frosted glass pane for ${giftTitle}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            onLostPointerCapture={endStroke}
            style={{
              touchAction: 'none',
              opacity: fullyRevealed ? 0 : 1,
              transition: 'opacity 550ms ease',
              pointerEvents: fullyRevealed ? 'none' : 'auto',
            }}
          />

          {/* Cozy 4-pane wooden cross mullions above the glass (pointer-events: none) */}
          <div className="window-mullions" aria-hidden="true">
            <div className="window-mullion-v" />
            <div className="window-mullion-h" />
            <div className="window-mullion-joint" />
          </div>

          {/* Gentle floating wipe hint overlay before the first stroke */}
          <div
            className={`window-wipe-hint${hasStarted || fullyRevealed ? ' is-hidden' : ''}`}
            aria-hidden="true"
          >
            <div className="window-wipe-hint-pill">
              <span className="window-wipe-hand-icon">
                <Hand size={18} />
              </span>
              <span>Wipe away the snow! ❄️</span>
              <Sparkles size={16} color="#7dd3fc" />
            </div>
          </div>
        </div>

        {/* Snowy wooden windowsill at the bottom */}
        <div className="cabin-windowsill" aria-hidden="true">
          <svg
            className="cabin-sill-snow"
            viewBox="0 0 500 22"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={sillSnowId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="68%" stopColor="#e8f5ff" />
                <stop offset="100%" stopColor="#bae6fd" />
              </linearGradient>
            </defs>
            <path
              d="M0,18 C22,6 56,5 94,10 C132,15 168,4 218,9 C258,13 295,5 344,10 C392,15 442,4 486,11 L500,15 L500,22 L0,22 Z"
              fill={`url(#${sillSnowId})`}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
