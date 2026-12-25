import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Ticket } from 'lucide-react';
import { GIFTS, type GiftSpec, type GreetingProfile } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';
import { BreakTheIceLogo } from './BreakTheIceLogo';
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
    <section className="vault-shell" aria-label="Frozen presents in the North Pole valley">
      <header className="vault-header">
        <BreakTheIceLogo compact />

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
            <Ticket size={14} className="ticket-icon-gold" />
            <span>Ticket:</span>
            <strong>{greeting.tagLabel}</strong>
            <span className="tag-switch">Switch</span>
          </button>

          <span className="ticket-code-pill">{greeting.ticketNumber}</span>
        </div>

        <h1 className="vault-title">{greeting.headline}</h1>
        <p className="vault-subline">{greeting.subline}</p>
      </header>

      {allOpened && (
        <div className="finale-banner frost-panel">
          <div className="finale-banner-text">
            <span className="finale-banner-kicker">✨ ALL ICE BLOCKS SHATTERED!</span>
            <h2>Ready for your Merry Christmas Movie Card?</h2>
          </div>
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
            <span>Open Christmas Card</span>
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
              <div className="panel-snow-trim" aria-hidden="true" />
              <div className="slot-foil-sheen" aria-hidden="true" />

              <div className="slot-top-meta">
                <span className="slot-code">{gift.boxCode}</span>
                {isOpened ? (
                  <span className="slot-status-badge is-done">
                    <CheckCircle2 size={13} />
                    Shattered!
                  </span>
                ) : (
                  <span className="slot-status-badge">❄️ Frozen Solid</span>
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
                  <div className="vault-ice-pedestal">
                    <IceCubePresent
                      theme={gift.wrapTheme}
                      size="md"
                      tagName={greeting.displayName.split(' ')[0]}
                      frozen
                    />
                  </div>

                  <div className="slot-wrapped-copy">
                    <h3>{gift.boxTagline}</h3>
                    <p>{gift.boxClue}</p>
                  </div>

                  <div className="slot-cta-pill">
                    <span>Smash This Ice Block!</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Reference-Inspired Glowing Cyan Progress Meter Bar */}
      <div className="ice-meter-footer" aria-label={`Unwrapping progress ${pct}%`}>
        <div className="ice-meter-track">
          <div className="ice-meter-fill" style={{ width: `${Math.max(8, pct)}%` }} />
        </div>
        <div className="ice-meter-pill-row">
          <span className="ice-meter-badge">
            Ice Broken: <strong>{pct}%</strong> ({openedCount} / {GIFTS.length} Gifts)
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
              <span>Re-freeze both gifts</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
