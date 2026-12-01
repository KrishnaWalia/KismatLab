import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  MapPinOff,
  MessageSquareHeart,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api.js';
import {
  avatarTone,
  CATEGORY_COLOR,
  editorialBackdrop,
  initialsOf,
} from '../lib/avatar.js';
import AnimatedNumber from './AnimatedNumber.jsx';
import GeoRadarMap from './GeoRadarMap.jsx';
import MagneticButton from './MagneticButton.jsx';

const EASE = [0.22, 1, 0.36, 1];

function SyncGauge({ value }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(99, Math.max(0, value)) / 100) * circ;

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90">
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="#0B0B0D"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="4"
        />
        <motion.circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="#CCFF00"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.75, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-mono text-xs font-bold text-[#CCFF00]">
          <AnimatedNumber value={value} suffix="%" />
        </span>
        <span className="mt-0.5 font-mono text-[7.5px] font-bold uppercase text-zinc-400">
          SYNC
        </span>
      </div>
    </div>
  );
}

const gridVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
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

  const handleRadarClick = (m) => {
    if (m.dotsUnlocked) onOpenWorkspace(m);
    else onUnlockDots(m);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#141417] px-3 py-1 font-mono text-[11px] font-medium text-zinc-300">
              <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
              {user.city} · {user.latitude?.toFixed(3)}°N, {user.longitude?.toFixed(3)}°E
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#CCFF00]">
              AGE {ageRange.min}–{ageRange.max} (±2 STRICT)
            </div>
          </div>
          <h1 className="font-display mt-3 text-3xl font-extrabold text-[#F5F5F0] sm:text-4xl">
            Local Telemetry Matches for {user.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Strictly filtered inside <span className="font-mono text-[#CCFF00]">{radius} KM</span>{' '}
            and ages <span className="font-mono text-[#CCFF00]">{ageRange.min}–{ageRange.max}</span>{' '}
            (±2 yrs), then ranked by 15-point cosine similarity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTasteTune}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#141417] px-4 py-2 text-xs font-bold text-[#F5F5F0] transition hover:border-[#FF3B5C]/50 hover:text-[#FF3B5C]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Tune Vectors
          </button>
          <button
            type="button"
            onClick={() => loadMatches(radius)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#141417] px-3.5 py-2 font-mono text-[11px] font-semibold text-zinc-300 transition hover:border-white/25 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            SYNC
          </button>
        </div>
      </div>

      {/* Top HUD: Radius Control + GPS Radar */}
      <div className="mt-6 grid items-stretch gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#141417] p-6 shadow-xl lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-display text-base font-bold text-[#F5F5F0]">
                  Geo-Fence Radius HUD
                </span>
                <span className="rounded-lg bg-[#CCFF00] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B0B0D]">
                  {radius} KM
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
                      <span className="relative z-10">{km} KM</span>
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
              className="sr-range mt-5"
            />
            <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500">
              <span>30 KM // CHANDIGARH CORE</span>
              <span>35 KM // + RAJPURA</span>
              <span>40 KM // + SOLAN / FATEHGARH</span>
            </div>
          </div>

          {stats && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D] px-4 py-3">
                <div className="font-mono text-xl font-bold text-[#F5F5F0]">
                  <AnimatedNumber value={stats.shown} />{' '}
                  <span className="text-xs font-normal text-zinc-500">/ {stats.inRadius} IN FENCE</span>
                </div>
                <div className="font-mono text-[10px] text-zinc-500">TOP COSINE RANKED</div>
              </div>
              <div className="rounded-2xl border border-[#CCFF00]/20 bg-[#CCFF00]/[0.06] px-4 py-3">
                <div className="font-mono text-xl font-bold text-[#CCFF00]">
                  <AnimatedNumber value={matches[0]?.compatibility || 0} suffix="%" />
                </div>
                <div className="font-mono text-[10px] text-[#CCFF00]/80">PEAK LIFESTYLE SYNC</div>
              </div>
              <div className="col-span-2 rounded-2xl border border-white/[0.06] bg-[#0B0B0D] px-4 py-3 sm:col-span-1">
                <div className="font-mono text-xl font-bold text-[#FF3B5C]">
                  <AnimatedNumber value={stats.outOfRange} />
                </div>
                <div className="font-mono text-[10px] text-zinc-500">OUTSIDE {radius}KM</div>
              </div>
            </div>
          )}

          {outOfRange.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3.5">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                <MapPinOff className="h-3.5 w-3.5 text-[#FF3B5C]" />
                Excluded (&gt;{radius}KM):
              </span>
              {outOfRange.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onMouseEnter={() => setHoveredMatchId(o.id)}
                  onMouseLeave={() => setHoveredMatchId(null)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] transition ${
                    hoveredMatchId === o.id
                      ? 'border-[#FF3B5C] bg-[#FF3B5C]/15 text-[#F5F5F0]'
                      : 'border-white/[0.08] bg-[#0B0B0D] text-zinc-400'
                  }`}
                >
                  <strong className="text-zinc-200">{o.name}</strong> · {o.city} ·{' '}
                  <span className="text-[#FF3B5C]">{o.distanceKm} KM</span>
                </button>
              ))}
            </div>
          )}

          {outOfAge.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Excluded (outside {ageRange.min}–{ageRange.max} yrs):
              </span>
              {outOfAge.map((o) => (
                <span
                  key={o.id}
                  className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400"
                >
                  <strong className="text-zinc-200">{o.name}</strong> ·{' '}
                  <span className="text-[#FF3B5C]">{o.age} yrs</span> · {o.distanceKm} KM
                </span>
              ))}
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
        <div className="mt-6 rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-4 text-sm text-[#FF6B84]">
          {error}
        </div>
      )}

      {/* Kinetic Match Cards Grid */}
      {loading && !data ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-3xl border border-white/[0.08] bg-[#141417] p-5"
            />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-white/[0.08] bg-[#141417] p-10 text-center">
          <p className="font-display text-lg font-bold text-[#F5F5F0]">
            No profiles inside {radius} km and age {ageRange.min}–{ageRange.max} yet
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Slide the geo-fence toward 40 KM or check the excluded age/distance chips above.
          </p>
        </div>
      ) : (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="visible"
          className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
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
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl border bg-[#141417] transition duration-200 hover:-translate-y-1 ${
                  isHighlighted
                    ? 'border-[#CCFF00]/70 shadow-2xl shadow-[#CCFF00]/10'
                    : 'border-white/[0.08] shadow-xl shadow-black/40 hover:border-white/20'
                }`}
              >
                <div>
                  {/* Zoom-on-hover editorial banner */}
                  <div className="relative h-28 overflow-hidden border-b border-white/[0.06]">
                    <div
                      className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{ background: editorialBackdrop(p.name) }}
                    />
                    <div className="bg-telemetry-grid absolute inset-0 opacity-40" />

                    <div className="relative flex h-full items-start justify-between p-4">
                      <span className="rounded-full border border-white/15 bg-[#0B0B0D]/75 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#F5F5F0] backdrop-blur-sm">
                        RANK #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="rounded-full border border-[#CCFF00]/30 bg-[#0B0B0D]/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#CCFF00] backdrop-blur-sm">
                        {m.distanceKm} KM AWAY
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    {/* Profile header + circular telemetry gauge */}
                    <div className="-mt-10 flex items-end justify-between gap-3">
                      <div className="flex items-end gap-3">
                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#141417] bg-gradient-to-br text-base font-extrabold text-white shadow-lg ${avatarTone(
                            p.name,
                          )}`}
                        >
                          {initialsOf(p.name)}
                        </div>
                        <div className="pb-0.5">
                          <h2 className="font-display text-xl font-extrabold text-[#F5F5F0]">
                            {p.name}, {p.age}
                          </h2>
                          <p className="text-xs text-zinc-400">
                            {p.occupation || 'Local member'} · {p.city}
                          </p>
                        </div>
                      </div>

                      <SyncGauge value={m.compatibility} />
                    </div>

                    {/* Shared Tags */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {m.sharedTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/[0.1] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F5F5F0]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {p.bio && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        “{p.bio}”
                      </p>
                    )}

                    {/* Category telemetry bars */}
                    <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-white/[0.06] bg-[#0B0B0D] p-3">
                      {m.categories.map((cat) => {
                        const barColor = CATEGORY_COLOR[cat.key]?.bar || '#FF3B5C';
                        return (
                          <div key={cat.key}>
                            <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                              <span>{cat.label}</span>
                              <span className="font-bold text-[#F5F5F0]">{cat.sync}%</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${cat.sync}%` }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: barColor }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Magnetic CTA */}
                    <div className="mt-5">
                      {m.dotsUnlocked ? (
                        <MagneticButton
                          type="button"
                          onClick={() => onOpenWorkspace(m)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#CCFF00] px-4 py-3 text-xs font-extrabold text-[#0B0B0D] shadow-lg shadow-[#CCFF00]/15 transition hover:bg-[#d9ff33]"
                        >
                          <MessageSquareHeart className="h-4 w-4" />
                          Open Workspace &amp; Live Chat
                        </MagneticButton>
                      ) : (
                        <MagneticButton
                          type="button"
                          onClick={() => onUnlockDots(m)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-4 py-3 text-xs font-extrabold text-white shadow-lg shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b]"
                        >
                          <Sparkles className="h-4 w-4" />
                          Unlock &amp; Connect
                        </MagneticButton>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
