import { motion } from 'motion/react';
import { Gift } from 'lucide-react';
import { BirthdayCardData, TULIP_PALETTES } from '../types/birthday';
import { GiftBoxArt } from './GiftBoxArt';

interface GiftUnwrapStageProps {
  card: BirthdayCardData;
  isUnwrapping: boolean;
  showSetupControls?: boolean;
  onOpenGift: () => void;
  onOpenCustomize?: () => void;
}

export function GiftUnwrapStage({
  card,
  isUnwrapping,
  onOpenGift,
}: GiftUnwrapStageProps) {
  const palette = TULIP_PALETTES[card.palette];

  return (
    <section
      aria-label="กล่องของขวัญวันเกิด"
      className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-8 px-6 py-12 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center gap-1.5"
      >
        <p className="font-display text-sm font-medium tracking-wider text-[#6B7280]">
          Happy Birthday
        </p>

        <h1 className="font-sans-thai text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl [text-wrap:balance]">
          {card.recipientName}
        </h1>
      </motion.div>

      <motion.button
        type="button"
        onClick={onOpenGift}
        disabled={isUnwrapping}
        aria-label="แตะเพื่อเปิดกล่องของขวัญ"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="animate-tulip-bob block w-full max-w-[240px] cursor-pointer rounded-3xl p-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111827] disabled:cursor-default"
      >
        <GiftBoxArt palette={card.palette} isOpening={isUnwrapping} />
      </motion.button>

      <div>
        <button
          type="button"
          onClick={onOpenGift}
          disabled={isUnwrapping}
          style={{ backgroundColor: palette.accentHex }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:brightness-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] disabled:opacity-75 whitespace-nowrap shrink-0"
        >
          <Gift className="h-4 w-4" aria-hidden="true" />
          <span>{isUnwrapping ? 'กำลังเปิด...' : 'เปิดของขวัญ'}</span>
        </button>
      </div>
    </section>
  );
}
