import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { GIFTS, type GiftSpec, type GreetingProfile } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';
import { IceCubePresent } from './IceCubePresent';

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
  const pct = Math.round((openedCount / GIFTS.length) * 100);

  return (
    <section className="vault-shell" aria-label="Frozen Christmas gifts">
      <header className="vault-header">
        <div className="vault-title-row">
          <h1 className="vault-title">{greeting.headline}</h1>
          <button
            type="button"
            className="switch-name-pill"
            onClick={() => {
              holidayAudio.playUiTap();
              onChangeName();
            }}
          >
            Switch Name
          </button>
        </div>
        <p className="vault-subline">Tap a frozen gift to smash the ice and reveal it!</p>
      </header>

      {allOpened && (
        <div className="finale-banner frost-panel">
          <span className="finale-banner-title">🎉 Both Gifts Revealed!</span>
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
                <span className="slot-code">{gift.label}</span>
                {isOpened ? (
                  <span className="slot-status-badge is-done">
                    <CheckCircle2 size={13} />
                    Opened
                  </span>
                ) : (
                  <span className="slot-status-badge">❄️ Frozen</span>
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
                  <div className="vault-ice-pedestal">
                    <IceCubePresent theme={gift.wrapTheme} size="md" frozen />
                  </div>
                  <div className="slot-cta-pill">
                    <span>Smash Ice &amp; Reveal</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="ice-meter-footer" aria-label={`Unwrapping progress ${pct}%`}>
        <div className="ice-meter-track">
          <div className="ice-meter-fill" style={{ width: `${Math.max(8, pct)}%` }} />
        </div>
        <div className="ice-meter-pill-row">
          <span className="ice-meter-badge">
            <strong>{openedCount} / {GIFTS.length}</strong> Gifts Opened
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
              <span>Play Again</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
