import { useState, type FormEvent } from 'react';
import { ArrowRight, Snowflake, Ticket } from 'lucide-react';
import { holidayAudio } from '../audio/holidayAudio';
import { BreakTheIceLogo } from './BreakTheIceLogo';
import { IceCubePresent } from './IceCubePresent';

interface WelcomeScreenProps {
  initialName: string;
  onEnter: (name: string) => void;
}

const PRESETS = [
  { id: 'Caroline', label: 'Caroline', emoji: '❄️' },
  { id: 'Ronan', label: 'Ronan', emoji: '⛄' },
  { id: 'Caroline & Ronan', label: 'Both!', emoji: '🎄' },
] as const;

export function WelcomeScreen({ initialName, onEnter }: WelcomeScreenProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>(initialName || 'Caroline');
  const [customName, setCustomName] = useState<string>('');

  const activeIndex = PRESETS.findIndex((p) => p.id === selectedPreset);
  const effectiveName = customName.trim() || selectedPreset || 'Caroline & Ronan';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    holidayAudio.unlock();
    holidayAudio.playConfettiPop();
    onEnter(effectiveName);
  };

  return (
    <section className="welcome-shell" aria-label="Break The Ice Christmas Arrival">
      {/* Iconic 3-Cube Frozen Wonderland Hero Stage (matching reference composition) */}
      <div className="welcome-hero-trio" aria-hidden="true">
        <div className="hero-comet-trail">
          <span className="hero-comet-orb" />
        </div>
        <div className="trio-side trio-left">
          <IceCubePresent theme="emerald" size="sm" frozen />
        </div>
        <div className="trio-center">
          <IceCubePresent theme="crimson" size="md" frozen />
        </div>
        <div className="trio-side trio-right">
          <IceCubePresent theme="emerald" size="sm" frozen />
        </div>
      </div>

      {/* Snow-Capped 3D Movie Title Plaque */}
      <BreakTheIceLogo />

      {/* Polar Express Frosted Ticket Card */}
      <div className="welcome-card frost-panel">
        <div className="panel-snow-trim" aria-hidden="true" />

        <div className="ticket-pill">
          <Ticket size={14} />
          <span>NORTH POLE EXPRESS · FOR CAROLINE &amp; RONAN</span>
        </div>

        <p className="welcome-copy">
          Amazon delivered your gifts straight to your porch before we could wrap them — so{' '}
          <strong>Michael &amp; Mackenzie</strong> froze them in North Pole ice blocks for you to
          smash open right here!
        </p>

        <form className="welcome-form" onSubmit={handleSubmit}>
          <div className="welcome-label-row">
            <span className="field-kicker">
              <Snowflake size={13} /> WHO&apos;S THROWING THE FIRST SNOWBALL?
            </span>
            <span className="field-hint">No login needed</span>
          </div>

          <div className="liquid-chips" role="radiogroup" aria-label="Choose who is unwrapping">
            {activeIndex >= 0 && !customName.trim() && (
              <div
                className="liquid-lens"
                style={{
                  width: `calc((100% - 8px) / ${PRESETS.length})`,
                  transform: `translateX(calc(${activeIndex} * 100%))`,
                }}
                aria-hidden="true"
              />
            )}
            {PRESETS.map((preset) => {
              const isSelected = !customName.trim() && selectedPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`liquid-chip ${isSelected ? 'is-active' : ''}`}
                  onClick={() => {
                    holidayAudio.playUiTap();
                    setSelectedPreset(preset.id);
                    setCustomName('');
                  }}
                >
                  <span className="chip-emoji" aria-hidden="true">
                    {preset.emoji}
                  </span>
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            className="name-input"
            placeholder="Or type any name for the Polar Express ticket..."
            value={customName}
            maxLength={32}
            onChange={(e) => setCustomName(e.target.value)}
            aria-label="Custom name for gift tag"
          />

          <button type="submit" className="btn-3d btn-3d-ice welcome-cta">
            <span className="btn-gleam" aria-hidden="true" />
            <span>All Aboard as {effectiveName}!</span>
            <ArrowRight size={20} />
          </button>
        </form>

        <p className="welcome-footer-sign">
          Merry Christmas with love — <strong>Michael &amp; Mackenzie</strong> 🎄❄️
        </p>
      </div>
    </section>
  );
}
