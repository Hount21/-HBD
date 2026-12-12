import { GIFT_CONFIG } from '../config/giftConfig';
import {
  BirthdayCardData,
  TULIP_PALETTES,
  TulipPaletteId,
  normalizeHttpUrl,
} from '../types/birthday';

const STORAGE_KEY = 'tulip_birthday_card_v3';

function encodeUtf8Base64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeUtf8Base64(b64: string): string {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function sanitizeCard(
  raw: Partial<BirthdayCardData> & { grabUrl?: string }
): BirthdayCardData {
  const palette: TulipPaletteId =
    raw.palette && raw.palette in TULIP_PALETTES
      ? raw.palette
      : GIFT_CONFIG.palette;

  const rawUrl =
    typeof raw.giftUrl === 'string'
      ? raw.giftUrl
      : typeof raw.grabUrl === 'string'
        ? raw.grabUrl
        : GIFT_CONFIG.giftUrl;

  return {
    recipientName:
      typeof raw.recipientName === 'string' && raw.recipientName.trim()
        ? raw.recipientName
        : GIFT_CONFIG.recipientName,
    senderName:
      typeof raw.senderName === 'string' && raw.senderName.trim()
        ? raw.senderName
        : GIFT_CONFIG.senderName,
    message:
      typeof raw.message === 'string' && raw.message.trim()
        ? raw.message
        : GIFT_CONFIG.message,
    giftUrl: normalizeHttpUrl(rawUrl),
    palette,
  };
}

export function hasGiftHashInUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.startsWith('#gift=');
}

export function loadInitialBirthdayCard(): BirthdayCardData {
  if (typeof window === 'undefined') return GIFT_CONFIG;

  try {
    const hash = window.location.hash;
    if (hash.startsWith('#gift=')) {
      const raw = hash.slice('#gift='.length);
      const parsed = JSON.parse(decodeUtf8Base64(raw)) as Partial<BirthdayCardData>;
      return sanitizeCard(parsed);
    }
  } catch {
    // Ignore malformed hash
  }

  if (GIFT_CONFIG.giftUrl.trim()) {
    return sanitizeCard(GIFT_CONFIG);
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<BirthdayCardData>;
      return sanitizeCard(parsed);
    }
  } catch {
    // Ignore localStorage failures
  }

  return sanitizeCard(GIFT_CONFIG);
}

export function saveBirthdayCard(data: BirthdayCardData): string {
  if (typeof window === 'undefined') return '';
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }

  const shareUrl = buildShareableGiftUrl(data);
  try {
    const hashPart = shareUrl.slice(shareUrl.indexOf('#'));
    window.history.replaceState(null, '', hashPart);
  } catch {
    // Ignore history replaceState errors
  }
  return shareUrl;
}

export function buildShareableGiftUrl(data: BirthdayCardData): string {
  if (typeof window === 'undefined') return '';
  const encoded = encodeUtf8Base64(JSON.stringify(data));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#gift=${encoded}`;
}
