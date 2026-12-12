export type TulipPaletteId = 'coral' | 'tangerine' | 'sunshine' | 'lavender';

export type MusicStyle = 'music-box' | 'warm-piano';

export interface BirthdayCardData {
  recipientName: string;
  senderName: string;
  message: string;
  giftUrl: string;
  palette: TulipPaletteId;
}

export const TULIP_PALETTES: Record<
  TulipPaletteId,
  {
    label: string;
    accentHex: string;
    softBg: string;
    petalMain: string;
    petalBack: string;
    petalHighlight: string;
    leafMain: string;
    leafLight: string;
    ribbonHex: string;
  }
> = {
  coral: {
    label: 'ชมพูคอรัล',
    accentHex: '#FF4D6D',
    softBg: '#FFF0F3',
    petalMain: '#FF4D6D',
    petalBack: '#E03153',
    petalHighlight: '#FF8FA3',
    leafMain: '#10B981',
    leafLight: '#34D399',
    ribbonHex: '#FFB703',
  },
  tangerine: {
    label: 'ส้มสดใส',
    accentHex: '#FF6B35',
    softBg: '#FFF4ED',
    petalMain: '#FF6B35',
    petalBack: '#E8531E',
    petalHighlight: '#FFA37D',
    leafMain: '#10B981',
    leafLight: '#34D399',
    ribbonHex: '#0EA5E9',
  },
  sunshine: {
    label: 'เหลืองซันไชน์',
    accentHex: '#F59E0B',
    softBg: '#FFFBEB',
    petalMain: '#FBBF24',
    petalBack: '#D97706',
    petalHighlight: '#FDE68A',
    leafMain: '#059669',
    leafLight: '#34D399',
    ribbonHex: '#FF4D6D',
  },
  lavender: {
    label: 'ม่วงไลแลค',
    accentHex: '#8B5CF6',
    softBg: '#F5F3FF',
    petalMain: '#8B5CF6',
    petalBack: '#6D28D9',
    petalHighlight: '#C4B5FD',
    leafMain: '#10B981',
    leafLight: '#34D399',
    ribbonHex: '#F59E0B',
  },
};

export function normalizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function isSafeHttpUrl(raw: string): boolean {
  const normalized = normalizeHttpUrl(raw);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
