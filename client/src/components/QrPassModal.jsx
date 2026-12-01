import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import { CalendarClock, Check, Copy, MapPin, TicketPercent, Users, X } from 'lucide-react';

export default function QrPassModal({ pass, onClose }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!pass?.qrPayload) return;
    let alive = true;
    QRCode.toDataURL(pass.qrPayload, {
      width: 240,
      margin: 2,
      color: { dark: '#0B0B0D', light: '#FFFFFF' },
    })
      .then((url) => alive && setQrDataUrl(url))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [pass?.qrPayload]);

  if (!pass) return null;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(pass.voucherCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -3 }}
        className="sr-holo-border w-full max-w-md rounded-[28px] p-[2px] shadow-2xl"
      >
        <div className="overflow-hidden rounded-[26px] bg-[#F5F5F0] text-[#0B0B0D]">
          {/* Obsidian Header */}
          <div className="flex items-center justify-between bg-[#0B0B0D] px-5 py-4 text-[#F5F5F0]">
            <div className="flex items-center gap-2.5">
              <TicketPercent className="h-5 w-5 text-[#CCFF00]" />
              <div>
                <div className="font-display text-base font-extrabold tracking-tight">
                  Redeemable Date Pass
                </div>
                <div className="font-mono text-[10px] text-zinc-400">
                  PRESENT QR AT PARTNER HOST DESK
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6">
            {/* QR Card */}
            <div className="flex flex-col items-center rounded-2xl border border-black/10 bg-white p-5 shadow-inner">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR voucher ${pass.voucherCode}`}
                  className="h-44 w-44 rounded-xl border border-black/5 bg-white p-1"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-xl bg-zinc-100 font-mono text-xs text-zinc-500">
                  GENERATING QR…
                </div>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={copyCode}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] px-5 py-2 font-mono text-sm font-bold text-[#CCFF00] transition hover:bg-zinc-800"
              >
                <span>{pass.voucherCode}</span>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-3.5 w-3.5" />}
              </motion.button>
              <span className="mt-1.5 font-mono text-[10px] text-zinc-500">
                {copied ? 'COPIED TO CLIPBOARD' : 'TAP TO COPY VOUCHER ID'}
              </span>
            </div>

            {/* Perforated divider */}
            <div className="relative my-5 border-t border-dashed border-black/20">
              <span className="absolute -left-9 -top-3 h-6 w-6 rounded-full bg-[#0B0B0D]" />
              <span className="absolute -right-9 -top-3 h-6 w-6 rounded-full bg-[#0B0B0D]" />
            </div>

            <div className="rounded-2xl bg-[#0B0B0D] px-4 py-3 text-center text-[#F5F5F0]">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-widest text-[#CCFF00]">
                VERIFIED PARTNER PERK
              </div>
              <div className="mt-0.5 text-sm font-extrabold">{pass.perk}</div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-zinc-600">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                  <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
                  VENUE
                </span>
                <span className="font-bold text-[#0B0B0D]">
                  {pass.restaurant?.name} · {pass.restaurant?.area}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#0B0B0D]" />
                  TIME
                </span>
                <span className="font-mono font-bold text-[#0B0B0D]">{pass.scheduledTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                  <Users className="h-3.5 w-3.5 text-[#10B981]" />
                  GUESTS
                </span>
                <span className="font-bold text-[#0B0B0D]">{(pass.guests || []).join(' & ')}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
