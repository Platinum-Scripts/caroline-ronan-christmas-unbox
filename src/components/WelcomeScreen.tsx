import { ArrowRight } from 'lucide-react';
import { holidayAudio } from '../audio/holidayAudio';
import { BreakTheIceLogo } from './BreakTheIceLogo';

interface WelcomeScreenProps {
  onEnter: () => void;
}

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const handleStart = () => {
    holidayAudio.unlock();
    holidayAudio.playConfettiPop();
    onEnter();
  };

  return (
    <section className="welcome-shell" aria-label="Merry Christmas Caroline and Ronan">
      {/* Couple Christmas Tree Portrait + Cozy Frosted Window Preview */}
      <div className="welcome-visual-stage">
        <div className="couple-snowglobe-frame">
          <img
            src="/images/caroline-ronan.jpg"
            alt="Caroline and Ronan in front of the Christmas tree"
            className="couple-snowglobe-img"
          />
          <span className="globe-glint" aria-hidden="true" />
        </div>

        {/* Mini Frosted Cozy Cabin Window Icon */}
        <div className="welcome-mini-window" aria-hidden="true">
          <div className="mini-win-garland">
            <span className="mini-light l1" />
            <span className="mini-light l2" />
            <span className="mini-light l3" />
            <span className="mini-light l4" />
          </div>
          <div className="mini-win-glass">
            <span className="mini-win-glow" />
            <span className="mini-win-tree">🎄</span>
            <span className="mini-win-frost" />
            <span className="mini-win-bar-v" />
            <span className="mini-win-bar-h" />
          </div>
          <div className="mini-win-sill" />
        </div>
      </div>

      {/* Snow-Capped Holiday Title Plaque */}
      <BreakTheIceLogo />

      {/* Clean, Direct Welcome Card */}
      <div className="welcome-card frost-panel">
        <h1 className="welcome-headline">
          Merry Christmas,
          <br />
          <span className="welcome-names-gold">Caroline &amp; Ronan!</span>
        </h1>
        <p className="welcome-from-line">
          Wipe the snow off the window to peek at your gifts by the tree!
          <br />
          <strong>Love, Michael &amp; Mackenzie 🎄❄️</strong>
        </p>

        <button
          type="button"
          className="btn-3d btn-3d-ice welcome-cta"
          onClick={handleStart}
        >
          <span className="btn-gleam" aria-hidden="true" />
          <span>Peek in the Windows!</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </section>
  );
}
