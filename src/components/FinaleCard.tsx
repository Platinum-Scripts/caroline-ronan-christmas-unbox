import { ExternalLink, PartyPopper, RotateCcw, Sparkles, ArrowLeft } from 'lucide-react';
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
    <section className="finale-shell" aria-label="Merry Christmas Finale Card">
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
          <span>Back to Gifts</span>
        </button>
        <span className="stage-box-code">MERRY CHRISTMAS · KEEPSAKE</span>
      </div>

      <article className="finale-card glass-panel">
        <div className="finale-header">
          <div className="welcome-badge">
            <Sparkles size={14} />
            <span>BOTH GIFTS REVEALED!</span>
          </div>
          <h1 className="finale-title">
            Merry Christmas,{' '}
            <span className="gold-gradient-text">Caroline &amp; Ronan!</span>
          </h1>
          <p className="finale-message">
            Sorry we couldn&apos;t wrap these in person since they shipped straight to your house — we hope
            smashing and ripping them open here was the next best thing! Wishing you two a cozy holiday
            filled with homemade ice cream, warm cookies, and the best kitchen adventures all year long.
          </p>
          <p className="finale-signature">
            Love always, <strong>Michael &amp; Mackenzie</strong> 🎄❤️
          </p>
        </div>

        <div className="finale-gifts-grid">
          {GIFTS.map((gift) => (
            <div key={gift.id} className="finale-gift-tile">
              <div className="finale-tile-img-wrap">
                <img src={gift.imagePath} alt={gift.imageAlt} className="finale-tile-img" />
              </div>
              <div className="finale-tile-body">
                <span className="slot-brand">{gift.brand}</span>
                <h3>{gift.title}</h3>
                <p>{gift.model}</p>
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
                x: window.innerWidth * 0.3,
                y: window.innerHeight * 0.4,
              });
              window.setTimeout(() => {
                fireworksRef.current?.burst({
                  kind: 'reveal',
                  x: window.innerWidth * 0.7,
                  y: window.innerHeight * 0.4,
                });
              }, 220);
            }}
          >
            <span className="btn-gleam" aria-hidden="true" />
            <PartyPopper size={18} />
            <span>Fire Christmas Fireworks!</span>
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
            <span>Re-Wrap &amp; Play Again ({greeting.displayName})</span>
          </button>
        </div>
      </article>
    </section>
  );
}
