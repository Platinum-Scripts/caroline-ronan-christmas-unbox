import { useState, type FormEvent } from 'react';
import { Gift, Sparkles, ArrowRight } from 'lucide-react';
import { holidayAudio } from '../audio/holidayAudio';

interface WelcomeScreenProps {
  initialName: string;
  onEnter: (name: string) => void;
}

const PRESETS = [
  { id: 'Caroline', label: 'Caroline', emoji: '🎄' },
  { id: 'Ronan', label: 'Ronan', emoji: '🎁' },
  { id: 'Caroline & Ronan', label: 'Both!', emoji: '✨' },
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
    <section className="welcome-shell" aria-label="Christmas Gift Arrival">
      <div className="welcome-card glass-panel">
        <div className="welcome-badge">
          <Sparkles size={14} />
          <span>NORTH POLE EXPRESS · DOORSTEP EDITION</span>
        </div>

        <div className="welcome-hero-icon" aria-hidden="true">
          <div className="welcome-orb-halo" />
          <div className="welcome-orb-box">
            <Gift size={40} strokeWidth={1.8} />
          </div>
          <span className="pfg-sp pfg-sp-1" />
          <span className="pfg-sp pfg-sp-2" />
          <span className="pfg-sp pfg-sp-3" />
        </div>

        <h1 className="welcome-title">
          Merry Christmas,
          <br />
          <span className="gold-gradient-text">Caroline &amp; Ronan!</span>
        </h1>

        <p className="welcome-copy">
          Since your gifts shipped straight to your house and we couldn&apos;t wrap them in person,{' '}
          <strong>Michael &amp; Mackenzie</strong> wrapped them right here instead.
        </p>

        <form className="welcome-form" onSubmit={handleSubmit}>
          <div className="welcome-label-row">
            <span className="field-kicker">WHO&apos;S UNWRAPPING FIRST?</span>
            <span className="field-hint">No login needed</span>
          </div>

          {/* PackHub-inspired Refractive Liquid Glass Capsule Switcher */}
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

          <div className="name-input-wrap">
            <input
              type="text"
              className="name-input"
              placeholder="Or type any name for the gift tag..."
              value={customName}
              maxLength={32}
              onChange={(e) => setCustomName(e.target.value)}
              aria-label="Custom name for gift tag"
            />
          </div>

          <button type="submit" className="btn-3d btn-3d-crimson welcome-cta">
            <span className="btn-gleam" aria-hidden="true" />
            <span>Step Under the Tree as {effectiveName}</span>
            <ArrowRight size={19} />
          </button>
        </form>

        <p className="welcome-footer-sign">
          With love &amp; virtual wrapping paper — <strong>Michael &amp; Mackenzie</strong> 🎄
        </p>
      </div>
    </section>
  );
}
