import { Gift, Sparkles, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { GIFTS, type GiftSpec, type GreetingProfile } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';

interface GiftVaultProps {
  greeting: GreetingProfile;
  openedIds: string[];
  onSelectGift: (gift: GiftSpec) => void;
  onOpenFinale: () => void;
  onChangeName: () => void;
  onResetAll: () => void;
}

export function GiftVault({
  greeting,
  openedIds,
  onSelectGift,
  onOpenFinale,
  onChangeName,
  onResetAll,
}: GiftVaultProps) {
  const openedCount = openedIds.length;
  const allOpened = openedCount >= GIFTS.length;

  return (
    <section className="vault-shell" aria-label="Presents under the tree">
      <header className="vault-header">
        <div className="vault-pill-row">
          <button
            type="button"
            className="tag-pill"
            onClick={() => {
              holidayAudio.playUiTap();
              onChangeName();
            }}
            title="Switch who is unwrapping"
          >
            <span>🏷️ Unwrapping as:</span>
            <strong>{greeting.tagLabel}</strong>
            <span className="tag-switch">Switch</span>
          </button>

          {/* PackHub-inspired Odometer Gift Counter */}
          <div className="odometer-pill" aria-label={`${openedCount} of ${GIFTS.length} gifts unwrapped`}>
            <Gift size={14} />
            <span className="odometer-window" aria-hidden="true">
              <span
                className="odometer-reel"
                style={{ transform: `translateY(-${openedCount}em)` }}
              >
                <span>0</span>
                <span>1</span>
                <span>2</span>
              </span>
            </span>
            <span className="odometer-total">/ {GIFTS.length} Unwrapped</span>
          </div>
        </div>

        <h1 className="vault-title">{greeting.headline}</h1>
        <p className="vault-subline">{greeting.subline}</p>
      </header>

      {allOpened && (
        <div className="finale-banner glass-panel">
          <div className="finale-banner-text">
            <span className="finale-banner-kicker">✨ ALL PRESENTS UNWRAPPED!</span>
            <h2>Ready for your Merry Christmas card?</h2>
          </div>
          <div className="finale-banner-actions">
            <button
              type="button"
              className="btn-3d btn-3d-gold"
              onClick={() => {
                holidayAudio.playConfettiPop();
                onOpenFinale();
              }}
            >
              <span className="btn-gleam" aria-hidden="true" />
              <Sparkles size={17} />
              <span>Open Christmas Card</span>
            </button>
          </div>
        </div>
      )}

      <div className="vault-grid">
        {GIFTS.map((gift) => {
          const isOpened = openedIds.includes(gift.id);
          return (
            <button
              key={gift.id}
              type="button"
              className={`gift-slot-card theme-${gift.wrapTheme} ${isOpened ? 'is-opened' : ''}`}
              onClick={() => {
                holidayAudio.playUiTap();
                onSelectGift(gift);
              }}
            >
              <div className="slot-foil-sheen" aria-hidden="true" />
              <span className="pfg-sp pfg-sp-1" aria-hidden="true" />
              <span className="pfg-sp pfg-sp-2" aria-hidden="true" />

              <div className="slot-top-meta">
                <span className="slot-code">{gift.boxCode}</span>
                {isOpened ? (
                  <span className="slot-status-badge is-done">
                    <CheckCircle2 size={13} />
                    Unwrapped
                  </span>
                ) : (
                  <span className="slot-status-badge">Ready to Rip</span>
                )}
              </div>

              {isOpened ? (
                <div className="slot-revealed-preview">
                  <div className="slot-thumb-frame">
                    <img src={gift.imagePath} alt={gift.imageAlt} className="slot-thumb-img" />
                  </div>
                  <div className="slot-revealed-info">
                    <span className="slot-brand">{gift.brand}</span>
                    <h3>{gift.title}</h3>
                    <span className="slot-action-link">
                      View Gift &amp; Details <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              ) : (
                <div className="slot-wrapped-preview">
                  <div className={`mini-present theme-${gift.wrapTheme}`} aria-hidden="true">
                    <div className="mini-present-halo" />
                    <div className="mini-present-bow">
                      <span className="bow-loop bow-left" />
                      <span className="bow-loop bow-right" />
                      <span className="bow-knot" />
                    </div>
                    <div className="mini-present-lid">
                      <span className="mini-ribbon-v" />
                    </div>
                    <div className="mini-present-body">
                      <span className="mini-ribbon-v" />
                      <span className="mini-ribbon-h" />
                      <span className="mini-gift-tag">
                        To: {greeting.displayName.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="slot-wrapped-copy">
                    <h3>{gift.boxTagline}</h3>
                    <p>{gift.boxClue}</p>
                  </div>

                  <div className="slot-cta-pill">
                    <span>Tap to Unwrap</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {openedCount > 0 && (
        <div className="vault-bottom-controls">
          <button
            type="button"
            className="ghost-link-btn"
            onClick={() => {
              holidayAudio.playUiTap();
              onResetAll();
            }}
          >
            <RotateCcw size={14} />
            <span>Re-wrap both presents</span>
          </button>
        </div>
      )}
    </section>
  );
}
