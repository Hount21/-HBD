import { useEffect, useState } from 'react';
import { X, Check, Link2 } from 'lucide-react';
import { GIFT_CONFIG } from '../config/giftConfig';
import {
  BirthdayCardData,
  TulipPaletteId,
  TULIP_PALETTES,
  isSafeHttpUrl,
  normalizeHttpUrl,
} from '../types/birthday';
import { buildShareableGiftUrl } from '../utils/cardStorage';

interface CustomizeModalProps {
  open: boolean;
  initialCard: BirthdayCardData;
  onClose: () => void;
  onSave: (updated: BirthdayCardData) => void;
}

export function CustomizeModal({
  open,
  initialCard,
  onClose,
  onSave,
}: CustomizeModalProps) {
  const [draft, setDraft] = useState<BirthdayCardData>(initialCard);
  const [copied, setCopied] = useState(false);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(initialCard);
      setCopied(false);
      setUrlError('');
    }
  }, [open, initialCard]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const sanitizeDraft = (): BirthdayCardData | null => {
    const normalizedUrl = normalizeHttpUrl(draft.giftUrl);
    if (normalizedUrl && !isSafeHttpUrl(normalizedUrl)) {
      setUrlError('กรุณาใส่ลิงก์เว็บที่ถูกต้อง เช่น https://...');
      return null;
    }
    setUrlError('');
    return {
      recipientName: draft.recipientName.trim() || GIFT_CONFIG.recipientName,
      senderName: draft.senderName.trim() || GIFT_CONFIG.senderName,
      message: draft.message.trim() || GIFT_CONFIG.message,
      giftUrl: normalizedUrl,
      palette: draft.palette,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeDraft();
    if (!cleaned) return;
    onSave(cleaned);
    onClose();
  };

  const handleCopyShareLink = async () => {
    const cleaned = sanitizeDraft();
    if (!cleaned) return;
    onSave(cleaned);
    const url = buildShareableGiftUrl(cleaned);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.hash = url.split('#')[1] || '';
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const paletteIds = Object.keys(TULIP_PALETTES) as TulipPaletteId[];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
          <div>
            <h2
              id="customize-modal-title"
              className="font-sans-thai text-lg font-bold text-[#111827]"
            >
              ตั้งค่าลิงก์ของขวัญ & ข้อความ
            </h2>
            <p className="font-sans-thai mt-0.5 text-xs text-[#6B7280]">
              วางลิงก์ของขวัญด้านล่าง แล้วกดคัดลอกลิงก์ส่งให้เจ้าของวันเกิดได้เลย
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="cursor-pointer rounded-lg p-2 text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="giftUrl"
              className="font-sans-thai block text-xs font-semibold text-[#111827]"
            >
              ลิงก์ของขวัญ
            </label>
            <input
              id="giftUrl"
              type="text"
              inputMode="url"
              value={draft.giftUrl}
              onChange={(e) => {
                setUrlError('');
                setDraft((d) => ({ ...d, giftUrl: e.target.value }));
              }}
              placeholder="https://..."
              className="font-sans-thai mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
            />
            {urlError && (
              <p className="mt-1 text-xs font-medium text-[#DC2626]">{urlError}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="recipientName"
                className="font-sans-thai block text-xs font-semibold text-[#111827]"
              >
                ชื่อเจ้าของวันเกิด
              </label>
              <input
                id="recipientName"
                type="text"
                value={draft.recipientName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, recipientName: e.target.value }))
                }
                placeholder="เช่น มายด์"
                className="font-sans-thai mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="senderName"
                className="font-sans-thai block text-xs font-semibold text-[#111827]"
              >
                จาก
              </label>
              <input
                id="senderName"
                type="text"
                value={draft.senderName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, senderName: e.target.value }))
                }
                placeholder="เช่น จากเพื่อน"
                className="font-sans-thai mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="message"
              className="font-sans-thai block text-xs font-semibold text-[#111827]"
            >
              ข้อความสั้นๆ
            </label>
            <textarea
              id="message"
              rows={2}
              value={draft.message}
              onChange={(e) =>
                setDraft((d) => ({ ...d, message: e.target.value }))
              }
              className="font-sans-thai mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
            />
          </div>

          <div>
            <span className="font-sans-thai block text-xs font-semibold text-[#111827]">
              สีดอกทิวลิบ
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {paletteIds.map((pid) => {
                const cfg = TULIP_PALETTES[pid];
                const active = draft.palette === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, palette: pid }))}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#111827] bg-[#F9FAFB] text-[#111827]'
                        : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#9CA3AF]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: cfg.accentHex }}
                    />
                    <span className="truncate">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span>คัดลอกลิงก์ส่งต่อแล้ว</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>คัดลอกลิงก์ส่งต่อ</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] whitespace-nowrap shrink-0"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                style={{ backgroundColor: TULIP_PALETTES[draft.palette].accentHex }}
                className="cursor-pointer rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-95 whitespace-nowrap shrink-0"
              >
                บันทึก
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
