import { motion } from 'motion/react';
import { TulipPaletteId, TULIP_PALETTES } from '../types/birthday';

interface GiftBoxArtProps {
  palette: TulipPaletteId;
  isOpening: boolean;
}

export function GiftBoxArt({ palette, isOpening }: GiftBoxArtProps) {
  const colors = TULIP_PALETTES[palette];

  return (
    <div className="relative mx-auto flex w-full max-w-[240px] items-center justify-center select-none">
      <svg viewBox="22 30 236 212" className="w-full overflow-visible" fill="none">
        {/* Soft bright backdrop circle */}
        <motion.circle
          cx="140"
          cy="138"
          r="102"
          fill={colors.softBg}
          animate={{ scale: isOpening ? 1.08 : 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Subtle ground shadow */}
        <ellipse cx="140" cy="226" rx="72" ry="8" fill="#111827" opacity="0.06" />

        {/* Gift Box Base */}
        <g>
          <rect
            x="66"
            y="112"
            width="148"
            height="108"
            rx="16"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3"
          />
          <rect
            x="126"
            y="112"
            width="28"
            height="108"
            fill={colors.petalMain}
          />
          <rect
            x="136"
            y="112"
            width="6"
            height="108"
            fill={colors.petalHighlight}
            opacity="0.55"
          />
        </g>

        {/* Gift Box Lid + Bow */}
        <motion.g
          initial={false}
          animate={
            isOpening
              ? { y: -32, rotate: -8, opacity: 0 }
              : { y: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: '140px 104px' }}
        >
          <rect
            x="56"
            y="84"
            width="168"
            height="34"
            rx="11"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3"
          />
          <rect
            x="126"
            y="84"
            width="28"
            height="34"
            fill={colors.petalMain}
          />
          <path
            d="M140 84 C112 52 84 62 96 82 C106 94 126 88 140 84Z"
            fill={colors.ribbonHex}
            stroke="#111827"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M140 84 C168 52 196 62 184 82 C174 94 154 88 140 84Z"
            fill={colors.ribbonHex}
            stroke="#111827"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle
            cx="140"
            cy="83"
            r="9"
            fill={colors.petalMain}
            stroke="#111827"
            strokeWidth="2.5"
          />
        </motion.g>
      </svg>
    </div>
  );
}
