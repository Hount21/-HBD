import { useCallback, useEffect, useState } from 'react';
import { GIFT_CONFIG } from './config/giftConfig';
import { BirthdayCardData } from './types/birthday';
import { birthdayAudio } from './utils/birthdayAudio';
import {
  hasGiftHashInUrl,
  loadInitialBirthdayCard,
  saveBirthdayCard,
} from './utils/cardStorage';
import { PetalCanvas } from './components/PetalCanvas';
import { GiftUnwrapStage } from './components/GiftUnwrapStage';
import { RevealedBouquetStage } from './components/RevealedBouquetStage';
import { CustomizeModal } from './components/CustomizeModal';

export default function App() {
  const [isRecipientMode] = useState<boolean>(
    () => hasGiftHashInUrl() || Boolean(GIFT_CONFIG.giftUrl.trim())
  );
  const [card, setCard] = useState<BirthdayCardData>(() => loadInitialBirthdayCard());
  const [stage, setStage] = useState<'wrapped' | 'unwrapping' | 'opened'>('wrapped');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const toggleMusic = useCallback(() => {
    setIsMusicPlaying((prev) => {
      if (prev) {
        birthdayAudio.stop();
        return false;
      }
      const started = birthdayAudio.start();
      return started;
    });
  }, []);

  useEffect(() => {
    birthdayAudio.setStyle('warm-piano');
    return () => {
      birthdayAudio.stop();
    };
  }, []);

  // Spacebar toggles piano music on/off (disabled while typing inside modal inputs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (customizeOpen) return;
      if (e.code !== 'Space' && e.key !== ' ') return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      e.preventDefault();
      toggleMusic();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customizeOpen, toggleMusic]);

  const handleOpenGift = () => {
    if (stage !== 'wrapped') return;

    setStage('unwrapping');
    birthdayAudio.playRibbonUnwrapChime();

    if (!isMusicPlaying) {
      const started = birthdayAudio.start();
      if (started) setIsMusicPlaying(true);
    }

    window.setTimeout(() => {
      setStage('opened');
      setBurstKey((k) => k + 1);
    }, 520);
  };

  const handleTapTulip = (idx: number) => {
    birthdayAudio.playTulipChime(idx);
    setBurstKey((k) => k + 1);
  };

  const handleReplayUnwrap = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStage('wrapped');
  };

  const handleSaveCard = (updated: BirthdayCardData) => {
    setCard(updated);
    saveBirthdayCard(updated);
  };

  const showSetupControls = !isRecipientMode;

  return (
    <div className="min-h-screen bg-white text-[#111827] selection:bg-[#FFE4E6] selection:text-[#111827]">
      <PetalCanvas
        active={stage === 'opened'}
        burstKey={burstKey}
        palette={card.palette}
      />

      <main id="top">
        {stage !== 'opened' ? (
          <GiftUnwrapStage
            card={card}
            isUnwrapping={stage === 'unwrapping'}
            showSetupControls={showSetupControls}
            onOpenGift={handleOpenGift}
            onOpenCustomize={() => setCustomizeOpen(true)}
          />
        ) : (
          <RevealedBouquetStage
            card={card}
            isMusicPlaying={isMusicPlaying}
            showSetupControls={showSetupControls}
            onTapTulip={handleTapTulip}
            onReplayUnwrap={handleReplayUnwrap}
            onOpenCustomize={() => setCustomizeOpen(true)}
          />
        )}
      </main>

      <CustomizeModal
        open={customizeOpen}
        initialCard={card}
        onClose={() => setCustomizeOpen(false)}
        onSave={handleSaveCard}
      />
    </div>
  );
}
