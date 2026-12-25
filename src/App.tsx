import { useCallback, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GIFTS, getGreetingForName, type GiftSpec } from './data/gifts';
import { holidayAudio } from './audio/holidayAudio';
import { NorthPoleScene } from './components/NorthPoleScene';
import { SnowCanvas } from './components/SnowCanvas';
import { FireworksCanvas, type FireworksHandle } from './components/FireworksCanvas';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GiftVault } from './components/GiftVault';
import { UnwrapStage } from './components/UnwrapStage';
import { FinaleCard } from './components/FinaleCard';

type ViewState =
  | { kind: 'welcome' }
  | { kind: 'vault' }
  | { kind: 'unwrap'; giftId: GiftSpec['id'] }
  | { kind: 'finale' };

const STORAGE_NAME_KEY = 'xmas_bti_name_v2';
const STORAGE_OPENED_KEY = 'xmas_bti_opened_v2';

function readStoredName(): string {
  try {
    return window.localStorage.getItem(STORAGE_NAME_KEY) || '';
  } catch {
    return '';
  }
}

function readStoredOpened(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_OPENED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [recipientName, setRecipientName] = useState<string>(() => readStoredName());
  const [openedIds, setOpenedIds] = useState<string[]>(() => readStoredOpened());
  const [view, setView] = useState<ViewState>(() => (readStoredName() ? { kind: 'vault' } : { kind: 'welcome' }));
  const [muted, setMuted] = useState<boolean>(() => holidayAudio.isMuted());
  const [stageEnergy, setStageEnergy] = useState<number>(0);

  const fireworksRef = useRef<FireworksHandle | null>(null);
  const greeting = useMemo(() => getGreetingForName(recipientName), [recipientName]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    holidayAudio.setMuted(next);
    if (!next) {
      holidayAudio.unlock();
      holidayAudio.playUiTap();
    }
  };

  const handleEnter = (name: string) => {
    setRecipientName(name);
    try {
      window.localStorage.setItem(STORAGE_NAME_KEY, name);
    } catch {
      // ignore
    }
    setView({ kind: 'vault' });
    fireworksRef.current?.burst({ kind: 'ice' });
  };

  const handleMarkOpened = useCallback((giftId: string) => {
    setOpenedIds((prev) => {
      if (prev.includes(giftId)) return prev;
      const next = [...prev, giftId];
      try {
        window.localStorage.setItem(STORAGE_OPENED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleResetAll = () => {
    setOpenedIds([]);
    try {
      window.localStorage.removeItem(STORAGE_OPENED_KEY);
    } catch {
      // ignore
    }
    setView({ kind: 'vault' });
  };

  const activeGift = useMemo(() => {
    if (view.kind !== 'unwrap') return null;
    return GIFTS.find((g) => g.id === view.giftId) ?? GIFTS[0];
  }, [view]);

  const nextUnopenedGift = useMemo(() => {
    if (!activeGift) return null;
    return GIFTS.find((g) => g.id !== activeGift.id && !openedIds.includes(g.id)) ?? null;
  }, [activeGift, openedIds]);

  const handleGoNextFromReveal = () => {
    if (nextUnopenedGift) {
      setView({ kind: 'unwrap', giftId: nextUnopenedGift.id });
    } else {
      setView({ kind: 'finale' });
      window.setTimeout(() => {
        holidayAudio.playGrandReveal();
        fireworksRef.current?.burst({ kind: 'reveal' });
      }, 120);
    }
  };

  return (
    <div className="app-stage">
      {/* Full-bleed Painted North Pole Mountains & Aurora Wonderland */}
      <NorthPoleScene />
      {/* Swirling Snowfall & Glacier Sparkle Canvas */}
      <SnowCanvas energy={stageEnergy} />
      {/* Flying Ice Shards, Fireworks & Confetti Canvas */}
      <FireworksCanvas ref={fireworksRef} />

      {/* Top Floating Brand + Audio Bar */}
      <header className="top-chrome">
        <button
          type="button"
          className="brand-mark"
          onClick={() => {
            holidayAudio.playUiTap();
            setView(recipientName ? { kind: 'vault' } : { kind: 'welcome' });
          }}
        >
          <span className="brand-tree" aria-hidden="true">
            ❄️
          </span>
          <span className="brand-text">
            <strong>Break The Ice</strong>
            <small>Michael &amp; Mackenzie → Caroline &amp; Ronan</small>
          </span>
        </button>

        <button
          type="button"
          className="audio-toggle-btn"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute festive sound effects' : 'Mute festive sound effects'}
          title={muted ? 'Sound Off — tap to turn on' : 'Sound On'}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          <span className="audio-toggle-label">{muted ? 'Muted' : 'Sound'}</span>
        </button>
      </header>

      <main className="main-stage-container">
        {view.kind === 'welcome' && (
          <WelcomeScreen initialName={recipientName} onEnter={handleEnter} />
        )}

        {view.kind === 'vault' && (
          <GiftVault
            greeting={greeting}
            openedIds={openedIds}
            onSelectGift={(gift) => setView({ kind: 'unwrap', giftId: gift.id })}
            onOpenFinale={() => {
              setView({ kind: 'finale' });
              window.setTimeout(() => fireworksRef.current?.burst({ kind: 'reveal' }), 100);
            }}
            onChangeName={() => setView({ kind: 'welcome' })}
            onResetAll={handleResetAll}
          />
        )}

        {view.kind === 'unwrap' && activeGift && (
          <UnwrapStage
            gift={activeGift}
            greeting={greeting}
            alreadyOpened={openedIds.includes(activeGift.id)}
            hasAnotherUnopened={Boolean(nextUnopenedGift)}
            nextGiftLabel={nextUnopenedGift ? nextUnopenedGift.boxTagline : 'Christmas Card'}
            fireworksRef={fireworksRef}
            onEnergyChange={setStageEnergy}
            onMarkOpened={handleMarkOpened}
            onBackToTree={() => setView({ kind: 'vault' })}
            onGoNext={handleGoNextFromReveal}
          />
        )}

        {view.kind === 'finale' && (
          <FinaleCard
            greeting={greeting}
            fireworksRef={fireworksRef}
            onBackToTree={() => setView({ kind: 'vault' })}
            onReplayAll={handleResetAll}
          />
        )}
      </main>
    </div>
  );
}
