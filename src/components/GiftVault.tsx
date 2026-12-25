import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { GIFTS, type GiftSpec } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';

interface GiftVaultProps {
  openedIds: string[];
  onSelectGift: (gift: GiftSpec) => void;
  onOpenFinale: () => void;
  onResetAll: () => void;
}

export function GiftVault({
  openedIds,
  onSelectGift,
  onOpenFinale,
  onResetAll,
}: GiftVaultProps) {
  const openedCount = openedIds.length;
  const allOpened = openedCount >= GIFTS.length;
  const pct = Math.round((openedCount / GIFTS.length) * 100);

  return (
    <section className="vault-shell" aria-label="Frosted Christmas house windows">
      <header className="vault-header">
        <h1 className="vault-title">Merry Christmas, Caroline &amp; Ronan!</h1>
        <p className="vault-subline">Pick a frosted window and wipe the snow away to see what&apos;s by the tree!</p>
      </header>

      {allOpened && (
        <div className="finale-banner frost-panel">
          <span className="finale-banner-title">🎄 Both Gifts Revealed!</span>
          <button
            type="button"
            className="btn-3d btn-3d-gold"
            onClick={() => {
              holidayAudio.playConfettiPop();
              onOpenFinale();
            }}
          >
            <span className="btn-gleam" aria-hidden="true" />
            <Sparkles size={18} />
            <span>See Your Christmas Card</span>
          </button>
        </div>
      )}

      <div className="vault-grid">
        {GIFTS.map((gift) => {
          const isOpened = openedIds.includes(gift.id);
          return (
            <button
              key={gift.id}
              type="button"
              className={`gift-slot-card frost-panel theme-${gift.wrapTheme} ${isOpened ? 'is-opened' : ''}`}
              onClick={() => {
                holidayAudio.playUiTap();
                onSelectGift(gift);
              }}
            >
              <div className="slot-top-meta">
                <span className="slot-code">Window #{gift.order} · {gift.label}</span>
                {isOpened ? (
                  <span className="slot-status-badge is-done">
                    <CheckCircle2 size={13} />
                    Revealed
                  </span>
                ) : (
                  <span className="slot-status-badge">❄️ Frosted Over</span>
                )}
              </div>

              {isOpened ? (
                <div className="slot-revealed-preview">
                  <div className="slot-thumb-frame">
                    <img src={gift.imagePath} alt={gift.imageAlt} className="slot-thumb-img" />
                  </div>
                  <div className="slot-revealed-info">
                    <h3>{gift.title}</h3>
                    <span className="slot-action-link">
                      View Gift <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              ) : (
                <div className="slot-wrapped-preview">
                  {/* Cozy Frosted House Window Preview */}
                  <div className={`vault-window-preview theme-${gift.wrapTheme}`} aria-hidden="true">
                    <div className="vw-lights-bar">
                      <span className="vw-bulb b1" />
                      <span className="vw-bulb b2" />
                      <span className="vw-bulb b3" />
                      <span className="vw-bulb b4" />
                      <span className="vw-bulb b5" />
                    </div>
                    <div className="vw-glass-box">
                      <div className="vw-warm-glow" />
                      <div className="vw-tree-silhouette">🎄</div>
                      <div className="vw-gift-silhouette">🎁</div>
                      <div className="vw-frost-overlay" />
                      <span className="vw-mullion-v" />
                      <span className="vw-mullion-h" />
                      <span className="vw-snow-drift" />
                    </div>
                    <div className="vw-sill" />
                  </div>

                  <div className="slot-cta-pill">
                    <span>Wipe Away Snow</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="ice-meter-footer" aria-label={`Progress ${pct}%`}>
        <div className="ice-meter-track">
          <div className="ice-meter-fill" style={{ width: `${Math.max(8, pct)}%` }} />
        </div>
        <div className="ice-meter-pill-row">
          <span className="ice-meter-badge">
            <strong>{openedCount} / {GIFTS.length}</strong> Windows Cleared
          </span>
          {openedCount > 0 && (
            <button
              type="button"
              className="ghost-link-btn"
              onClick={() => {
                holidayAudio.playUiTap();
                onResetAll();
              }}
            >
              <RotateCcw size={14} />
              <span>Re-Frost Windows</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
