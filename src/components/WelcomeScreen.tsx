import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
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
      {/* Compact Hero Duo: Caroline & Ronan's Christmas Tree Photo + Frozen Ice Gift */}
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

      {/* Clean, Minimal Name & Start Card */}
      <div className="welcome-card frost-panel">
        <p className="welcome-short-sub">
          Merry Christmas, <strong>Caroline &amp; Ronan!</strong>
          <span>From Michael &amp; Mackenzie 🎄</span>
        </p>

        <form className="welcome-form" onSubmit={handleSubmit}>
          <div className="liquid-chips" role="radiogroup" aria-label="Who is unwrapping">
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
                  <span aria-hidden="true">{preset.emoji}</span>
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            className="name-input"
            placeholder="Or type your name..."
            value={customName}
            maxLength={28}
            onChange={(e) => setCustomName(e.target.value)}
            aria-label="Type your name"
          />

          <button type="submit" className="btn-3d btn-3d-ice welcome-cta">
            <span className="btn-gleam" aria-hidden="true" />
            <span>Open Presents as {effectiveName}</span>
            <ArrowRight size={20} />
          </button>
        </form>
      </div>
    </section>
  );
}
