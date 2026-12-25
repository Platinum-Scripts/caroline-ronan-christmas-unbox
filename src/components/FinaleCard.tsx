import { ArrowLeft, ExternalLink, PartyPopper, RotateCcw } from 'lucide-react';
import { GIFTS, type GreetingProfile } from '../data/gifts';
import { holidayAudio } from '../audio/holidayAudio';
import type { FireworksHandle } from './FireworksCanvas';

interface FinaleCardProps {
  greeting: GreetingProfile;
  fireworksRef: React.RefObject<FireworksHandle | null>;
  onBackToTree: () => void;
  onReplayAll: () => void;
}

export function FinaleCard({
  greeting,
  fireworksRef,
  onBackToTree,
  onReplayAll,
}: FinaleCardProps) {
  return (
    <section className="finale-shell" aria-label="Merry Christmas Keepsake Card">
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
        <span className="stage-box-code">🎄 Merry Christmas</span>
      </div>

      <article className="finale-card frost-panel">
        <div className="finale-hero-header">
          <div className="finale-couple-frame">
            <img
              src="/images/caroline-ronan.jpg"
              alt="Caroline and Ronan in front of the Christmas tree"
              className="finale-couple-img"
            />
          </div>

          <div className="finale-hero-copy">
            <h1 className="finale-title">
              {greeting.headline}
            </h1>
            <p className="finale-signature">
              Hope you two love your gifts!
              <br />
              <strong>Love, Michael &amp; Mackenzie 🎄❄️❤️</strong>
            </p>
          </div>
        </div>

        <div className="finale-gifts-grid">
          {GIFTS.map((gift) => (
            <div key={gift.id} className="finale-gift-tile">
              <div className="finale-tile-img-wrap">
                <img src={gift.imagePath} alt={gift.imageAlt} className="finale-tile-img" />
              </div>
              <div className="finale-tile-body">
                <h3>{gift.title}</h3>
                <a
                  href={gift.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="finale-amazon-link"
                >
                  <span>View on Amazon</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="finale-actions">
          <button
            type="button"
            className="btn-3d btn-3d-gold"
            onClick={() => {
              holidayAudio.playGrandReveal();
              fireworksRef.current?.burst({
                kind: 'reveal',
                x: window.innerWidth * 0.35,
                y: window.innerHeight * 0.4,
              });
              window.setTimeout(() => {
                fireworksRef.current?.burst({
                  kind: 'shatter',
                  x: window.innerWidth * 0.65,
                  y: window.innerHeight * 0.4,
                });
              }, 200);
            }}
          >
            <span className="btn-gleam" aria-hidden="true" />
            <PartyPopper size={18} />
            <span>Fireworks!</span>
          </button>

          <button
            type="button"
            className="secondary-glass-btn"
            onClick={() => {
              holidayAudio.playUiTap();
              onReplayAll();
            }}
          >
            <RotateCcw size={15} />
            <span>Play Again</span>
          </button>
        </div>
      </article>
    </section>
  );
}
