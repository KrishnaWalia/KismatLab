import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPinOff, Users } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber.jsx';
import GeoRadarMap from './GeoRadarMap.jsx';

export default function RadarView({
  user,
  radius,
  onRadiusChange,
  matchData,
  onUnlockDots,
  onOpenChat,
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [filterTab, setFilterTab] = useState('radius');

  const matches = matchData?.matches || [];
  const outOfRange = matchData?.outOfRange || [];
  const outOfAge = matchData?.outOfAge || [];
  const stats = matchData?.stats;
  const ageRange = matchData?.ageRange || {
    min: Math.max(18, (user.age || 25) - 2),
    max: (user.age || 25) + 2,
  };

  const handleSelectMatch = (m) => {
    if (m.dotsUnlocked) onOpenChat(m);
    else onUnlockDots(m);
  };

  return (
    <div>
      <div className="border-b border-white/[0.06] pb-5">
        <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0]">Distance Radar</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Interactive geo-fence visualization centered on {user.city} ({radius} km limit · ages{' '}
          {ageRange.min}–{ageRange.max}).
        </p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Spacious Interactive Radar Map */}
        <div className="lg:col-span-6">
          <GeoRadarMap
            user={user}
            radiusKm={radius}
            matches={matches}
            outOfRange={outOfRange}
            hoveredId={hoveredId}
            onHover={setHoveredId}
            onSelectMatch={handleSelectMatch}
            large
          />
        </div>

        {/* Right: Radius Controls & Filter Transparency */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#F5F5F0]">Geo-Fence Radius</span>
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
                      onClick={() => onRadiusChange(km)}
                      className={`relative rounded-full px-3 py-1 font-mono text-[11px] font-bold transition ${
                        active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="radarRadiusPill"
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
              onChange={(e) => onRadiusChange(Number(e.target.value))}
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

            <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.07] rounded-xl border border-white/[0.06] bg-[#0B0B0D] py-3 text-center">
              <div>
                <div className="font-mono text-lg font-bold text-[#F5F5F0]">
                  <AnimatedNumber value={stats?.inRadius ?? matches.length} />
                </div>
                <div className="text-[11px] text-zinc-500">In Range</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#CCFF00]">
                  <AnimatedNumber value={matches[0]?.compatibility || 0} suffix="%" />
                </div>
                <div className="text-[11px] text-zinc-500">Top Sync</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#FF3B5C]">
                  <AnimatedNumber value={outOfRange.length + outOfAge.length} />
                </div>
                <div className="text-[11px] text-zinc-500">Filtered Out</div>
              </div>
            </div>
          </div>

          {/* Filter Transparency Card */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#0B0B0D] p-1">
              <button
                type="button"
                onClick={() => setFilterTab('radius')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  filterTab === 'radius'
                    ? 'bg-[#F5F5F0] text-[#0B0B0D]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <MapPinOff className="h-3.5 w-3.5" />
                Outside {radius} km ({outOfRange.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('age')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  filterTab === 'age'
                    ? 'bg-[#F5F5F0] text-[#0B0B0D]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Outside Age ±2 ({outOfAge.length})
              </button>
            </div>

            <div className="mt-4 max-h-64 divide-y divide-white/[0.06] overflow-y-auto scrollbar-thin">
              {filterTab === 'radius' ? (
                outOfRange.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">
                    No age-eligible profiles outside {radius} km.
                  </p>
                ) : (
                  outOfRange.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(o.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={`flex w-full items-center justify-between px-2 py-2.5 text-left text-xs transition ${
                        hoveredId === o.id ? 'bg-[#FF3B5C]/10 text-[#F5F5F0]' : 'text-zinc-300'
                      }`}
                    >
                      <div>
                        <span className="font-semibold text-[#F5F5F0]">{o.name}</span>,{' '}
                        <span className="font-mono text-zinc-400">{o.age}</span> ·{' '}
                        <span className="text-zinc-400">{o.city}</span>
                      </div>
                      <span className="font-mono font-semibold text-[#FF3B5C]">
                        {o.distanceKm} km
                      </span>
                    </button>
                  ))
                )
              ) : outOfAge.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  No local profiles excluded by the {ageRange.min}–{ageRange.max} age window.
                </p>
              ) : (
                outOfAge.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between px-2 py-2.5 text-xs text-zinc-300"
                  >
                    <div>
                      <span className="font-semibold text-[#F5F5F0]">{o.name}</span> ·{' '}
                      <span className="text-zinc-400">{o.city}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-[#FF3B5C]">{o.age} yrs</span>
                      <span className="text-zinc-400">{o.distanceKm} km</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
