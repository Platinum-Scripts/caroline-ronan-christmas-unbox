import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  PartyPopper,
  Sparkles,
} from 'lucide-react';
import type { GiftSpec } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';
import type { FireworksHandle } from './FireworksCanvas';
import { FrostWindowScratch } from './FrostWindowScratch';

interface UnwrapStageProps {
  gift: GiftSpec;
  alreadyOpened: boolean;
  hasAnotherUnopened: boolean;
  nextGiftLabel: string;
  fireworksRef: React.RefObject<FireworksHandle | null>;
  onEnergyChange: (energy: number) => void;
  onMarkOpened: (giftId: string) => void;
  onBackToTree: () => void;
  onGoNext: () => void;
}

export function UnwrapStage({
  gift,
  alreadyOpened,
  hasAnotherUnopened,
  nextGiftLabel,
  fireworksRef,
  onEnergyChange,
  onMarkOpened,
  onBackToTree,
  onGoNext,
}: UnwrapStageProps) {
  const [wipePct, setWipePct] = useState(alreadyOpened ? 100 : 0);
  const [revealed, setRevealed] = useState(alreadyOpened);

  useEffect(() => {
    setWipePct(alreadyOpened ? 100 : 0);
    setRevealed(alreadyOpened);
    onEnergyChange(0);
  }, [gift.id, alreadyOpened, onEnergyChange]);

  useEffect(() => {
    return () => onEnergyChange(0);
  }, [onEnergyChange]);

  const handleProgress = useCallback(
    (pct: number) => {
      setWipePct(pct);
      onEnergyChange(Math.min(0.8, pct / 100));
    },
    [onEnergyChange],
  );

  const handleWipePoint = useCallback(
    (x: number, y: number) => {
      fireworksRef.current?.burst({ kind: 'ice', x, y });
    },
    [fireworksRef],
  );

  const handleRevealComplete = useCallback(() => {
    setRevealed((prev) => {
      if (prev) return prev;
      onMarkOpened(gift.id);
      onEnergyChange(0.3);
      holidayAudio.playGrandReveal();
      fireworksRef.current?.burst({
        kind: 'reveal',
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.42,
      });
      return true;
    });
  }, [fireworksRef, gift.id, onEnergyChange, onMarkOpened]);

  const visualPct = revealed ? 100 : Math.min(100, Math.round((wipePct / 54) * 100));

  return (
    <section className="unwrap-shell" aria-label={`Window reveal for ${gift.label}`}>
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
          <span>Back</span>
        </button>

        <span className="stage-box-code">Window #{gift.order} · {gift.label}</span>
      </div>

      <article className="window-reveal-card frost-panel">
        {/* Cozy Snowy House Window with Interactive Scratch-Off Frost */}
        <FrostWindowScratch
          key={gift.id}
          imagePath={gift.imagePath}
          imageAlt={gift.imageAlt}
          giftTitle={gift.title}
          isRevealed={revealed}
          onProgressChange={handleProgress}
          onWipePoint={handleWipePoint}
          onRevealComplete={handleRevealComplete}
        />

        {!revealed ? (
          <div className="scratch-footer-controls">
            <div className="ice-meter-block">
              <div className="ice-meter-track">
                <div
                  className="ice-meter-fill"
                  style={{ width: `${Math.max(4, visualPct)}%` }}
                />
              </div>
              <span className="ice-meter-badge">
                {visualPct < 10
                  ? 'Rub the frosted glass to clear the snow! ❄️'
                  : visualPct < 60
                    ? `Keep wiping! (${visualPct}% cleared)`
                    : `Almost clear — peek inside! (${visualPct}%)`}
              </span>
            </div>

            <button
              type="button"
              className="ghost-link-btn clear-fast-btn"
              onClick={() => {
                holidayAudio.unlock();
                handleRevealComplete();
              }}
            >
              <Sparkles size={14} />
              <span>Melt remaining snow</span>
            </button>
          </div>
        ) : (
          <div className="revealed-panel-body">
            <div className="reveal-copy-center">
              <h1 className="reveal-title">{gift.title}</h1>
              <p className="reveal-subtitle">{gift.subtitle}</p>
              <p className="reveal-from-line">
                Merry Christmas, <strong>Caroline &amp; Ronan!</strong> — Love, Michael &amp; Mackenzie 🎄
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
                <span>{hasAnotherUnopened ? `Peek at ${nextGiftLabel}` : 'See Both Gifts 🎄'}</span>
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
          </div>
        )}
      </article>
    </section>
  );
}
