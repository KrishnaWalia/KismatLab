import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  MapPin,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import AnimatedNumber from './AnimatedNumber.jsx';

const EASE = [0.22, 1, 0.36, 1];

function DualScoreBar({ meScore, partnerScore, accent = 'lime' }) {
  const toPct = (v) => ((Math.min(10, Math.max(1, v)) - 1) / 9) * 100;
  const pMe = toPct(meScore);
  const pPartner = toPct(partnerScore);
  const left = Math.min(pMe, pPartner);
  const width = Math.abs(pMe - pPartner);

  return (
    <div className="relative mt-2.5 h-2 w-full rounded-full bg-white/[0.08]">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(width, 3)}%` }}
        transition={{ duration: 0.55, ease: EASE }}
        className={`absolute top-0 h-2 rounded-full ${
          accent === 'lime' ? 'bg-[#CCFF00]/45' : 'bg-[#FF3B5C]/45'
        }`}
        style={{ left: `${left}%` }}
      />
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        title={`You: ${meScore}/10`}
        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#FF3B5C]"
        style={{ left: `${pMe}%` }}
      />
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        title={`Match: ${partnerScore}/10`}
        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#CCFF00]"
        style={{ left: `${pPartner}%` }}
      />
    </div>
  );
}

const TIMELINE_MODE = {
  first_date: 'deals',
  six_month: 'weekend',
  long_term: 'trip',
};

export default function CompatibilityPanel({ report, loading, error, onOpenPlanner }) {
  const [selectedStage, setSelectedStage] = useState('first_date');

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-44 animate-pulse rounded-3xl border border-white/[0.08] bg-[#141417]"
          />
        ))}
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="rounded-3xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-5 text-sm text-[#FF6B84]">
        {error || 'Could not load compatibility report.'}
      </div>
    );
  }

  const { match, me, partner, sharedTags, categories, clicks, compromises, futureScope } = report;

  return (
    <div className="space-y-5">
      {/* Summary Telemetry Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF3B5C]">
              COMPATIBILITY TELEMETRY
            </span>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[#F5F5F0]">
              {me.name} &amp; {partner.name}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {partner.occupation || 'Local match'} · {partner.city}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-2xl border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-3.5 py-2 text-center">
              <div className="font-mono text-xl font-bold leading-none text-[#CCFF00]">
                <AnimatedNumber value={match.compatibility} suffix="%" />
              </div>
              <div className="mt-1 font-mono text-[9px] font-semibold uppercase text-[#CCFF00]/80">
                SYNC
              </div>
            </div>
            {match.intuitionScore !== null && match.intuitionScore !== undefined && (
              <div className="rounded-2xl border border-[#FF3B5C]/30 bg-[#FF3B5C]/10 px-3 py-2 text-center">
                <div className="font-mono text-xl font-bold leading-none text-[#FF3B5C]">
                  {match.intuitionScore}/5
                </div>
                <div className="mt-1 font-mono text-[9px] font-semibold uppercase text-[#FF6B84]">
                  DOTS
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#CCFF00]">
            <MapPin className="h-3 w-3 text-[#FF3B5C]" />
            {match.distanceKm} KM APART
          </span>
          {sharedTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/[0.08] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Dark-Mode Recharts Radar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.05, ease: EASE }}
        className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-extrabold text-[#F5F5F0]">
              4-Pillar Lifestyle Radar
            </h3>
            <p className="font-mono text-[11px] text-zinc-400">
              <span className="text-[#FF3B5C]">{me.name}</span> vs{' '}
              <span className="text-[#CCFF00]">{partner.name}</span> (1–10 scale)
            </p>
          </div>
          <Compass className="h-4 w-4 text-[#CCFF00]" />
        </div>

        <div className="mt-2 h-[265px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={categories}>
              <PolarGrid stroke="rgba(255,255,255,0.12)" />
              <PolarAngleAxis
                dataKey="label"
                tick={{ fill: '#F5F5F0', fontSize: 11, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 10]}
                tick={{ fill: '#71717A', fontSize: 10 }}
                tickCount={6}
              />
              <Radar
                name={me.name}
                dataKey="me"
                stroke="#FF3B5C"
                fill="#FF3B5C"
                fillOpacity={0.26}
                strokeWidth={2.2}
              />
              <Radar
                name={partner.name}
                dataKey="partner"
                stroke="#CCFF00"
                fill="#CCFF00"
                fillOpacity={0.2}
                strokeWidth={2.2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B0B0D',
                  borderColor: 'rgba(255,255,255,0.14)',
                  borderRadius: '14px',
                  color: '#F5F5F0',
                  fontSize: '12px',
                }}
                itemStyle={{ fontWeight: 600 }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px', color: '#F5F5F0' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {categories.map((c) => (
            <div
              key={c.key}
              className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D] px-2.5 py-2 text-center"
            >
              <div className="font-mono text-[9.5px] uppercase text-zinc-400">{c.label}</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-[#CCFF00]">
                <AnimatedNumber value={c.sync} suffix="%" />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Where You Click & Where You Compromise */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div className="rounded-3xl border border-[#CCFF00]/20 bg-[#141417] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#CCFF00]">
              <CheckCircle2 className="h-4 w-4" />
              <h3 className="font-display text-sm font-extrabold text-[#F5F5F0]">
                Where You Click
              </h3>
            </div>
            <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" />
                {me.name}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
                {partner.name}
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-2.5">
            {clicks.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D] p-3"
              >
                <div className="text-xs font-bold text-[#F5F5F0]">{item.headline}</div>
                <DualScoreBar meScore={item.me} partnerScore={item.partner} accent="lime" />
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-zinc-400">
                  <span className="text-[#FF6B84]">
                    {me.name}: {item.me}/10
                  </span>
                  <span className="text-[#CCFF00]">
                    {partner.name}: {item.partner}/10
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#FF3B5C]/25 bg-[#141417] p-4">
          <div className="flex items-center gap-2 text-[#FF3B5C]">
            <Scale className="h-4 w-4" />
            <h3 className="font-display text-sm font-extrabold text-[#F5F5F0]">
              Where You Compromise
            </h3>
          </div>
          <div className="mt-3 space-y-2.5">
            {compromises.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D] p-3"
              >
                <div className="text-xs font-bold text-[#F5F5F0]">{item.headline}</div>
                <DualScoreBar meScore={item.me} partnerScore={item.partner} accent="crimson" />
                <div className="mt-2 font-mono text-[10px] font-semibold text-[#FF6B84]">
                  {me.name} {item.me}/10 vs {partner.name} {item.partner}/10
                </div>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400">{item.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Stage Interactive Timeline */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-extrabold text-[#F5F5F0]">
              3-Stage Future Scope Timeline
            </h3>
            <p className="font-mono text-[11px] text-zinc-400">
              SELECT A HORIZON TO BLEND THAT STAGE
            </p>
          </div>
          <TrendingUp className="h-4 w-4 text-[#CCFF00]" />
        </div>

        <div className="relative mt-4 space-y-3 before:absolute before:bottom-3 before:left-3.5 before:top-3 before:w-px before:bg-white/[0.1]">
          {futureScope.map((tier, idx) => {
            const active = selectedStage === tier.key;
            const dotTone =
              idx === 0 ? 'bg-[#FF3B5C]' : idx === 1 ? 'bg-[#CCFF00]' : 'bg-[#10B981]';
            const mode = TIMELINE_MODE[tier.key] || 'deals';

            return (
              <div key={tier.key} className="relative pl-9">
                <span
                  className={`absolute left-1.5 top-2 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-[#141417] ${dotTone}`}
                >
                  <Sparkles className="h-2 w-2 text-[#0B0B0D]" />
                </span>

                <div
                  onClick={() => setSelectedStage(tier.key)}
                  className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                    active
                      ? 'border-[#CCFF00]/50 bg-[#0B0B0D]'
                      : 'border-white/[0.06] bg-[#0B0B0D]/60 hover:border-white/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#141417] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#CCFF00]">
                        {tier.horizon}
                      </span>
                      <span className="text-xs font-bold text-[#F5F5F0]">{tier.title}</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#F5F5F0]">
                      {tier.score}% · {tier.verdict}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{tier.detail}</p>

                  {active && onOpenPlanner && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPlanner(mode);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF3B5C] hover:text-[#CCFF00]"
                    >
                      Launch {tier.title} Blender
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
