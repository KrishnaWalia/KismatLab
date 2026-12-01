import { useMemo, useState } from 'react';
import { Compass, MessageCircle, Search } from 'lucide-react';
import { avatarTone, formatTime, initialsOf } from '../lib/avatar.js';
import WorkspaceView from './WorkspaceView.jsx';

export default function ChatsView({
  user,
  chats = [],
  loading,
  activeMatch,
  onSelectMatch,
  onOpenDiscover,
  onRefreshChats,
  onRefreshBookings,
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.profile?.name?.toLowerCase().includes(q) ||
        c.profile?.city?.toLowerCase().includes(q) ||
        c.lastMessage?.content?.toLowerCase().includes(q),
    );
  }, [chats, query]);

  const currentMatch = activeMatch || filtered[0] || chats[0] || null;

  if (loading && chats.length === 0 && !activeMatch) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-48 animate-pulse rounded-xl bg-[#121215]" />
        <div className="h-96 animate-pulse rounded-2xl border border-white/[0.07] bg-[#121215]" />
      </div>
    );
  }

  if (chats.length === 0 && !activeMatch) {
    return (
      <div>
        <div className="border-b border-white/[0.06] pb-5">
          <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0]">Chats</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Unlock any match constellation to start live chat and plan dates.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#121215] p-12 text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-zinc-500" />
          <h2 className="font-display mt-3 text-lg font-bold text-[#F5F5F0]">
            No unlocked conversations yet
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">
            Head to Discover, pick someone in your radius, and complete the 5-trait Red-String
            constellation to unlock chat.
          </p>
          <button
            type="button"
            onClick={onOpenDiscover}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff264b]"
          >
            <Compass className="h-4 w-4" />
            Explore Discover
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 border-b border-white/[0.06] pb-5">
        <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0]">Chats</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Live Socket.io conversations, shared compatibility insights, and midpoint date planning.
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Left Thread List */}
        <aside
          className={`rounded-2xl border border-white/[0.07] bg-[#121215] p-3 lg:col-span-4 ${
            activeMatch ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center justify-between px-1.5 pb-2.5">
            <span className="text-xs font-bold text-[#F5F5F0]">
              Messages ({chats.length})
            </span>
          </div>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations…"
              className="w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] py-2 pl-8 pr-3 text-xs text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
            />
          </div>

          <div className="max-h-[580px] space-y-1 overflow-y-auto scrollbar-thin">
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">No matching threads.</p>
            ) : (
              filtered.map((c) => {
                const selected = currentMatch?.matchId === c.matchId;
                const p = c.profile || {};
                const preview = c.lastMessage?.content || 'Constellation unlocked — say hi!';
                return (
                  <button
                    key={c.matchId}
                    type="button"
                    onClick={() => onSelectMatch(c)}
                    className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition ${
                      selected
                        ? 'border border-white/[0.12] bg-[#18181D]'
                        : 'border border-transparent hover:bg-white/[0.04]'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-extrabold text-white ${avatarTone(
                        p.name,
                      )}`}
                    >
                      {initialsOf(p.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-[#F5F5F0]">
                          {p.name}, {p.age}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] font-bold text-[#CCFF00]">
                          {c.compatibility}%
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-400">{preview}</p>
                      <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                        <span>{c.distanceKm} km</span>
                        {c.lastMessage?.createdAt && (
                          <span>{formatTime(c.lastMessage.createdAt)}</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Active Workspace */}
        <div
          className={`lg:col-span-8 ${activeMatch ? 'block' : 'hidden lg:block'}`}
        >
          {currentMatch && (
            <WorkspaceView
              match={currentMatch}
              user={user}
              embedded
              onBack={() => onSelectMatch(null)}
              onMessageChange={onRefreshChats}
              onBookingChange={onRefreshBookings}
            />
          )}
        </div>
      </div>
    </div>
  );
}
