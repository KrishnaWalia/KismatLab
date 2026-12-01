import {
  CalendarClock,
  Compass,
  MapPin,
  MessageCircle,
  QrCode,
  TicketPercent,
  Users,
} from 'lucide-react';
import { CUISINE_LABELS } from '../lib/avatar.js';

export default function PassesView({
  bookings = [],
  loading,
  onOpenChatByMatchId,
  onViewQrPass,
  onOpenDiscover,
  onOpenChats,
  hasChats,
}) {
  const confirmed = bookings.filter((b) => b.status === 'confirmed' && b.pass);
  const pending = bookings.filter((b) => b.status !== 'confirmed');

  if (loading && bookings.length === 0) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-52 animate-pulse rounded-xl bg-[#121215]" />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-56 animate-pulse rounded-2xl border border-white/[0.07] bg-[#121215]" />
          <div className="h-56 animate-pulse rounded-2xl border border-white/[0.07] bg-[#121215]" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0]">Date Passes</h1>
          <p className="mt-1 text-xs text-zinc-400">
            <span className="font-mono text-[#CCFF00]">{confirmed.length}</span> Confirmed ·{' '}
            <span className="font-mono text-zinc-200">{pending.length}</span> Pending invites
          </p>
        </div>

        {hasChats && (
          <button
            type="button"
            onClick={onOpenChats}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#121215] px-4 py-2 text-xs font-semibold text-[#F5F5F0] transition hover:border-white/25"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#CCFF00]" />
            Open Chats
          </button>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#121215] p-12 text-center">
          <TicketPercent className="mx-auto h-8 w-8 text-zinc-500" />
          <h2 className="font-display mt-3 text-lg font-bold text-[#F5F5F0]">
            No date passes yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
            Unlock a match chat, open Midpoint Deals, and propose a café or bistro table to unlock
            scannable <span className="font-mono text-zinc-200">SYNC-XXXX</span> QR vouchers.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {hasChats ? (
              <button
                type="button"
                onClick={onOpenChats}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff264b]"
              >
                <MessageCircle className="h-4 w-4" />
                Go to Chats
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenDiscover}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff264b]"
              >
                <Compass className="h-4 w-4" />
                Explore Discover
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {/* Confirmed Boarding Passes */}
          {confirmed.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#CCFF00]">
                Confirmed QR Passes ({confirmed.length})
              </h2>
              <div className="grid gap-5 md:grid-cols-2">
                {confirmed.map((b) => (
                  <div
                    key={b.id}
                    className="overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F0] text-[#0B0B0D] shadow-xl"
                  >
                    <div className="flex items-center justify-between bg-[#0B0B0D] px-5 py-3 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-[#CCFF00]">
                        <TicketPercent className="h-4 w-4" />
                        Confirmed Date Pass
                      </span>
                      <span className="font-mono font-bold text-[#F5F5F0]">
                        {b.voucherCode}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-extrabold">
                            {b.restaurant.name}
                          </h3>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-zinc-600">
                            <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
                            {b.restaurant.area}
                          </p>
                        </div>
                        <span className="rounded-lg bg-black/[0.06] px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
                          {CUISINE_LABELS[b.restaurant.cuisineTag] || b.restaurant.cuisineTag}
                        </span>
                      </div>

                      <div className="mt-3 inline-flex rounded-lg bg-[#0B0B0D] px-2.5 py-1 text-[11px] font-bold text-[#CCFF00]">
                        {b.restaurant.discountOffer}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-dashed border-black/15 pt-3 text-xs text-zinc-700">
                        <span className="inline-flex items-center gap-1.5 font-mono font-semibold">
                          <CalendarClock className="h-3.5 w-3.5 text-[#0B0B0D]" />
                          {b.scheduledTime}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Users className="h-3.5 w-3.5 text-[#10B981]" />
                          With {b.partner?.name}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewQrPass(b.pass)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0B0B0D] px-4 py-2.5 text-xs font-bold text-[#CCFF00] transition hover:bg-zinc-800"
                        >
                          <QrCode className="h-4 w-4" />
                          Show QR Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenChatByMatchId(b.matchId)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition hover:bg-zinc-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#FF3B5C]" />
                          Chat
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Pending Date Invites */}
          {pending.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Pending Date Invites ({pending.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {pending.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#121215] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[#FF3B5C]/30 bg-[#FF3B5C]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6B84]">
                          Pending Acceptance
                        </span>
                        <span className="font-mono text-xs text-zinc-400">{b.scheduledTime}</span>
                      </div>

                      <h3 className="font-display mt-3 text-base font-extrabold text-[#F5F5F0]">
                        {b.restaurant.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {b.restaurant.area} · with {b.partner?.name}
                      </p>
                      <div className="mt-2.5 inline-flex rounded-md border border-[#CCFF00]/20 bg-[#CCFF00]/10 px-2.5 py-1 text-[11px] font-semibold text-[#CCFF00]">
                        {b.restaurant.discountOffer}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenChatByMatchId(b.matchId)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5F5F0] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition hover:bg-[#CCFF00]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#FF3B5C]" />
                      Open in Chat to Accept
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
