import { motion } from 'motion/react';
import { ExternalLink, Gift, Link2, RotateCcw } from 'lucide-react';
import {
  BirthdayCardData,
  TULIP_PALETTES,
  isSafeHttpUrl,
  normalizeHttpUrl,
} from '../types/birthday';
import { VectorTulipFloral } from './VectorTulipFloral';

interface RevealedBouquetStageProps {
  card: BirthdayCardData;
  isMusicPlaying: boolean;
  showSetupControls: boolean;
  onTapTulip: (idx: number) => void;
  onReplayUnwrap: () => void;
  onOpenCustomize: () => void;
}

export function RevealedBouquetStage({
  card,
  isMusicPlaying,
  showSetupControls,
  onTapTulip,
  onReplayUnwrap,
  onOpenCustomize,
}: RevealedBouquetStageProps) {
  const palette = TULIP_PALETTES[card.palette];
  const safeGiftUrl = normalizeHttpUrl(card.giftUrl);
  const hasValidGiftUrl = isSafeHttpUrl(safeGiftUrl);

  let giftHost = '';
  if (hasValidGiftUrl) {
    try {
      giftHost = new URL(safeGiftUrl).hostname;
    } catch {
      giftHost = '';
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      aria-label="การ์ดอวยพรและลิงก์ของขวัญ"
      className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-10"
    >
      <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Pure Vector Floral Art of Tulips */}
        <div
          className="flex flex-col items-center justify-center rounded-3xl border border-[#E5E7EB] p-8 lg:col-span-5"
          style={{ backgroundColor: palette.softBg }}
        >
          <div className="w-full max-w-[300px]">
            <VectorTulipFloral
              palette={card.palette}
              onTapTulip={onTapTulip}
            />
          </div>
        </div>

        {/* Right: Concise Greeting + Direct Gift Link */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6B7280]">
            <span
              className="font-display text-sm font-semibold"
              style={{ color: palette.accentHex }}
            >
              Happy Birthday
            </span>
            <span aria-hidden="true">·</span>
            <span>{card.senderName}</span>
          </div>

          <h1 className="font-sans-thai mt-2 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl [text-wrap:balance]">
            สุขสันต์วันเกิดนะ {card.recipientName}
          </h1>

          <p className="font-sans-thai mt-4 max-w-lg whitespace-pre-line text-base leading-relaxed text-[#374151] sm:text-lg">
            {card.message}
          </p>

          {/* Gift Link Box */}
          <div className="mt-8 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-6">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: palette.accentHex }}
              >
                <Gift className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-sans-thai text-sm font-semibold text-[#111827]">
                  ของขวัญสำหรับคุณ
                </h2>
                <p className="font-sans-thai text-xs text-[#6B7280]">
                  {hasValidGiftUrl
                    ? giftHost || 'กดเปิดรับของขวัญได้เลย'
                    : 'ยังไม่ได้วางลิงก์ของขวัญ'}
                </p>
              </div>
            </div>

            <div className="mt-5">
              {hasValidGiftUrl ? (
                <a
                  href={safeGiftUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: palette.accentHex }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-all hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] sm:w-auto whitespace-nowrap"
                >
                  <span>เปิดรับของขวัญ</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCustomize}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111827] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937] sm:w-auto whitespace-nowrap"
                >
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  <span>วางลิงก์ของขวัญ</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7280]">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onReplayUnwrap}
                className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>เปิดกล่องใหม่</span>
              </button>
              {showSetupControls && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onOpenCustomize}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>แก้ไขลิงก์ & ข้อความ</span>
                  </button>
                </>
              )}
            </div>

            <span className="font-sans-thai text-xs text-[#9CA3AF]">
              กด Spacebar เพื่อ{isMusicPlaying ? 'ปิด' : 'เปิด'}เสียงเปียโน
            </span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
