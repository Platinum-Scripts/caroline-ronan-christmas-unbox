import {
  useCallback,
  useEffect,
  useRef,
  useState,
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

type Phase = 'hitting' | 'ripping' | 'erupting' | 'flipping' | 'revealed';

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

const NOTCHES = [0.15, 0.38, 0.56];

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
  const [hitPulseKey, setHitPulseKey] = useState(0);
  const [cometKey, setCometKey] = useState(0);
  const [reactionText, setReactionText] = useState(gift.boxClue);
  const [ripProgress, setRipProgress] = useState(0);
  const [floatingPop, setFloatingPop] = useState<{ id: number; text: string; x: number; y: number } | null>(null);
  const [stageShake, setStageShake] = useState(false);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const strip0Ref = useRef<HTMLDivElement | null>(null);
  const strip1Ref = useRef<HTMLDivElement | null>(null);
  const strip2Ref = useRef<HTMLDivElement | null>(null);
  const seamGlowRef = useRef<HTMLDivElement | null>(null);
  const ripTrackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    progress: 0,
    notchesFired: [false, false, false],
    committed: false,
  });

  useEffect(() => {
    setPhase(alreadyOpened ? 'revealed' : 'hitting');
    setHits(0);
    setCometKey(0);
    setRipProgress(0);
    setReactionText(gift.boxClue);
    setFloatingPop(null);
    dragStateRef.current = {
      active: false,
      pointerId: -1,
      startX: 0,
      lastX: 0,
      lastTime: 0,
      velocity: 0,
      progress: 0,
      notchesFired: [false, false, false],
      committed: false,
    };
    onEnergyChange(0);
  }, [gift.id, alreadyOpened, gift.boxClue, onEnergyChange]);

  useEffect(() => {
    return () => onEnergyChange(0);
  }, [onEnergyChange]);

  const applyStripVisuals = useCallback((prog: number) => {
    const strips = [strip0Ref.current, strip1Ref.current, strip2Ref.current];
    strips.forEach((el, idx) => {
      if (!el) return;
      const colCut = Math.max(0, Math.min(1, (prog - idx * 0.22) / 0.42));
      const liftY = -colCut * (28 + idx * 8);
      const liftX = colCut * (idx === 0 ? -12 : idx === 2 ? 14 : 4);
      const rot = colCut * (idx === 0 ? -14 : idx === 1 ? -8 : 12);
      el.style.transform = `translate3d(${liftX}px, ${liftY}px, 0) rotate(${rot}deg)`;
    });
    if (boxRef.current) {
      boxRef.current.style.transform = `rotate(${-prog * 3.5}deg) scale(${1 + prog * 0.03})`;
    }
    if (seamGlowRef.current) {
      seamGlowRef.current.style.opacity = String(Math.min(1, prog * 1.45));
    }
  }, []);

  const commitRip = useCallback(() => {
    if (dragStateRef.current.committed) return;
    dragStateRef.current.committed = true;
    dragStateRef.current.active = false;
    setRipProgress(1);
    onEnergyChange(1);
    setPhase('erupting');
    holidayAudio.playBigRip();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([25, 40, 60]);
    }

    const rect = boxRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height * 0.35 : window.innerHeight * 0.45;
    fireworksRef.current?.burst({ kind: 'rip', x: cx, y: cy });

    const strips = [strip0Ref.current, strip1Ref.current, strip2Ref.current];
    strips.forEach((el, idx) => {
      if (!el || typeof el.animate !== 'function') return;
      el.animate(
        [
          { transform: el.style.transform || 'translate3d(0,0,0)', opacity: 1 },
          {
            transform: `translate3d(${(idx - 1) * 95}px, -195px, 0) rotate(${(idx - 1) * 44}deg) scale(0.85)`,
            opacity: 0,
          },
        ],
        {
          duration: 500,
          delay: idx * 65,
          easing: 'cubic-bezier(0.16, 0.9, 0.24, 1)',
          fill: 'forwards',
        },
      );
    });

    window.setTimeout(() => {
      setPhase('flipping');
      holidayAudio.playCardFlip();
    }, 560);

    window.setTimeout(() => {
      setPhase('revealed');
      onMarkOpened(gift.id);
      onEnergyChange(0.35);
      holidayAudio.playGrandReveal();
      fireworksRef.current?.burst({
        kind: 'reveal',
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.42,
      });
    }, 1480);
  }, [fireworksRef, gift.id, onEnergyChange, onMarkOpened]);

  const handleIceSmash = useCallback(
    (clientX?: number, clientY?: number) => {
      if (phase !== 'hitting') return;
      holidayAudio.unlock();

      const nextHits = hits + 1;
      const isFinalShatter = nextHits >= gift.hitsRequired;
      setHits(nextHits);
      setHitDir((d) => -d);
      setHitPulseKey((k) => k + 1);
      setCometKey((k) => k + 1);
      setStageShake(true);
      window.setTimeout(() => setStageShake(false), isFinalShatter ? 260 : 180);

      const reaction =
        gift.hitReactions[Math.min(gift.hitReactions.length - 1, nextHits - 1)] ?? 'CRACK!';
      setReactionText(reaction);

      holidayAudio.playIceHit(nextHits, gift.hitsRequired);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(isFinalShatter ? [25, 35, 50] : 16);
      }

      const rect = boxRef.current?.getBoundingClientRect();
      const bx = clientX ?? (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
      const by = clientY ?? (rect ? rect.top + rect.height / 2 : window.innerHeight * 0.46);

      fireworksRef.current?.burst({ kind: isFinalShatter ? 'shatter' : 'ice', x: bx, y: by });

      const impactWords = ['CRACK! ❄️', 'SMASH! 🧊', 'SNAP! 💎', 'BOOM! ☄️', 'SHATTER! ✨'];
      setFloatingPop({
        id: Date.now() + nextHits,
        text: impactWords[(nextHits - 1) % impactWords.length],
        x: bx - (rect?.left ?? 0),
        y: by - (rect?.top ?? 0),
      });

      onEnergyChange(Math.min(0.9, (nextHits / gift.hitsRequired) * 0.85));

      if (isFinalShatter) {
        window.setTimeout(() => {
          setPhase('ripping');
        }, 420);
      }
    },
    [fireworksRef, gift.hitReactions, gift.hitsRequired, hits, onEnergyChange, phase],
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

  const handleRipPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== 'ripping' || dragStateRef.current.committed) return;
    holidayAudio.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = performance.now();
    dragStateRef.current.active = true;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastTime = now;
    dragStateRef.current.velocity = 0;
  };

  const handleRipPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.committed || phase !== 'ripping') return;

    const trackWidth = Math.max(180, ripTrackRef.current?.clientWidth ?? 260);
    const dx = Math.max(0, e.clientX - st.startX);
    const prog = Math.max(0, Math.min(1, dx / (trackWidth * 0.78)));

    const now = performance.now();
    const dt = Math.max(1, now - st.lastTime);
    st.velocity = ((e.clientX - st.lastX) / dt) * 1000;
    st.lastX = e.clientX;
    st.lastTime = now;
    st.progress = prog;

    applyStripVisuals(prog);
    setRipProgress(prog);
    onEnergyChange(0.7 + prog * 0.3);

    NOTCHES.forEach((threshold, idx) => {
      if (prog >= threshold && !st.notchesFired[idx]) {
        st.notchesFired[idx] = true;
        holidayAudio.playTearNotch(idx);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate?.(10);
        }
      }
    });

    if (prog >= 0.62) {
      commitRip();
    }
  };

  const handleRipPointerUp = () => {
    const st = dragStateRef.current;
    if (!st.active || st.committed) return;
    st.active = false;

    if (st.progress >= 0.52 || (st.velocity >= 340 && st.progress >= 0.28)) {
      commitRip();
      return;
    }

    holidayAudio.playUiTap();
    st.progress = 0;
    st.notchesFired = [false, false, false];
    setRipProgress(0);
    applyStripVisuals(0);
  };

  const iceRemainingPct = Math.max(0, Math.round(((gift.hitsRequired - hits) / gift.hitsRequired) * 100));

  return (
    <section
      className={`unwrap-shell ${stageShake ? 'is-shaking' : ''}`}
      aria-label={`Unwrapping ${gift.boxTagline}`}
    >
      <div className="unwrap-top-bar">
        <button
          type="button"
          className="back-pill"
          onClick={() => {
            holidayAudio.playUiTap();
            onBackToTree();
          }}
        >
          <ArrowLeft size={16} />
          <span>Ice Valley</span>
        </button>

        <span className="stage-box-code">{gift.boxCode}</span>
      </div>

      {/* PHASE 1: BREAK THE ICE (SNOWBALL SMASHES) */}
      {phase === 'hitting' && (
        <div className="box-stage">
          <div className="reaction-banner" key={reactionText}>
            <span>{reactionText}</span>
          </div>

          <div className="present-arena">
            {/* Streaking Magical Snowball Comet flying into the ice block on every hit! */}
            {cometKey > 0 && (
              <div key={cometKey} className="snowball-comet-fx" aria-hidden="true">
                <span className="comet-core" />
              </div>
            )}

            <div
              ref={boxRef}
              key={hitPulseKey}
              className={`ice-hit-target ${hits > 0 ? 'has-impact' : ''}`}
              style={{ ['--hit-dir' as string]: String(hitDir) }}
              role="button"
              tabIndex={0}
              aria-label={`Throw snowball at ice block (${hits} of ${gift.hitsRequired} hits)`}
              onClick={(e) => handleIceSmash(e.clientX, e.clientY)}
            >
              {floatingPop && (
                <span
                  key={floatingPop.id}
                  className="floating-impact-word"
                  style={{
                    left: `${Math.max(36, Math.min(240, floatingPop.x))}px`,
                    top: `${Math.max(12, Math.min(180, floatingPop.y - 20))}px`,
                  }}
                >
                  {floatingPop.text}
                </span>
              )}

              <IceCubePresent
                theme={gift.wrapTheme}
                cracks={hits}
                size="lg"
                tagName={greeting.displayName.split(' ')[0]}
                frozen
              />
            </div>
          </div>

          <div className="hit-controls">
            {/* Reference-style Glowing Cyan Ice Integrity Meter */}
            <div className="ice-meter-block">
              <div className="ice-meter-track">
                <div
                  className="ice-meter-fill"
                  style={{ width: `${Math.max(4, iceRemainingPct)}%` }}
                />
              </div>
              <span className="ice-meter-badge">
                Ice Block Strength: <strong>{iceRemainingPct}%</strong>
              </span>
            </div>

            <button
              type="button"
              className="btn-3d btn-3d-ice whack-btn"
              onClick={() => handleIceSmash()}
            >
              <span className="btn-gleam" aria-hidden="true" />
              <Snowflake size={20} />
              <span>
                {hits === 0
                  ? 'Throw a Snowball! Break the Ice!'
                  : `${gift.hitsRequired - hits} More ${gift.hitsRequired - hits === 1 ? 'Smash' : 'Smashes'} to Shatter!`}
              </span>
            </button>

            <p className="control-micro-hint">
              Tap the ice block, press the button, or mash <kbd>Space</kbd>
            </p>
          </div>
        </div>
      )}

      {/* PHASE 2 & 3: FREED PRESENT — PACKHUB 3-STRIP RIP-OPEN FINISHER */}
      {(phase === 'ripping' || phase === 'erupting') && (
        <div className="box-stage">
          <div className="reaction-banner is-gold" key={reactionText}>
            <span>{reactionText}</span>
          </div>

          <div className="present-arena">
            <div
              className={`present-halo theme-${gift.wrapTheme}`}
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

            <div
              ref={boxRef}
              className={`present-box theme-${gift.wrapTheme} phase-${phase}`}
            >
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
                <div className="present-foil-sweep" aria-hidden="true" />
                <span className="present-ribbon-v" aria-hidden="true" />
                <span className="present-ribbon-h" aria-hidden="true" />

                <div className="present-tag">
                  <span className="ptag-hole" aria-hidden="true" />
                  <span className="ptag-to">TO: {greeting.displayName}</span>
                  <span className="ptag-from">FROM: MICHAEL &amp; MACKENZIE</span>
                </div>
              </div>

              <span className="pfg-sp pfg-sp-1" aria-hidden="true" />
              <span className="pfg-sp pfg-sp-2" aria-hidden="true" />
            </div>
          </div>

          {phase === 'ripping' && (
            <div className="rip-controls">
              <div className="rip-header-note">
                <Scissors size={16} />
                <span>{gift.ripPrompt}</span>
              </div>

              <div
                ref={ripTrackRef}
                className="rip-track"
                onPointerDown={handleRipPointerDown}
                onPointerMove={handleRipPointerMove}
                onPointerUp={handleRipPointerUp}
                onPointerCancel={handleRipPointerUp}
                role="slider"
                aria-label="Slide right to rip open the present"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(ripProgress * 100)}
                tabIndex={0}
              >
                <div
                  className="rip-track-fill"
                  style={{ width: `${Math.max(12, ripProgress * 100)}%` }}
                />
                <span className="rip-track-label">
                  {ripProgress > 0.35 ? 'KEEP RIPPING! ✨' : 'SLIDE TO RIP OPEN →'}
                </span>
                <div
                  className="rip-thumb"
                  style={{
                    left: `calc(${Math.min(84, ripProgress * 84)}% + 4px)`,
                  }}
                >
                  <Scissors size={18} />
                </div>
              </div>

              <button
                type="button"
                className="btn-3d btn-3d-gold rip-instant-btn"
                onClick={() => commitRip()}
              >
                <span className="btn-gleam" aria-hidden="true" />
                <Sparkles size={18} />
                <span>Or Tap to Rip Open!</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* PHASE 4: POLAR EXPRESS 3D METALLIC CARD FLIP */}
      {phase === 'flipping' && (
        <div className="flip-stage" aria-live="polite">
          <div className="flip-glow-aura" aria-hidden="true" />
          <div className="flip-scene">
            <div className="flip-card-3d">
              <div className="flip-face flip-back">
                <div className="flip-holo-sweep" />
                <Sparkles size={44} />
                <span className="flip-back-label">BELIEVE</span>
                <span className="flip-back-sub">NORTH POLE EXPRESS · SPECIAL DELIVERY</span>
              </div>
              <div className="flip-face flip-front">
                <img src={gift.imagePath} alt={gift.imageAlt} className="flip-front-img" />
                <div className="flip-front-caption">
                  <span>{gift.brand}</span>
                  <strong>{gift.title}</strong>
                </div>
              </div>
            </div>
          </div>
          <p className="flip-caption-pulse">Unwrapping your North Pole surprise...</p>
        </div>
      )}

      {/* PHASE 5: SNOW-CAPPED FROSTED REVEAL CARD */}
      {phase === 'revealed' && (
        <div className="reveal-stage">
          <article className="reveal-card frost-panel">
            <div className="panel-snow-trim" aria-hidden="true" />
            <div className="reveal-holo-rim" aria-hidden="true" />

            <div className="reveal-hero-grid">
              <div className="reveal-media-col">
                <div className="reveal-image-frame">
                  <div className="reveal-foil-shimmer" aria-hidden="true" />
                  <img
                    src={gift.imagePath}
                    alt={gift.imageAlt}
                    className="reveal-product-img"
                  />
                  <span className="reveal-pill-badge">{gift.badgeText}</span>
                </div>
              </div>

              <div className="reveal-copy-col">
                <div className="reveal-kicker-row">
                  <span className="reveal-brand-tag">{gift.brand}</span>
                  <span className="reveal-shipped-tag">❄️ Freed from the Ice · Shipped to your door!</span>
                </div>

                <h1 className="reveal-title">{gift.title}</h1>
                <p className="reveal-model">{gift.model}</p>
                <p className="reveal-tagline">{gift.shortTagline}</p>

                <ul className="reveal-highlights">
                  {gift.highlights.map((item) => (
                    <li key={item}>
                      <Sparkles size={14} className="highlight-star" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <blockquote className="reveal-personal-note">
                  <p>&ldquo;{gift.personalNote(greeting.displayName)}&rdquo;</p>
                  <footer>— Love, Michael &amp; Mackenzie 🎄❄️</footer>
                </blockquote>
              </div>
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
                <span>
                  {hasAnotherUnopened ? `Smash ${nextGiftLabel}` : 'Open Your Christmas Card'}
                </span>
                <ArrowRight size={18} />
              </button>

              <div className="reveal-secondary-row">
                <a
                  href={gift.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="secondary-glass-btn"
                >
                  <span>View on Amazon</span>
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
                  <span>More Fireworks!</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
