import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  MapPin,
  MessageSquareHeart,
  Radar,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { avatarTone, CATEGORY_COLOR, initialsOf } from '../lib/avatar.js';
import AnimatedNumber from './AnimatedNumber.jsx';
import MagneticButton from './MagneticButton.jsx';

const EASE = [0.22, 1, 0.36, 1];

function SyncGauge({ value }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(99, Math.max(0, value)) / 100) * circ;

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="#0B0B0D"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="3.5"
        />
        <motion.circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="#CCFF00"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.65, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center leading-none">
        <span className="font-mono text-[11px] font-bold text-[#CCFF00]">
          <AnimatedNumber value={value} suffix="%" />
        </span>
      </div>
    </div>
  );
}

const gridVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE } },
};

export default function DiscoverView({
  user,
  radius,
  onRadiusChange,
  matchData,
  loading,
  error,
  onRefresh,
  onUnlockDots,
  onOpenChat,
  onOpenRadar,
  onOpenProfile,
}) {
  const matches = matchData?.matches || [];
  const outOfRange = matchData?.outOfRange || [];
  const outOfAge = matchData?.outOfAge || [];
  const ageRange = matchData?.ageRange || {
    min: Math.max(18, (user.age || 25) - 2),
    max: (user.age || 25) + 2,
  };
  const filteredTotal = outOfRange.length + outOfAge.length;

  return (
    <div>
      {/* Compact Single-Line Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0]">Discover</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1 text-zinc-300">
              <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
              {user.city}
            </span>
            <span className="text-zinc-600">·</span>
            <span>
              Ages{' '}
              <strong className="font-mono font-semibold text-[#CCFF00]">
                {ageRange.min}–{ageRange.max}
              </strong>
            </span>
            <span className="text-zinc-600">·</span>
            <span>
              <strong className="font-mono text-zinc-200">{matches.length}</strong> local matches
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Inline 30 / 35 / 40 km selector */}
          <div className="flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-[#121215] p-1">
            {[30, 35, 40].map((km) => {
              const active = radius === km;
              return (
                <button
                  key={km}
                  type="button"
                  onClick={() => onRadiusChange(km)}
                  className={`relative rounded-full px-3 py-1 font-mono text-[11px] font-bold transition ${
                    active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="discoverRadiusTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#F5F5F0]"
                    />
                  )}
                  <span className="relative z-10">{km} km</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenRadar}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121215] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white/25"
          >
            <Radar className="h-3.5 w-3.5 text-[#CCFF00]" />
            Radar
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh matches"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#121215] text-zinc-300 transition hover:border-white/25 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-4 text-xs font-medium text-[#FF6B84]">
          {error}
        </div>
      )}

      {/* Immediate Above-the-Fold Match Cards */}
      {loading && !matchData ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-white/[0.07] bg-[#121215]"
            />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#121215] p-10 text-center">
          <Compass className="mx-auto h-7 w-7 text-zinc-500" />
          <h2 className="font-display mt-3 text-lg font-bold text-[#F5F5F0]">
            No matches inside {radius} km and ages {ageRange.min}–{ageRange.max}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
            Try expanding your distance radius to 40 km, inspect filtered profiles on the Radar, or
            update your preferences.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {radius < 40 && (
              <button
                type="button"
                onClick={() => onRadiusChange(40)}
                className="rounded-full bg-[#FF3B5C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#ff264b]"
              >
                Expand to 40 km
              </button>
            )}
            <button
              type="button"
              onClick={onOpenRadar}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-white/25"
            >
              <Radar className="h-3.5 w-3.5 text-[#CCFF00]" />
              Inspect on Radar
            </button>
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-white/25"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF3B5C]" />
              Edit Profile
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="visible"
          className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {matches.map((m, idx) => {
            const p = m.profile;
            return (
              <motion.article
                key={m.matchId}
                layout
                variants={cardVariants}
                transition={{ layout: { type: 'spring', stiffness: 280, damping: 26 } }}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#121215] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-extrabold text-white ${avatarTone(
                          p.name,
                        )}`}
                      >
                        {initialsOf(p.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display truncate text-lg font-extrabold text-[#F5F5F0]">
                          {p.name}, <span className="font-mono text-base">{p.age}</span>
                        </h3>
                        <p className="truncate text-xs text-zinc-400">
                          {p.occupation || 'Local member'} · {p.city}
                        </p>
                      </div>
                    </div>

                    <SyncGauge value={m.compatibility} />
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-b border-white/[0.06] pb-3 text-xs text-zinc-400">
                    <span>
                      Rank <strong className="font-mono text-zinc-200">#{idx + 1}</strong> ·{' '}
                      <strong className="font-mono text-[#F5F5F0]">{m.distanceKm} km</strong> away
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          m.dotsUnlocked ? 'bg-[#CCFF00]' : 'bg-zinc-500'
                        }`}
                      />
                      <span className={m.dotsUnlocked ? 'text-[#CCFF00]' : 'text-zinc-400'}>
                        {m.dotsUnlocked ? 'Unlocked' : 'Locked'}
                      </span>
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-zinc-400">
                    {p.bio ? `“${p.bio}”` : 'Taste profile calibrated and ready to connect.'}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.sharedTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/[0.07] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-white/[0.06] pt-3.5">
                    {m.categories.map((cat) => {
                      const barColor = CATEGORY_COLOR[cat.key]?.bar || '#FF3B5C';
                      return (
                        <div key={cat.key}>
                          <div className="flex justify-between text-[11px] text-zinc-400">
                            <span>{cat.label}</span>
                            <span className="font-mono font-semibold text-[#F5F5F0]">
                              {cat.sync}%
                            </span>
                          </div>
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[0.08]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${cat.sync}%` }}
                              transition={{ duration: 0.5, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5">
                  {m.dotsUnlocked ? (
                    <MagneticButton
                      type="button"
                      onClick={() => onOpenChat(m)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-4 py-2.5 text-xs font-extrabold text-[#0B0B0D] transition hover:bg-[#d9ff33]"
                    >
                      <MessageSquareHeart className="h-4 w-4" />
                      Open Chat
                    </MagneticButton>
                  ) : (
                    <MagneticButton
                      type="button"
                      onClick={() => onUnlockDots(m)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF3B5C] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#ff264b]"
                    >
                      <Sparkles className="h-4 w-4" />
                      Unlock &amp; Connect
                    </MagneticButton>
                  )}
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}

      {/* Calm Single-Line Footer */}
      {filteredTotal > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#121215] px-4 py-3 text-xs text-zinc-400">
          <span>
            <strong className="font-mono text-zinc-200">{filteredTotal}</strong> profiles filtered
            by your <span className="font-mono">{radius} km</span> radius or ±2 yr age window
          </span>
          <button
            type="button"
            onClick={onOpenRadar}
            className="inline-flex items-center gap-1 font-semibold text-[#F5F5F0] transition hover:text-[#CCFF00]"
          >
            Inspect on Radar
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
