import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

export default function App() {
  // Always start fresh on every page load so gifts are hidden & never spoiled!
  const [recipientName, setRecipientName] = useState<string>('');
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [view, setView] = useState<ViewState>({ kind: 'welcome' });
  const [muted, setMuted] = useState<boolean>(() => holidayAudio.isMuted());
  const [stageEnergy, setStageEnergy] = useState<number>(0);

  const fireworksRef = useRef<FireworksHandle | null>(null);
  const greeting = useMemo(() => getGreetingForName(recipientName), [recipientName]);

  // Preload all gift & couple photos on boot so reveals appear with 0ms flash
  useEffect(() => {
    ['/images/caroline-ronan.jpg', ...GIFTS.map((g) => g.imagePath)].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Always reset scroll to top when switching screens on mobile
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [view]);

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
    setView({ kind: 'vault' });
    fireworksRef.current?.burst({ kind: 'ice' });
  };

  const handleMarkOpened = useCallback((giftId: string) => {
    setOpenedIds((prev) => (prev.includes(giftId) ? prev : [...prev, giftId]));
  }, []);

  const handleResetAll = () => {
    setOpenedIds([]);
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
      <NorthPoleScene />
      <SnowCanvas energy={stageEnergy} />
      <FireworksCanvas ref={fireworksRef} />

      {/* Minimal Floating Sound Control */}
      <div className="floating-audio-bar">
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
      </div>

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
            nextGiftLabel={nextUnopenedGift ? nextUnopenedGift.label : 'Christmas Card'}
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
