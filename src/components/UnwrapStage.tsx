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
  Hand,
  PartyPopper,
  Scissors,
  Sparkles,
} from 'lucide-react';
import type { GiftSpec, GreetingProfile } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';
import type { FireworksHandle } from './FireworksCanvas';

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
  const [reactionText, setReactionText] = useState(gift.boxClue);
  const [ripProgress, setRipProgress] = useState(0);
  const [floatingPop, setFloatingPop] = useState<{ id: number; text: string; x: number; y: number } | null>(null);
  const [stageShake, setStageShake] = useState(false);

  // Refs for PackHub-style zero-rerender direct DOM drag loop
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

  // Reset cleanly if gift changes
  useEffect(() => {
    setPhase(alreadyOpened ? 'revealed' : 'hitting');
    setHits(0);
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

    // Launch the 3 hinged paper strips with PackHub stagger
    const strips = [strip0Ref.current, strip1Ref.current, strip2Ref.current];
    strips.forEach((el, idx) => {
      if (!el || typeof el.animate !== 'function') return;
      el.animate(
        [
          { transform: el.style.transform || 'translate3d(0,0,0)', opacity: 1 },
          {
            transform: `translate3d(${(idx - 1) * 95}px, -190px, 0) rotate(${(idx - 1) * 44}deg) scale(0.85)`,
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

    // Phase progression synced to single clock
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

  const handleBoxHit = useCallback(
    (clientX?: number, clientY?: number) => {
      if (phase !== 'hitting') return;
      holidayAudio.unlock();

      const nextHits = hits + 1;
      setHits(nextHits);
      setHitDir((d) => -d);
      setHitPulseKey((k) => k + 1);
      setStageShake(true);
      window.setTimeout(() => setStageShake(false), 180);

      const reaction =
        gift.hitReactions[Math.min(gift.hitReactions.length - 1, nextHits - 1)] ?? 'THWACK!';
      setReactionText(reaction);

      holidayAudio.playBoxHit(nextHits, gift.hitsRequired);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(nextHits >= gift.hitsRequired ? [18, 30, 32] : 14);
      }

      const rect = boxRef.current?.getBoundingClientRect();
      const bx = clientX ?? (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
      const by = clientY ?? (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);

      fireworksRef.current?.burst({ kind: 'hit', x: bx, y: by });

      const impactWords = ['WHACK!', 'THWACK!', 'CRACK!', 'POW!', 'POP!'];
      setFloatingPop({
        id: Date.now() + nextHits,
        text: impactWords[(nextHits - 1) % impactWords.length],
        x: bx - (rect?.left ?? 0),
        y: by - (rect?.top ?? 0),
      });

      const energyLevel = Math.min(0.85, (nextHits / gift.hitsRequired) * 0.78);
      onEnergyChange(energyLevel);

      if (nextHits >= gift.hitsRequired) {
        window.setTimeout(() => {
          setPhase('ripping');
        }, 320);
      }
    },
    [fireworksRef, gift.hitReactions, gift.hitsRequired, hits, onEnergyChange, phase],
  );

  // Keyboard support (Space / Enter to whack or rip!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (phase === 'hitting') {
          e.preventDefault();
          handleBoxHit();
        } else if (phase === 'ripping') {
          e.preventDefault();
          commitRip();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleBoxHit, commitRip]);

  // PackHub-inspired Pointer Drag Rip Handler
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

    // Playful snap-back + nudge sound if they didn't pull far enough
    holidayAudio.playUiTap();
    st.progress = 0;
    st.notchesFired = [false, false, false];
    setRipProgress(0);
    applyStripVisuals(0);
  };

  const damagePct = Math.min(1, hits / gift.hitsRequired);

  return (
    <section className={`unwrap-shell ${stageShake ? 'is-shaking' : ''}`} aria-label={`Unwrapping ${gift.boxTagline}`}>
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
          <span>Under the Tree</span>
        </button>

        <span className="stage-box-code">{gift.boxCode}</span>
      </div>

      {/* PHASE 1–3: THE INTERACTIVE PRESENT BOX */}
      {(phase === 'hitting' || phase === 'ripping' || phase === 'erupting') && (
        <div className="box-stage">
          <div className="reaction-banner" key={reactionText}>
            <span>{reactionText}</span>
          </div>

          <div className="present-arena">
            {/* Breathing festive halo behind present */}
            <div
              className={`present-halo theme-${gift.wrapTheme}`}
              style={{
                opacity: 0.45 + damagePct * 0.45 + ripProgress * 0.3,
                transform: `scale(${0.92 + damagePct * 0.16 + ripProgress * 0.2})`,
              }}
              aria-hidden="true"
            />

            {/* Light burst & upward light fan on eruption */}
            {phase === 'erupting' && (
              <>
                <div className="eruption-burst" aria-hidden="true" />
                <div className="eruption-fan" aria-hidden="true" />
              </>
            )}

            {/* Interactive 3D-Styled Present Box */}
            <div
              ref={boxRef}
              key={hitPulseKey}
              className={`present-box theme-${gift.wrapTheme} phase-${phase} ${hits > 0 ? 'has-impact' : ''}`}
              style={{
                ['--hit-dir' as string]: String(hitDir),
                ['--damage' as string]: String(damagePct),
              }}
              role={phase === 'hitting' ? 'button' : undefined}
              tabIndex={phase === 'hitting' ? 0 : -1}
              aria-label={
                phase === 'hitting'
                  ? `Hit the gift box (${hits} of ${gift.hitsRequired} hits)`
                  : 'Gift box ready to rip open'
              }
              onClick={(e) => {
                if (phase === 'hitting') {
                  handleBoxHit(e.clientX, e.clientY);
                }
              }}
            >
              {/* Floating WHACK / POW comic burst */}
              {floatingPop && phase === 'hitting' && (
                <span
                  key={floatingPop.id}
                  className="floating-impact-word"
                  style={{
                    left: `${Math.max(24, Math.min(220, floatingPop.x))}px`,
                    top: `${Math.max(10, Math.min(180, floatingPop.y - 20))}px`,
                  }}
                >
                  {floatingPop.text}
                </span>
              )}

              {/* Silk Bow on Top (flings loose as hits rise!) */}
              <div
                className={`present-bow ${hits >= 3 ? 'is-loose' : ''} ${phase !== 'hitting' ? 'is-popped' : ''}`}
                aria-hidden="true"
              >
                <span className="p-bow-loop p-bow-left" />
                <span className="p-bow-loop p-bow-right" />
                <span className="p-bow-tail p-tail-left" />
                <span className="p-bow-tail p-tail-right" />
                <span className="p-bow-knot" />
              </div>

              {/* TOP LID — Split into 3 PackHub Hinged Rip Strips! */}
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

              {/* Glowing Golden Tear Seam (illuminates during hits & swipe!) */}
              <div
                ref={seamGlowRef}
                className="present-seam-glow"
                style={{ opacity: phase === 'hitting' ? damagePct * 0.55 : undefined }}
                aria-hidden="true"
              />

              {/* LOWER BOX BODY */}
              <div className="present-body">
                <div className="present-paper-pattern" aria-hidden="true" />
                <div className="present-foil-sweep" aria-hidden="true" />
                <span className="present-ribbon-v" aria-hidden="true" />
                <span className="present-ribbon-h" aria-hidden="true" />

                {/* Progressive Golden Light Cracks as they whack the box */}
                {hits >= 1 && <span className="box-crack crack-1" aria-hidden="true" />}
                {hits >= 2 && <span className="box-crack crack-2" aria-hidden="true" />}
                {hits >= 3 && <span className="box-crack crack-3" aria-hidden="true" />}
                {hits >= 4 && <span className="box-crack crack-4" aria-hidden="true" />}

                {/* Festive Gift Tag */}
                <div className="present-tag">
                  <span className="ptag-hole" aria-hidden="true" />
                  <span className="ptag-to">TO: {greeting.displayName}</span>
                  <span className="ptag-from">FROM: MICHAEL &amp; MACKENZIE</span>
                </div>
              </div>

              {/* 4-point CSS Star Twinkles */}
              <span className="pfg-sp pfg-sp-1" aria-hidden="true" />
              <span className="pfg-sp pfg-sp-2" aria-hidden="true" />
              <span className="pfg-sp pfg-sp-3" aria-hidden="true" />
            </div>
          </div>

          {/* CONTROLS BELOW THE BOX */}
          {phase === 'hitting' && (
            <div className="hit-controls">
              <div className="hit-pips" aria-label={`${hits} of ${gift.hitsRequired} hits`}>
                {Array.from({ length: gift.hitsRequired }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`hit-pip ${idx < hits ? 'is-filled' : ''}`}
                  />
                ))}
              </div>

              <button
                type="button"
                className="btn-3d btn-3d-crimson whack-btn"
                onClick={() => handleBoxHit()}
              >
                <span className="btn-gleam" aria-hidden="true" />
                <Hand size={19} />
                <span>
                  {hits === 0
                    ? 'Tap or Whack the Box!'
                    : `${gift.hitsRequired - hits} More ${gift.hitsRequired - hits === 1 ? 'Hit' : 'Hits'} to Crack the Seal!`}
                </span>
              </button>

              <p className="control-micro-hint">
                Tap the present, press the button, or mash <kbd>Space</kbd>
              </p>
            </div>
          )}

          {phase === 'ripping' && (
            <div className="rip-controls">
              <div className="rip-header-note">
                <Scissors size={16} />
                <span>{gift.ripPrompt}</span>
              </div>

              {/* PackHub-inspired Slide-to-Rip Track */}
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
                <Sparkles size={17} />
                <span>Or Tap to Rip Open!</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* PHASE 4: PACKHUB 3D EXTRUDED METALLIC CARD FLIP (SPINTEASE) */}
      {phase === 'flipping' && (
        <div className="flip-stage" aria-live="polite">
          <div className="flip-glow-aura" aria-hidden="true" />
          <div className="flip-scene">
            <div className="flip-card-3d">
              <div className="flip-face flip-back">
                <div className="flip-holo-sweep" />
                <Sparkles size={44} />
                <span className="flip-back-label">MERRY CHRISTMAS</span>
                <span className="flip-back-sub">FROM MICHAEL &amp; MACKENZIE</span>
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
          <p className="flip-caption-pulse">Unwrapping your surprise...</p>
        </div>
      )}

      {/* PHASE 5: CELEBRATORY REVEAL KEEPSAKE CARD */}
      {phase === 'revealed' && (
        <div className="reveal-stage">
          <article className="reveal-card glass-panel">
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
                  <span className="reveal-shipped-tag">📦 Shipped to your door!</span>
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
                  <footer>— Love, Michael &amp; Mackenzie 🎄</footer>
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
                <span>{hasAnotherUnopened ? `Unwrap ${nextGiftLabel}` : 'Open Your Christmas Card'}</span>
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
                  <span>More Confetti!</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
