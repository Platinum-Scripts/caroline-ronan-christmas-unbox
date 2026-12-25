import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  PartyPopper,
  Scissors,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import type { GiftSpec, GreetingProfile } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';
import type { FireworksHandle } from './FireworksCanvas';
import { IceCubePresent } from './IceCubePresent';

type Phase = 'hitting' | 'ripping' | 'erupting' | 'revealed';

interface UnwrapStageProps {
  gift: GiftSpec;
  greeting: GreetingProfile;
  alreadyOpened: boolean;
  hasAnotherUnopened: boolean;
  nextGiftLabel: string;
  fireworksRef: React.RefObject<FireworksHandle | null>;
  onEnergyChange: (energy: number) => void;
  onMarkOpened: (giftId: string) => void;
  onBackToTree: () => void;
  onGoNext: () => void;
}

const NOTCHES = [0.18, 0.42, 0.62];

export function UnwrapStage({
  gift,
  greeting,
  alreadyOpened,
  hasAnotherUnopened,
  nextGiftLabel,
  fireworksRef,
  onEnergyChange,
  onMarkOpened,
  onBackToTree,
  onGoNext,
}: UnwrapStageProps) {
  const [phase, setPhase] = useState<Phase>(alreadyOpened ? 'revealed' : 'hitting');
  const [hits, setHits] = useState(0);
  const [hitDir, setHitDir] = useState(1);
  const [isBumping, setIsBumping] = useState(false);
  const [cometKey, setCometKey] = useState(0);
  const [reactionText, setReactionText] = useState('Tap the ice to smash it!');
  const [ripProgress, setRipProgress] = useState(0);
  const [floatingPop, setFloatingPop] = useState<{ id: number; text: string } | null>(null);
  const [stageShake, setStageShake] = useState(false);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const strip0Ref = useRef<HTMLDivElement | null>(null);
  const strip1Ref = useRef<HTMLDivElement | null>(null);
  const strip2Ref = useRef<HTMLDivElement | null>(null);
  const seamGlowRef = useRef<HTMLDivElement | null>(null);
  const ripTrackRef = useRef<HTMLDivElement | null>(null);
  const shatteredRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const dragStateRef = useRef({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    progress: 0,
    notchesFired: [false, false, false],
    committed: false,
  });

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    clearAllTimers();
    shatteredRef.current = alreadyOpened;
    setPhase(alreadyOpened ? 'revealed' : 'hitting');
    setHits(0);
    setIsBumping(false);
    setCometKey(0);
    setRipProgress(0);
    setReactionText('Tap the ice to smash it!');
    setFloatingPop(null);
    setStageShake(false);
    dragStateRef.current = {
      active: false,
      pointerId: -1,
      lastX: 0,
      lastTime: 0,
      velocity: 0,
      progress: 0,
      notchesFired: [false, false, false],
      committed: false,
    };
    onEnergyChange(0);
    return clearAllTimers;
  }, [gift.id, alreadyOpened, onEnergyChange, clearAllTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      onEnergyChange(0);
    };
  }, [clearAllTimers, onEnergyChange]);

  const applyStripVisuals = useCallback((prog: number) => {
    const strips = [strip0Ref.current, strip1Ref.current, strip2Ref.current];
    strips.forEach((el, idx) => {
      if (!el) return;
      const colCut = Math.max(0, Math.min(1, (prog - idx * 0.2) / 0.44));
      const liftY = -colCut * (28 + idx * 8);
      const liftX = colCut * (idx === 0 ? -12 : idx === 2 ? 14 : 4);
      const rot = colCut * (idx === 0 ? -12 : idx === 1 ? -6 : 12);
      el.style.transform = `translate3d(${liftX}px, ${liftY}px, 0) rotate(${rot}deg)`;
    });
    if (boxRef.current) {
      boxRef.current.style.transform = prog > 0 ? `rotate(${-prog * 3}deg) scale(${1 + prog * 0.03})` : '';
    }
    if (seamGlowRef.current) {
      seamGlowRef.current.style.opacity = String(Math.min(1, 0.35 + prog * 1.2));
    }
  }, []);

  const commitRip = useCallback(() => {
    if (dragStateRef.current.committed) return;
    dragStateRef.current.committed = true;
    dragStateRef.current.active = false;
    setRipProgress(1);
    onEnergyChange(1);
    if (boxRef.current) {
      boxRef.current.style.transform = '';
    }
    setPhase('erupting');
    holidayAudio.playBigRip();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([25, 40, 60]);
    }

    const rect = boxRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height * 0.4 : window.innerHeight * 0.45;
    fireworksRef.current?.burst({ kind: 'rip', x: cx, y: cy });

    const strips = [strip0Ref.current, strip1Ref.current, strip2Ref.current];
    strips.forEach((el, idx) => {
      if (!el || typeof el.animate !== 'function') return;
      el.animate(
        [
          { transform: el.style.transform || 'translate3d(0,0,0)', opacity: 1 },
          {
            transform: `translate3d(${(idx - 1) * 90}px, -185px, 0) rotate(${(idx - 1) * 38}deg) scale(0.85)`,
            opacity: 0,
          },
        ],
        {
          duration: 480,
          delay: idx * 55,
          easing: 'cubic-bezier(0.16, 0.9, 0.24, 1)',
          fill: 'forwards',
        },
      );
    });

    // Clean, Safari-safe 2D burst straight into the unobstructed gift reveal (zero 3D flip glitches!)
    schedule(() => {
      setPhase('revealed');
      onMarkOpened(gift.id);
      onEnergyChange(0.28);
      holidayAudio.playGrandReveal();
      fireworksRef.current?.burst({
        kind: 'reveal',
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.42,
      });
    }, 640);
  }, [fireworksRef, gift.id, onEnergyChange, onMarkOpened, schedule]);

  const handleIceSmash = useCallback(
    (clientX?: number, clientY?: number) => {
      if (phase !== 'hitting' || shatteredRef.current) return;
      holidayAudio.unlock();

      const nextHits = Math.min(gift.hitsRequired, hits + 1);
      const isFinalShatter = nextHits >= gift.hitsRequired;
      if (isFinalShatter) {
        shatteredRef.current = true;
      }

      setHits(nextHits);
      setHitDir((d) => -d);
      setCometKey((k) => k + 1);

      // Re-trigger squash-and-stretch bump without unmounting IceCubePresent
      setIsBumping(false);
      window.requestAnimationFrame(() => {
        setIsBumping(true);
      });
      schedule(() => setIsBumping(false), 260);

      setStageShake(true);
      schedule(() => setStageShake(false), isFinalShatter ? 240 : 160);

      const reaction =
        gift.hitReactions[Math.min(gift.hitReactions.length - 1, nextHits - 1)] ?? 'CRACK! ❄️';
      setReactionText(reaction);

      holidayAudio.playIceHit(nextHits, gift.hitsRequired);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(isFinalShatter ? [25, 35, 50] : 16);
      }

      const rect = boxRef.current?.getBoundingClientRect();
      const bx = clientX ?? (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
      const by = clientY ?? (rect ? rect.top + rect.height / 2 : window.innerHeight * 0.46);

      fireworksRef.current?.burst({ kind: isFinalShatter ? 'shatter' : 'ice', x: bx, y: by });

      const impactWords = ['CRACK! ❄️', 'SMASH! 🧊', 'SNAP! 💎', 'BOOM! ☄️', 'SHATTER! 💥'];
      setFloatingPop({
        id: Date.now() + nextHits,
        text: impactWords[(nextHits - 1) % impactWords.length],
      });

      onEnergyChange(Math.min(0.9, (nextHits / gift.hitsRequired) * 0.85));

      if (isFinalShatter) {
        schedule(() => {
          setReactionText('Ice shattered! Rip open the gift!');
          setPhase('ripping');
        }, 400);
      }
    },
    [fireworksRef, gift.hitReactions, gift.hitsRequired, hits, onEnergyChange, phase, schedule],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (phase === 'hitting') {
          e.preventDefault();
          handleIceSmash();
        } else if (phase === 'ripping') {
          e.preventDefault();
          commitRip();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleIceSmash, commitRip]);

  const computeTrackProgress = (clientX: number): number => {
    const rect = ripTrackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 60) return 0;
    const usable = rect.width - 56;
    return Math.max(0, Math.min(1, (clientX - rect.left - 28) / usable));
  };

  const handleRipPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== 'ripping' || dragStateRef.current.committed) return;
    holidayAudio.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = performance.now();
    const prog = computeTrackProgress(e.clientX);
    dragStateRef.current.active = true;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastTime = now;
    dragStateRef.current.velocity = 0;
    dragStateRef.current.progress = prog;
    applyStripVisuals(prog);
    setRipProgress(prog);
  };

  const handleRipPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.committed || phase !== 'ripping') return;

    const prog = computeTrackProgress(e.clientX);
    const now = performance.now();
    const dt = Math.max(1, now - st.lastTime);
    st.velocity = ((e.clientX - st.lastX) / dt) * 1000;
    st.lastX = e.clientX;
    st.lastTime = now;
    st.progress = prog;

    applyStripVisuals(prog);
    setRipProgress(prog);
    onEnergyChange(0.65 + prog * 0.35);

    NOTCHES.forEach((threshold, idx) => {
      if (prog >= threshold && !st.notchesFired[idx]) {
        st.notchesFired[idx] = true;
        holidayAudio.playTearNotch(idx);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate?.(10);
        }
      }
    });

    if (prog >= 0.72) {
      commitRip();
    }
  };

  const handleRipPointerUp = () => {
    const st = dragStateRef.current;
    if (!st.active || st.committed) return;
    st.active = false;

    if (st.progress >= 0.56 || (st.velocity >= 320 && st.progress >= 0.32)) {
      commitRip();
      return;
    }

    holidayAudio.playUiTap();
    st.progress = 0;
    st.notchesFired = [false, false, false];
    setRipProgress(0);
    applyStripVisuals(0);
  };

  const handleRipSliderKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      commitRip();
    }
  };

  const remaining = Math.max(0, gift.hitsRequired - hits);
  const iceRemainingPct = Math.round((remaining / gift.hitsRequired) * 100);

  return (
    <section
      className={`unwrap-shell ${stageShake ? 'is-shaking' : ''}`}
      aria-label={`Unwrapping ${gift.label}`}
    >
      <div className="unwrap-top-bar">
        <button
          type="button"
          className="back-pill"
          onClick={() => {
            clearAllTimers();
            holidayAudio.playUiTap();
            onBackToTree();
          }}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <span className="stage-box-code">{gift.label}</span>
      </div>

      {/* PHASE 1: BREAK THE ICE */}
      {phase === 'hitting' && (
        <div className="box-stage">
          <div className="reaction-banner" key={reactionText}>
            <span>{reactionText}</span>
          </div>

          <div className="present-arena">
            {cometKey > 0 && (
              <div key={cometKey} className="snowball-comet-fx" aria-hidden="true">
                <span className="comet-core" />
              </div>
            )}

            {/* Impact popup sits OUTSIDE the tilted/bumping target so it never tilts awkwardly */}
            {floatingPop && (
              <span key={floatingPop.id} className="floating-impact-word" aria-hidden="true">
                {floatingPop.text}
              </span>
            )}

            <div
              ref={boxRef}
              className={`ice-hit-target ${isBumping ? 'is-bumping' : ''}`}
              style={{ ['--hit-dir' as string]: String(hitDir) }}
              role="button"
              tabIndex={0}
              aria-label={`Smash ice block (${hits} of ${gift.hitsRequired})`}
              onClick={(e) => handleIceSmash(e.clientX, e.clientY)}
            >
              <IceCubePresent theme={gift.wrapTheme} cracks={hits} size="lg" frozen />
            </div>
          </div>

          <div className="hit-controls">
            <div className="ice-meter-block">
              <div className="ice-meter-track">
                <div
                  className="ice-meter-fill"
                  style={{ width: `${Math.max(4, iceRemainingPct)}%` }}
                />
              </div>
              <span className="ice-meter-badge">
                Ice: <strong>{iceRemainingPct}%</strong>
              </span>
            </div>

            <button
              type="button"
              className="btn-3d btn-3d-ice whack-btn"
              disabled={remaining === 0}
              onClick={() => handleIceSmash()}
            >
              <span className="btn-gleam" aria-hidden="true" />
              <Snowflake size={20} />
              <span>
                {hits === 0
                  ? 'Smash the Ice!'
                  : remaining > 0
                    ? `${remaining} More ${remaining === 1 ? 'Smash' : 'Smashes'}!`
                    : 'Shattering Ice...'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2 & 3: FREED PRESENT — SLIDE TO RIP */}
      {(phase === 'ripping' || phase === 'erupting') && (
        <div className="box-stage">
          <div className="reaction-banner is-gold">
            <span>{phase === 'erupting' ? '✨ Opening...' : 'Ice shattered! Rip open the gift!'}</span>
          </div>

          <div className="present-arena">
            <div
              className="present-halo"
              style={{
                opacity: 0.72 + ripProgress * 0.28,
                transform: `scale(${1 + ripProgress * 0.2})`,
              }}
              aria-hidden="true"
            />

            {phase === 'erupting' && (
              <>
                <div className="eruption-burst" aria-hidden="true" />
                <div className="eruption-fan" aria-hidden="true" />
              </>
            )}

            <div ref={boxRef} className={`present-box theme-${gift.wrapTheme} phase-${phase}`}>
              {/* Keep the golden bow on top of the freed present! */}
              <div className={`freed-bow ${phase === 'erupting' ? 'is-flung' : ''}`} aria-hidden="true">
                <span className="mp-loop mp-loop-l" />
                <span className="mp-loop mp-loop-r" />
                <span className="mp-tail mp-tail-l" />
                <span className="mp-tail mp-tail-r" />
                <span className="mp-knot" />
              </div>

              {/* 3 Hinged Rip Strips */}
              <div className="present-lid-wrap">
                <div ref={strip0Ref} className="present-lid-strip strip-0">
                  <div className="lid-surface">
                    <span className="lid-ribbon-v" />
                    <span className="lid-foil-gleam" />
                  </div>
                </div>
                <div ref={strip1Ref} className="present-lid-strip strip-1">
                  <div className="lid-surface">
                    <span className="lid-ribbon-v" />
                    <span className="lid-foil-gleam" />
                  </div>
                </div>
                <div ref={strip2Ref} className="present-lid-strip strip-2">
                  <div className="lid-surface">
                    <span className="lid-ribbon-v" />
                    <span className="lid-foil-gleam" />
                  </div>
                </div>
              </div>

              <div ref={seamGlowRef} className="present-seam-glow" aria-hidden="true" />

              <div className="present-body">
                <div className="present-paper-pattern" aria-hidden="true" />
                <span className="present-ribbon-v" aria-hidden="true" />
                <span className="present-ribbon-h" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Keep controls mounted (invisible during erupting) so the box never jumps vertically! */}
          <div className={`rip-controls ${phase === 'erupting' ? 'is-hidden-slot' : ''}`}>
            <div
              ref={ripTrackRef}
              className="rip-track"
              onPointerDown={handleRipPointerDown}
              onPointerMove={handleRipPointerMove}
              onPointerUp={handleRipPointerUp}
              onPointerCancel={handleRipPointerUp}
              onKeyDown={handleRipSliderKey}
              role="slider"
              aria-label="Slide right to rip open the present"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(ripProgress * 100)}
              tabIndex={phase === 'ripping' ? 0 : -1}
            >
              <div
                className="rip-track-fill"
                style={{
                  width: `calc(${ripProgress * 100}% + 28px)`,
                  opacity: ripProgress > 0.01 ? 1 : 0,
                }}
              />
              <span
                className="rip-track-label"
                style={{ opacity: Math.max(0, 1 - ripProgress * 1.7) }}
              >
                SLIDE TO RIP OPEN →
              </span>
              <div
                className="rip-thumb"
                style={{
                  left: `calc(${ripProgress} * (100% - 58px) + 4px)`,
                }}
              >
                <Scissors size={18} />
              </div>
            </div>

            <button
              type="button"
              className="btn-3d btn-3d-gold rip-instant-btn"
              disabled={phase !== 'ripping'}
              onClick={() => commitRip()}
            >
              <span className="btn-gleam" aria-hidden="true" />
              <Sparkles size={18} />
              <span>Tap to Rip Open!</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 4: CLEAN IMAGE-FIRST GIFT REVEAL */}
      {phase === 'revealed' && (
        <div className="reveal-stage">
          <article className="reveal-card frost-panel">
            {/* Unobstructed Hero Product Photo */}
            <div className="reveal-hero-photo-wrap">
              <img
                src={gift.imagePath}
                alt={gift.imageAlt}
                className="reveal-product-img"
              />
            </div>

            <div className="reveal-copy-center">
              <h1 className="reveal-title">{gift.title}</h1>
              <p className="reveal-subtitle">{gift.subtitle}</p>
              <p className="reveal-from-line">
                Merry Christmas, <strong>{greeting.displayName}</strong>! — Love, Michael &amp; Mackenzie 🎄
              </p>
            </div>

            <div className="reveal-actions">
              <button
                type="button"
                className="btn-3d btn-3d-gold reveal-primary-btn"
                onClick={() => {
                  holidayAudio.playConfettiPop();
                  onGoNext();
                }}
              >
                <span className="btn-gleam" aria-hidden="true" />
                <span>{hasAnotherUnopened ? `Open ${nextGiftLabel}` : 'See Both Gifts 🎄'}</span>
                <ArrowRight size={18} />
              </button>

              <div className="reveal-secondary-row">
                <a
                  href={gift.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="secondary-glass-btn"
                >
                  <span>Amazon</span>
                  <ExternalLink size={15} />
                </a>

                <button
                  type="button"
                  className="secondary-glass-btn"
                  onClick={() => {
                    holidayAudio.playConfettiPop();
                    fireworksRef.current?.burst({ kind: 'cannon' });
                  }}
                >
                  <PartyPopper size={15} />
                  <span>Fireworks!</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
