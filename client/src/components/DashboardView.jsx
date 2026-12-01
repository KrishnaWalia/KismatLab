import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  MapPin,
  MessageSquareHeart,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { avatarTone, CATEGORY_COLOR, initialsOf } from '../lib/avatar.js';
import AnimatedNumber from './AnimatedNumber.jsx';
import GeoRadarMap from './GeoRadarMap.jsx';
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
          transition={{ duration: 0.7, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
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
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

export default function DashboardView({
  user,
  onUserUpdate,
  onUnlockDots,
  onOpenWorkspace,
  onOpenTasteTune,
}) {
  const [radius, setRadius] = useState(user.matchRadiusKm || 35);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredMatchId, setHoveredMatchId] = useState(null);
  const [showFiltered, setShowFiltered] = useState(false);

  useEffect(() => {
    setRadius(user.matchRadiusKm || 35);
  }, [user.id, user.matchRadiusKm]);

  const tasteKey = (user.tasteVector || []).join(',');

  const loadMatches = useCallback(
    async (targetRadius) => {
      setLoading(true);
      setError('');
      try {
        const res = await api.getMatches(user.id, targetRadius);
        setData(res);
        if (res.user && res.user.matchRadiusKm !== user.matchRadiusKm) {
          onUserUpdate(res.user);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [user.id, tasteKey],
  );

  useEffect(() => {
    loadMatches(radius);
  }, [loadMatches, radius]);

  const matches = data?.matches || [];
  const outOfRange = data?.outOfRange || [];
  const outOfAge = data?.outOfAge || [];
  const stats = data?.stats;
  const ageRange = data?.ageRange || {
    min: Math.max(18, (user.age || 25) - 2),
    max: (user.age || 25) + 2,
  };
  const filteredTotal = outOfRange.length + outOfAge.length;

  const handleRadarClick = (m) => {
    if (m.dotsUnlocked) onOpenWorkspace(m);
    else onUnlockDots(m);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Clean Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0] sm:text-3xl">
            Matches for {user.name}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 text-zinc-300">
              <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
              {user.city}
            </span>
            <span className="text-zinc-600">•</span>
            <span>
              <span className="font-mono font-semibold text-zinc-200">{radius} km</span> radius
            </span>
            <span className="text-zinc-600">•</span>
            <span>
              Ages{' '}
              <span className="font-mono font-semibold text-[#CCFF00]">
                {ageRange.min}–{ageRange.max}
              </span>{' '}
              (±2 yrs)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTasteTune}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#121215] px-4 py-2 text-xs font-semibold text-[#F5F5F0] transition hover:border-[#FF3B5C]/50 hover:text-[#FF3B5C]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Tune Taste
          </button>
          <button
            type="button"
            onClick={() => loadMatches(radius)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#121215] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Discovery Bar: Radius Control + GPS Radar */}
      <div className="mt-6 grid items-stretch gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.07] bg-[#121215] p-5 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-bold text-[#F5F5F0]">Distance Radius</span>
                <span className="rounded-lg bg-[#CCFF00]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#CCFF00]">
                  {radius} km
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0B0B0D] p-1">
                {[30, 35, 40].map((km) => {
                  const active = radius === km;
                  return (
                    <button
                      key={km}
                      type="button"
                      onClick={() => setRadius(km)}
                      className={`relative rounded-full px-3.5 py-1 font-mono text-[11px] font-bold transition ${
                        active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="radiusTab"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-[#F5F5F0]"
                        />
                      )}
                      <span className="relative z-10">{km} km</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <input
              type="range"
              min={30}
              max={40}
              step={1}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              style={{
                '--pct': `${((radius - 30) / 10) * 100}%`,
                '--thumb-ring': '#CCFF00',
              }}
              className="sr-range mt-4"
            />
            <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
              <span>30 km · Core</span>
              <span>35 km · + Rajpura</span>
              <span>40 km · + Solan</span>
            </div>
          </div>

          {stats && (
            <div className="grid grid-cols-3 divide-x divide-white/[0.07] rounded-xl border border-white/[0.06] bg-[#0B0B0D] py-3 text-center sm:text-left">
              <div className="px-4">
                <div className="font-mono text-lg font-bold text-[#F5F5F0]">
                  <AnimatedNumber value={stats.shown} />{' '}
                  <span className="text-xs font-normal text-zinc-500">/ {stats.inRadius}</span>
                </div>
                <div className="text-[11px] text-zinc-500">Matches shown</div>
              </div>
              <div className="px-4">
                <div className="font-mono text-lg font-bold text-[#CCFF00]">
                  <AnimatedNumber value={matches[0]?.compatibility || 0} suffix="%" />
                </div>
                <div className="text-[11px] text-zinc-500">Top taste sync</div>
              </div>
              <div className="px-4">
                <div className="font-mono text-lg font-bold text-[#FF3B5C]">
                  <AnimatedNumber value={filteredTotal} />
                </div>
                <div className="text-[11px] text-zinc-500">Filtered out</div>
              </div>
            </div>
          )}

          {/* Collapsible Distance & Age Exclusion Summary */}
          {filteredTotal > 0 && (
            <div className="border-t border-white/[0.06] pt-3">
              <button
                type="button"
                onClick={() => setShowFiltered((v) => !v)}
                className="flex w-full items-center justify-between text-left text-xs text-zinc-400 transition hover:text-zinc-200"
              >
                <span>
                  Filtered out:{' '}
                  <strong className="font-mono text-zinc-300">{outOfRange.length}</strong> outside{' '}
                  <span className="font-mono">{radius} km</span> ·{' '}
                  <strong className="font-mono text-zinc-300">{outOfAge.length}</strong> outside ages{' '}
                  <span className="font-mono">
                    {ageRange.min}–{ageRange.max}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#F5F5F0]">
                  {showFiltered ? 'Hide' : 'Details'}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${showFiltered ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              <AnimatePresence>
                {showFiltered && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 space-y-2.5 pt-1">
                      {outOfRange.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-[11px] font-medium text-zinc-500">
                            Beyond {radius} km:
                          </span>
                          {outOfRange.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onMouseEnter={() => setHoveredMatchId(o.id)}
                              onMouseLeave={() => setHoveredMatchId(null)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] transition ${
                                hoveredMatchId === o.id
                                  ? 'border-[#FF3B5C] bg-[#FF3B5C]/15 text-[#F5F5F0]'
                                  : 'border-white/[0.08] bg-[#0B0B0D] text-zinc-400'
                              }`}
                            >
                              <strong className="font-medium text-zinc-200">{o.name}</strong>
                              <span>{o.city}</span>
                              <span className="font-mono text-[#FF3B5C]">{o.distanceKm} km</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {outOfAge.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-[11px] font-medium text-zinc-500">
                            Outside {ageRange.min}–{ageRange.max} yrs:
                          </span>
                          {outOfAge.map((o) => (
                            <span
                              key={o.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0B0B0D] px-2.5 py-0.5 text-[11px] text-zinc-400"
                            >
                              <strong className="font-medium text-zinc-200">{o.name}</strong>
                              <span className="font-mono text-[#FF3B5C]">{o.age} yrs</span>
                              <span className="font-mono">{o.distanceKm} km</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <GeoRadarMap
            user={user}
            radiusKm={radius}
            matches={matches}
            outOfRange={outOfRange}
            hoveredId={hoveredMatchId}
            onHover={setHoveredMatchId}
            onSelectMatch={handleRadarClick}
          />
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-4 text-sm text-[#FF6B84]">
          {error}
        </div>
      )}

      {/* Match Grid Section Header */}
      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-[#F5F5F0]">
          Local Matches ({matches.length})
        </h2>
        <span className="text-xs text-zinc-500">Ranked by 15-point cosine similarity</span>
      </div>

      {/* Match Cards Grid */}
      {loading && !data ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-white/[0.07] bg-[#121215] p-5"
            />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-10 text-center">
          <p className="font-display text-lg font-bold text-[#F5F5F0]">
            No profiles inside {radius} km and ages {ageRange.min}–{ageRange.max} yet
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Slide the distance radius toward 40 km or open Filtered out details above.
          </p>
        </div>
      ) : (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {matches.map((m, idx) => {
            const p = m.profile;
            const isHighlighted = hoveredMatchId === m.matchId;

            return (
              <motion.article
                key={m.matchId}
                layout
                variants={cardVariants}
                transition={{ layout: { type: 'spring', stiffness: 280, damping: 26 } }}
                onMouseEnter={() => setHoveredMatchId(m.matchId)}
                onMouseLeave={() => setHoveredMatchId(null)}
                className={`flex flex-col justify-between rounded-2xl border bg-[#121215] p-5 transition duration-200 hover:-translate-y-0.5 ${
                  isHighlighted
                    ? 'border-[#CCFF00]/65 shadow-xl shadow-[#CCFF00]/10'
                    : 'border-white/[0.07] hover:border-white/20'
                }`}
              >
                <div>
                  {/* Clean Identity Row + Sync Gauge */}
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

                  {/* Metadata Strip */}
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

                  {/* Bio */}
                  <p className="mt-3 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-zinc-400">
                    {p.bio ? `“${p.bio}”` : 'Taste profile calibrated and ready to connect.'}
                  </p>

                  {/* Shared Traits */}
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

                  {/* 4-Pillar Bars */}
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
                              transition={{ duration: 0.55, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Card Action */}
                <div className="mt-5">
                  {m.dotsUnlocked ? (
                    <MagneticButton
                      type="button"
                      onClick={() => onOpenWorkspace(m)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-4 py-2.5 text-xs font-extrabold text-[#0B0B0D] transition hover:bg-[#d9ff33]"
                    >
                      <MessageSquareHeart className="h-4 w-4" />
                      Open Chat &amp; Dates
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
    </div>
  );
}
