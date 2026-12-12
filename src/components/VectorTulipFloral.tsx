import { motion, useReducedMotion } from 'motion/react';
import { TulipPaletteId, TULIP_PALETTES } from '../types/birthday';

interface VectorTulipFloralProps {
  palette: TulipPaletteId;
  onTapTulip?: (idx: number) => void;
}

export function VectorTulipFloral({
  palette,
  onTapTulip,
}: VectorTulipFloralProps) {
  const colors = TULIP_PALETTES[palette];
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex w-full max-w-[280px] items-center justify-center select-none">
      <svg viewBox="0 0 280 320" className="w-full overflow-visible" fill="none">
        {/* Clean minimal backdrop circle */}
        <circle cx="140" cy="162" r="118" fill="#FFFFFF" opacity="0.78" />

        {/* Soft floating shadow underneath */}
        <motion.ellipse
          cx="140"
          cy="288"
          rx="42"
          ry="7"
          fill="#111827"
          opacity="0.06"
          animate={
            prefersReducedMotion
              ? undefined
              : { scaleX: [1, 0.88, 1], opacity: [0.07, 0.04, 0.07] }
          }
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '140px 288px' }}
        />

        {/* Single iconic Tulip floating gently up and down */}
        <motion.g
          initial={{ opacity: 0, y: 14, scale: 0.92 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 1, y: [0, -9, 0], scale: 1 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
              : {
                  opacity: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                  scale: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                  y: {
                    duration: 3.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  },
                }
          }
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          style={{ transformOrigin: '140px 180px' }}
          onClick={() => onTapTulip?.(0)}
          className={onTapTulip ? 'cursor-pointer' : undefined}
        >
          {/* Tall gently curved tulip stem */}
          <path
            d="M140 272 C138 228 139 180 140 132"
            stroke={colors.leafMain}
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Signature broad upright-curving tulip leaves wrapping the base */}
          <path
            d="M138 268 C100 246 84 190 98 138 C118 164 132 212 138 268Z"
            fill={colors.leafLight}
          />
          <path
            d="M142 268 C180 246 196 190 182 138 C162 164 148 212 142 268Z"
            fill={colors.leafMain}
          />

          {/* Subtle leaf highlight rib */}
          <path
            d="M134 256 C114 224 104 188 104 156"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.28"
          />

          {/* Iconic Tulip Cup Flower Head */}
          <g transform="translate(140, 134)">
            {/* Back center petal tip */}
            <path
              d="M0 -84 C-18 -64 -20 -36 0 -16 C20 -36 18 -64 0 -84Z"
              fill={colors.petalBack}
            />

            {/* Left cupped tulip petal (curves inward at top like a real tulip) */}
            <path
              d="M0 0 C-36 -2 -46 -42 -28 -76 C-12 -64 -2 -36 2 0Z"
              fill={colors.petalMain}
            />

            {/* Right cupped tulip petal (curves inward at top) */}
            <path
              d="M0 0 C36 -2 46 -42 28 -76 C12 -64 2 -36 -2 0Z"
              fill={colors.petalMain}
            />

            {/* Front overlapping center tulip petal */}
            <path
              d="M0 2 C-24 0 -28 -44 0 -78 C28 -44 24 0 0 2Z"
              fill={colors.petalHighlight}
            />

            {/* Soft luminous inner shading */}
            <path
              d="M0 -4 C-14 -12 -14 -44 0 -66 C14 -44 14 -12 0 -4Z"
              fill="#FFFFFF"
              opacity="0.26"
            />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}
