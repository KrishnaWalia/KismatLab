import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Compass, MapPin } from 'lucide-react';

const CENTER = 160;
const MAX_KM = 56;
const MAX_PX = 140;
const SCALE = MAX_PX / MAX_KM;

function projectPoint(user, targetLat, targetLng, fallbackDistKm) {
  if (!Number.isFinite(targetLat) || !Number.isFinite(targetLng)) {
    return { x: CENTER, y: CENTER, clampedDist: fallbackDistKm || 0 };
  }
  const dLatKm = (targetLat - user.latitude) * 111.32;
  const dLngKm =
    (targetLng - user.longitude) * 111.32 * Math.cos((user.latitude * Math.PI) / 180);
  const rawDist = Math.hypot(dLatKm, dLngKm);
  if (rawDist < 0.05) return { x: CENTER, y: CENTER, clampedDist: 0 };

  const clamped = Math.min(rawDist, MAX_KM - 1.5);
  const factor = clamped / rawDist;
  return {
    x: CENTER + dLngKm * factor * SCALE,
    y: CENTER - dLatKm * factor * SCALE,
    clampedDist: rawDist,
  };
}

export default function GeoRadarMap({
  user,
  radiusKm,
  matches = [],
  outOfRange = [],
  hoveredId,
  onHover,
  onSelectMatch,
}) {
  const fenceR = radiusKm * SCALE;

  const projectedMatches = useMemo(
    () =>
      matches.map((m, i) => ({
        ...m,
        rank: i + 1,
        pt: projectPoint(user, m.profile?.latitude, m.profile?.longitude, m.distanceKm),
      })),
    [matches, user.latitude, user.longitude],
  );

  const projectedOut = useMemo(
    () =>
      outOfRange.map((o) => ({
        ...o,
        pt: projectPoint(user, o.latitude, o.longitude, o.distanceKm),
      })),
    [outOfRange, user.latitude, user.longitude],
  );

  const activeItem =
    projectedMatches.find((m) => m.matchId === hoveredId) ||
    projectedOut.find((o) => o.id === hoveredId) ||
    null;

  const rad = (50 * Math.PI) / 180;
  const sx = CENTER + fenceR * Math.sin(rad);
  const sy = CENTER - fenceR * Math.cos(rad);
  const sweepPath = `M ${CENTER} ${CENTER} L ${CENTER} ${CENTER - fenceR} A ${fenceR} ${fenceR} 0 0 1 ${sx.toFixed(
    2,
  )} ${sy.toFixed(2)} Z`;

  return (
    <div className="relative flex h-full flex-col items-center justify-between rounded-3xl border border-white/[0.08] bg-[#141417] p-4 shadow-xl">
      <div className="flex w-full items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F5F5F0]">
          <Compass className="h-3.5 w-3.5 text-[#CCFF00]" />
          GPS RADAR HUD
        </span>
        <span className="rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#CCFF00]">
          {radiusKm} KM FENCE
        </span>
      </div>

      <div className="relative mt-2 w-full max-w-[275px]">
        <svg viewBox="0 0 320 320" className="w-full select-none overflow-visible">
          <defs>
            <radialGradient id="dark-fence-fill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#CCFF00" stopOpacity="0.02" />
              <stop offset="85%" stopColor="#CCFF00" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#CCFF00" stopOpacity="0.16" />
            </radialGradient>
            <linearGradient id="dark-sweep-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CCFF00" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#CCFF00" stopOpacity="0" />
            </linearGradient>
          </defs>

          <circle cx={CENTER} cy={CENTER} r="146" fill="#0B0B0D" stroke="rgba(255,255,255,0.06)" />

          {[15, 30, 40, 55].map((km) => (
            <g key={km}>
              <circle
                cx={CENTER}
                cy={CENTER}
                r={km * SCALE}
                fill="none"
                stroke={km > 40 ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.12)'}
                strokeWidth="1"
                strokeDasharray={km > 40 ? '3 4' : undefined}
              />
              <text
                x={CENTER + 4}
                y={CENTER - km * SCALE + 10}
                fontSize="8"
                fontFamily="JetBrains Mono"
                fontWeight="600"
                fill="#71717A"
              >
                {km}KM
              </text>
            </g>
          ))}

          <line x1={CENTER} y1="14" x2={CENTER} y2="306" stroke="rgba(255,255,255,0.05)" />
          <line x1="14" y1={CENTER} x2="306" y2={CENTER} stroke="rgba(255,255,255,0.05)" />

          {/* Spring-animated active geo-fence */}
          <motion.circle
            cx={CENTER}
            cy={CENTER}
            initial={false}
            animate={{ r: fenceR }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            fill="url(#dark-fence-fill)"
            stroke="#CCFF00"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* Concentric subtle pulse ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={fenceR * 0.45}
            fill="none"
            stroke="#FF3B5C"
            strokeOpacity="0.35"
            strokeWidth="1"
            className="animate-pulse-ring"
          />

          {/* Sweeping sonar cone */}
          <g className="sr-radar-sweep" style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}>
            <path d={sweepPath} fill="url(#dark-sweep-grad)" />
          </g>

          {/* Out-of-range blips */}
          {projectedOut.map((o) => {
            const isHover = hoveredId === o.id;
            return (
              <g
                key={o.id}
                onMouseEnter={() => onHover?.(o.id)}
                onMouseLeave={() => onHover?.(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={o.pt.x}
                  cy={o.pt.y}
                  r={isHover ? 6.5 : 4.5}
                  fill="#0B0B0D"
                  stroke="#71717A"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />
                <text
                  x={o.pt.x}
                  y={o.pt.y - 8}
                  textAnchor="middle"
                  fontSize="8"
                  fontFamily="JetBrains Mono"
                  fill="#71717A"
                >
                  {o.name}
                </text>
              </g>
            );
          })}

          {/* In-range match blips */}
          {projectedMatches.map((m) => {
            const isHover = hoveredId === m.matchId;
            const color = m.dotsUnlocked ? '#CCFF00' : '#FF3B5C';
            return (
              <g
                key={m.matchId}
                onMouseEnter={() => onHover?.(m.matchId)}
                onMouseLeave={() => onHover?.(null)}
                onClick={() => onSelectMatch?.(m)}
                className="cursor-pointer"
              >
                {isHover && (
                  <circle cx={m.pt.x} cy={m.pt.y} r="13" fill={color} fillOpacity="0.24" />
                )}
                <motion.circle
                  cx={m.pt.x}
                  cy={m.pt.y}
                  animate={{ r: isHover ? 8.5 : 6.5 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  fill={color}
                  stroke="#0B0B0D"
                  strokeWidth="2"
                />
                <text
                  x={m.pt.x}
                  y={m.pt.y - 10}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="#F5F5F0"
                >
                  {m.profile.name}
                </text>
              </g>
            );
          })}

          <circle cx={CENTER} cy={CENTER} r="9" fill="#F5F5F0" fillOpacity="0.16" />
          <circle cx={CENTER} cy={CENTER} r="5" fill="#F5F5F0" stroke="#0B0B0D" strokeWidth="2" />
        </svg>

        <div className="mt-1 flex min-h-[30px] items-center justify-center rounded-xl border border-white/[0.06] bg-[#0B0B0D] px-3 py-1 text-center font-mono text-[10px] text-zinc-400">
          {activeItem ? (
            activeItem.profile ? (
              <span>
                <strong className="text-[#F5F5F0]">{activeItem.profile.name}</strong> ·{' '}
                {activeItem.distanceKm} KM ·{' '}
                <strong className="text-[#CCFF00]">{activeItem.compatibility}% SYNC</strong>
              </span>
            ) : (
              <span>
                <strong className="text-zinc-200">{activeItem.name}</strong> ({activeItem.city}) ·{' '}
                <span className="text-[#FF3B5C]">{activeItem.distanceKm} KM</span> · OUT OF FENCE
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#FF3B5C]" />
              HOVER OR CLICK NODE · {user.city?.split(',')[0].toUpperCase()}
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex w-full items-center justify-center gap-4 font-mono text-[9.5px] text-zinc-400">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" />
          LOCKED
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
          UNLOCKED
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full border border-dashed border-zinc-500" />
          &gt;{radiusKm}KM
        </span>
      </div>
    </div>
  );
}
