import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
    <div className="relative mt-2.5 h-1.5 w-full rounded-full bg-white/[0.08]">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(width, 3)}%` }}
        transition={{ duration: 0.5, ease: EASE }}
        className={`absolute top-0 h-1.5 rounded-full ${
          accent === 'lime' ? 'bg-[#CCFF00]/45' : 'bg-[#FF3B5C]/45'
        }`}
        style={{ left: `${left}%` }}
      />
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        title={`You: ${meScore}/10`}
        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#FF3B5C]"
        style={{ left: `${pMe}%` }}
      />
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        title={`Match: ${partnerScore}/10`}
        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#CCFF00]"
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
  const [insightTab, setInsightTab] = useState('clicks');

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-44 animate-pulse rounded-2xl border border-white/[0.07] bg-[#121215]"
          />
        ))}
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-5 text-sm text-[#FF6B84]">
        {error || 'Could not load compatibility report.'}
      </div>
    );
  }

  const { match, me, partner, sharedTags, categories, clicks, compromises, futureScope } = report;

  return (
    <div className="space-y-5">
      {/* Compact Compatibility Summary + 4-Pillar Radar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5F5F0]">
              <Compass className="h-4 w-4 text-[#CCFF00]" />
              <span>4-Pillar Lifestyle Radar</span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              <span className="font-medium text-[#FF3B5C]">{me.name}</span> vs{' '}
              <span className="font-medium text-[#CCFF00]">{partner.name}</span> (1–10 scale)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-xl border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-3 py-1.5 text-center">
              <div className="font-mono text-sm font-bold leading-none text-[#CCFF00]">
                <AnimatedNumber value={match.compatibility} suffix="%" />
              </div>
              <div className="mt-0.5 text-[10px] text-[#CCFF00]/80">Sync</div>
            </div>
            {match.intuitionScore !== null && match.intuitionScore !== undefined && (
              <div className="rounded-xl border border-[#FF3B5C]/25 bg-[#FF3B5C]/10 px-3 py-1.5 text-center">
                <div className="font-mono text-sm font-bold leading-none text-[#FF3B5C]">
                  {match.intuitionScore}/5
                </div>
                <div className="mt-0.5 text-[10px] text-[#FF6B84]">Dots</div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-2 h-[245px] w-full">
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
                fillOpacity={0.24}
                strokeWidth={2}
              />
              <Radar
                name={partner.name}
                dataKey="partner"
                stroke="#CCFF00"
                fill="#CCFF00"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B0B0D',
                  borderColor: 'rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  color: '#F5F5F0',
                  fontSize: '12px',
                }}
                itemStyle={{ fontWeight: 600 }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '4px', color: '#F5F5F0' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 grid grid-cols-4 gap-2">
          {categories.map((c) => (
            <div
              key={c.key}
              className="rounded-xl border border-white/[0.06] bg-[#0B0B0D] px-2 py-2 text-center"
            >
              <div className="truncate text-[10px] text-zinc-400">{c.label}</div>
              <div className="mt-0.5 font-mono text-xs font-bold text-[#CCFF00]">
                <AnimatedNumber value={c.sync} suffix="%" />
              </div>
            </div>
          ))}
        </div>

        {sharedTags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-3.5">
            {sharedTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/[0.07] bg-[#0B0B0D] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Clean Tabbed Insights Card: Clicks vs Compromises */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#0B0B0D] p-1">
            <button
              type="button"
              onClick={() => setInsightTab('clicks')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                insightTab === 'clicks'
                  ? 'bg-[#CCFF00] text-[#0B0B0D]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Where You Click ({clicks.length})
            </button>
            <button
              type="button"
              onClick={() => setInsightTab('compromises')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                insightTab === 'compromises'
                  ? 'bg-[#FF3B5C] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              Compromises ({compromises.length})
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-zinc-400">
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

        <AnimatePresence mode="wait">
          {insightTab === 'clicks' ? (
            <motion.div
              key="clicks"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="mt-4 divide-y divide-white/[0.06]"
            >
              {clicks.map((item) => (
                <div key={item.id} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F5F5F0]">{item.headline}</span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      <span className="text-[#FF6B84]">{item.me}</span> /{' '}
                      <span className="text-[#CCFF00]">{item.partner}</span>
                    </span>
                  </div>
                  <DualScoreBar meScore={item.me} partnerScore={item.partner} accent="lime" />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="compromises"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="mt-4 divide-y divide-white/[0.06]"
            >
              {compromises.map((item) => (
                <div key={item.id} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F5F5F0]">{item.headline}</span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      <span className="text-[#FF6B84]">{item.me}</span> vs{' '}
                      <span className="text-[#CCFF00]">{item.partner}</span>
                    </span>
                  </div>
                  <DualScoreBar meScore={item.me} partnerScore={item.partner} accent="crimson" />
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.tip}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3-Stage Future Scope Timeline */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#F5F5F0]">
              Future Scope Timeline
            </h3>
            <p className="text-xs text-zinc-400">Select a stage to plan together</p>
          </div>
          <TrendingUp className="h-4 w-4 text-[#CCFF00]" />
        </div>

        <div className="relative mt-4 space-y-3 before:absolute before:bottom-3 before:left-3.5 before:top-3 before:w-px before:bg-white/[0.08]">
          {futureScope.map((tier, idx) => {
            const active = selectedStage === tier.key;
            const dotTone =
              idx === 0 ? 'bg-[#FF3B5C]' : idx === 1 ? 'bg-[#CCFF00]' : 'bg-[#10B981]';
            const mode = TIMELINE_MODE[tier.key] || 'deals';

            return (
              <div key={tier.key} className="relative pl-9">
                <span
                  className={`absolute left-1.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-[#121215] ${dotTone}`}
                >
                  <Sparkles className="h-2 w-2 text-[#0B0B0D]" />
                </span>

                <div
                  onClick={() => setSelectedStage(tier.key)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition ${
                    active
                      ? 'border-[#CCFF00]/45 bg-[#0B0B0D]'
                      : 'border-white/[0.06] bg-[#0B0B0D]/60 hover:border-white/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#121215] px-2 py-0.5 text-[11px] font-semibold text-[#CCFF00]">
                        {tier.horizon}
                      </span>
                      <span className="text-xs font-bold text-[#F5F5F0]">{tier.title}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-zinc-200">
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
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#FF3B5C] transition hover:text-[#CCFF00]"
                    >
                      Launch {tier.title} Planner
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
