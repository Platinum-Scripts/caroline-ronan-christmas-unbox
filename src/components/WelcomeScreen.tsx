import { ArrowRight } from 'lucide-react';
import { holidayAudio } from '../audio/holidayAudio';
import { BreakTheIceLogo } from './BreakTheIceLogo';
import { IceCubePresent } from './IceCubePresent';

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
      {/* Couple Christmas Tree Portrait + Frozen Ice Gift */}
      <div className="welcome-visual-stage">
        <div className="couple-snowglobe-frame">
          <img
            src="/images/caroline-ronan.jpg"
            alt="Caroline and Ronan in front of the Christmas tree"
            className="couple-snowglobe-img"
          />
          <span className="globe-glint" aria-hidden="true" />
        </div>

        <div className="welcome-cube-stage" aria-hidden="true">
          <IceCubePresent theme="crimson" size="sm" frozen />
        </div>
      </div>

      {/* Snow-Capped 3D Movie Title Plaque */}
      <BreakTheIceLogo />

      {/* Clean, Joyful Welcome Reveal Card */}
      <div className="welcome-card frost-panel">
        <h1 className="welcome-headline">
          Merry Christmas,
          <br />
          <span className="welcome-names-gold">Caroline &amp; Ronan!</span>
        </h1>
        <p className="welcome-from-line">
          Love, <strong>Michael &amp; Mackenzie</strong> 🎄❄️
        </p>

        <button
          type="button"
          className="btn-3d btn-3d-ice welcome-cta"
          onClick={handleStart}
        >
          <span className="btn-gleam" aria-hidden="true" />
          <span>Open Your Gifts!</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </section>
  );
}
