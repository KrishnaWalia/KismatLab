import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarHeart,
  Clock,
  MapPin,
  PlaneTakeoff,
  Send,
  Shuffle,
  Sparkles,
  TicketPercent,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { CUISINE_LABELS, formatInr } from '../lib/avatar.js';
import AnimatedNumber from './AnimatedNumber.jsx';
import MagneticButton from './MagneticButton.jsx';

const EASE = [0.22, 1, 0.36, 1];
const TIME_PRESETS = ['Fri 7:30 PM', 'Sat 6:00 PM', 'Sun 11:30 AM', 'Sun 5:30 PM'];

export default function DateTripDrawer({
  open,
  initialMode = 'deals',
  matchId,
  user,
  partnerName,
  onClose,
  onProposeDate,
  onSendPlan,
}) {
  const [mode, setMode] = useState(initialMode);

  const [deals, setDeals] = useState(null);
  const [dealsLoading, setDealsLoading] = useState(false);
  const [scheduledTime, setScheduledTime] = useState(TIME_PRESETS[1]);
  const [proposingId, setProposingId] = useState(null);

  const [weekend, setWeekend] = useState(null);
  const [weekendLoading, setWeekendLoading] = useState(false);
  const [slotPick, setSlotPick] = useState({});

  const [trip, setTrip] = useState(null);
  const [tripLoading, setTripLoading] = useState(false);
  const [selectedDestId, setSelectedDestId] = useState(null);

  const [error, setError] = useState('');

  useEffect(() => {
    if (open) setMode(initialMode);
  }, [open, initialMode]);

  useEffect(() => {
    if (!open || !matchId) return;
    setError('');

    if (mode === 'deals' && !deals) {
      setDealsLoading(true);
      api
        .getMidpointRestaurants(matchId, user.id, 10)
        .then(setDeals)
        .catch((err) => setError(err.message))
        .finally(() => setDealsLoading(false));
    }

    if (mode === 'weekend' && !weekend) {
      setWeekendLoading(true);
      api
        .getWeekendPlan(matchId, user.id)
        .then((res) => {
          setWeekend(res);
          const init = {};
          res.slots.forEach((s) => {
            init[s.key] = s.defaultIndex || 0;
          });
          setSlotPick(init);
        })
        .catch((err) => setError(err.message))
        .finally(() => setWeekendLoading(false));
    }

    if (mode === 'trip' && !trip) {
      setTripLoading(true);
      api
        .getTripPlan(matchId, user.id)
        .then((res) => {
          setTrip(res);
          setSelectedDestId(res.recommendation?.id || null);
        })
        .catch((err) => setError(err.message))
        .finally(() => setTripLoading(false));
    }
  }, [open, mode, matchId, user.id, deals, weekend, trip]);

  if (!open) return null;

  const handlePropose = async (restaurant) => {
    setProposingId(restaurant.id);
    try {
      await onProposeDate(restaurant.id, scheduledTime);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setProposingId(null);
    }
  };

  const shuffleSlot = (slot) => {
    setSlotPick((prev) => {
      const curr = prev[slot.key] ?? 0;
      const next = (curr + 1) % Math.max(1, slot.candidates.length);
      return { ...prev, [slot.key]: next };
    });
  };

  const handleShareWeekend = async () => {
    if (!weekend) return;
    const schedule = weekend.slots.map((s) => {
      const act = s.candidates[slotPick[s.key] ?? 0] || s.candidates[0];
      return { day: s.day, slot: s.slot, role: s.role, activity: act.name, intensity: act.intensity };
    });
    await onSendPlan(
      `Proposed 48-Hour Weekend Blender (Blended Energy ${weekend.energy.blended}/10)`,
      { planKind: 'weekend', energy: weekend.energy, schedule },
    );
    onClose();
  };

  const allDests = trip ? [trip.recommendation, ...(trip.alternatives || [])] : [];
  const activeDest = allDests.find((d) => d.id === selectedDestId) || trip?.recommendation;

  const handleShareTrip = async () => {
    if (!activeDest) return;
    await onSendPlan(
      `Dream Trip Proposal: 3 Days in ${activeDest.name} (${formatInr(activeDest.budget.perPerson)}/person)`,
      { planKind: 'trip', destination: activeDest },
    );
    onClose();
  };

  const terrainPct = (v) => `${((Math.min(10, Math.max(1, v)) - 1) / 9) * 100}%`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/75 backdrop-blur-md md:items-stretch">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.32, ease: EASE }}
        className="flex h-[90vh] w-full max-w-xl flex-col rounded-t-2xl border-l border-white/[0.08] bg-[#0B0B0D] shadow-2xl md:h-full md:rounded-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#121215] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#F5F5F0]">
              Date &amp; Trip Planner
            </h2>
            <p className="text-xs text-zinc-400">
              Midpoint dining perks, 48h weekends &amp; compromise getaways
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-white/[0.07] bg-[#121215] px-4 py-2.5">
          {[
            { id: 'deals', label: 'Partner Passes', icon: UtensilsCrossed },
            { id: 'weekend', label: 'Weekend 48h', icon: CalendarHeart },
            { id: 'trip', label: 'Dream Trip', icon: PlaneTakeoff },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-bold transition ${
                  active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="drawerModePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#CCFF00]"
                  />
                )}
                <tab.icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="scrollbar-thin flex-1 overflow-y-auto p-5">
          {error && (
            <div className="mb-4 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-3 text-xs text-[#FF6B84]">
              {error}
            </div>
          )}

          {/* MODE 1: BOARDING-PASS PARTNER RESTAURANTS */}
          {mode === 'deals' && (
            <div className="space-y-4">
              {dealsLoading ? (
                <div className="py-12 text-center text-xs text-zinc-500">
                  Calculating midpoint &amp; loading partner spots…
                </div>
              ) : (
                deals && (
                  <>
                    <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="inline-flex items-center gap-1.5 text-[#F5F5F0]">
                          <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
                          Fair Midpoint
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {deals.midpoint.latitude}°N, {deals.midpoint.longitude}°E
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2 font-mono text-[11px] font-semibold">
                        <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-1 text-[#FF3B5C]">
                          {user.name}
                        </span>
                        <div className="relative flex-1 border-t border-dashed border-white/20">
                          <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-zinc-400">
                            {deals.meToMidKm} km
                          </span>
                        </div>
                        <span className="rounded-full bg-[#CCFF00] px-2.5 py-0.5 text-[10px] font-bold text-[#0B0B0D]">
                          Midpoint
                        </span>
                        <div className="relative flex-1 border-t border-dashed border-white/20">
                          <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-zinc-400">
                            {deals.partnerToMidKm} km
                          </span>
                        </div>
                        <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-1 text-[#CCFF00]">
                          {partnerName}
                        </span>
                      </div>
                    </div>

                    {/* Time selector */}
                    <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                        <Clock className="h-3.5 w-3.5 text-[#FF3B5C]" />
                        Preferred Time Slot
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {TIME_PRESETS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setScheduledTime(t)}
                            className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition ${
                              scheduledTime === t
                                ? 'bg-[#F5F5F0] text-[#0B0B0D]'
                                : 'border border-white/[0.08] bg-[#0B0B0D] text-zinc-400 hover:text-white'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="mt-2.5 w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3 py-2 font-mono text-xs text-[#F5F5F0] outline-none focus:border-[#FF3B5C]"
                      />
                    </div>

                    {/* Boarding-Pass Restaurant Tickets */}
                    <div className="space-y-3.5">
                      {deals.restaurants.map((r) => (
                        <div
                          key={r.id}
                          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215] transition hover:border-white/20"
                        >
                          <div className="p-4 pb-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <h3 className="font-display text-base font-extrabold text-[#F5F5F0]">
                                    {r.name}
                                  </h3>
                                  <span className="rounded bg-[#0B0B0D] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#CCFF00]">
                                    {'₹'.repeat(r.budgetTier)}
                                  </span>
                                  <span className="rounded bg-[#0B0B0D] px-2 py-0.5 text-[11px] text-zinc-300">
                                    {CUISINE_LABELS[r.cuisineTag] || r.cuisineTag}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-zinc-400">
                                  {r.area} · <span className="font-mono">{r.distanceKm} km</span> avg
                                  ({r.fromMe} / {r.fromPartner} km)
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#CCFF00]">
                                {r.fit}% Fit
                              </span>
                            </div>

                            {r.description && (
                              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                                {r.description}
                              </p>
                            )}
                          </div>

                          <div className="relative my-1 border-t border-dashed border-white/[0.12]">
                            <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#0B0B0D]" />
                            <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#0B0B0D]" />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#16161B] px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F5F0] px-2.5 py-1 text-[11px] font-bold text-[#0B0B0D]">
                              <TicketPercent className="h-3.5 w-3.5 text-[#FF3B5C]" />
                              {r.discountOffer}
                            </span>

                            <MagneticButton
                              type="button"
                              disabled={proposingId === r.id}
                              onClick={() => handlePropose(r)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B5C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#ff264b] disabled:opacity-60"
                            >
                              <Send className="h-3.5 w-3.5" />
                              {proposingId === r.id ? 'Sending…' : 'Propose Date'}
                            </MagneticButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )
              )}
            </div>
          )}

          {/* MODE 2: WEEKEND BLENDER */}
          {mode === 'weekend' && (
            <div className="space-y-4">
              {weekendLoading ? (
                <div className="py-12 text-center text-xs text-zinc-500">
                  Building blended 48-hour schedule…
                </div>
              ) : (
                weekend && (
                  <>
                    <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#F5F5F0]">Combined Energy Target</span>
                        <span className="rounded-lg bg-[#CCFF00]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#CCFF00]">
                          {weekend.energy.blended} / 10
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        {user.name} (<span className="font-mono">{weekend.energy.me}</span>) +{' '}
                        {partnerName} (<span className="font-mono">{weekend.energy.partner}</span>)
                      </p>
                    </div>

                    {['Saturday', 'Sunday'].map((dayName) => (
                      <div key={dayName} className="space-y-2.5">
                        <h3 className="font-display text-sm font-bold text-[#F5F5F0]">{dayName}</h3>
                        {weekend.slots
                          .filter((s) => s.day === dayName)
                          .map((slot) => {
                            const idx = slotPick[slot.key] ?? 0;
                            const act = slot.candidates[idx] || slot.candidates[0];
                            return (
                              <div
                                key={slot.key}
                                className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121215] p-3.5"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <AnimatePresence mode="wait">
                                    <motion.div
                                      key={act.id}
                                      initial={{ opacity: 0, y: 6 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -6 }}
                                      transition={{ duration: 0.16 }}
                                      className="flex-1"
                                    >
                                      <div className="text-[11px] font-semibold text-[#FF3B5C]">
                                        {slot.slot} · <span className="text-zinc-500">{slot.role}</span>
                                      </div>
                                      <div className="mt-0.5 text-sm font-bold text-[#F5F5F0]">
                                        {act.name}
                                      </div>
                                      <div className="mt-2 inline-flex rounded-full border border-white/[0.08] bg-[#0B0B0D] px-2.5 py-0.5 text-[11px] text-[#CCFF00]">
                                        {act.intensity} · {act.energy}/10
                                      </div>
                                    </motion.div>
                                  </AnimatePresence>

                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.92, rotate: -12 }}
                                    onClick={() => shuffleSlot(slot)}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#F5F5F0] transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
                                  >
                                    <Shuffle className="h-3 w-3" />
                                    Shuffle
                                  </motion.button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    ))}

                    <MagneticButton
                      type="button"
                      onClick={handleShareWeekend}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#ff264b]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Share Weekend Plan to Chat
                    </MagneticButton>
                  </>
                )
              )}
            </div>
          )}

          {/* MODE 3: DREAM TRIP BLENDER */}
          {mode === 'trip' && (
            <div className="space-y-4">
              {tripLoading ? (
                <div className="py-12 text-center text-xs text-zinc-500">
                  Calculating fair getaway options…
                </div>
              ) : (
                trip &&
                activeDest && (
                  <>
                    {trip.terrainConflict && (
                      <div className="rounded-xl border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-4 py-3 text-xs text-[#CCFF00]">
                        <strong>Mountains vs. Beaches resolved:</strong> Hybrid coastal-hill towns
                        prioritized for mutual satisfaction.
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {allDests.map((d, i) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setSelectedDestId(d.id)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            d.id === activeDest.id
                              ? 'border-[#FF3B5C] bg-[#FF3B5C] text-white'
                              : 'border-white/[0.08] bg-[#121215] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {i === 0 ? `★ ${d.name}` : d.name} (<span className="font-mono">{d.score}%</span>)
                        </button>
                      ))}
                    </div>

                    {/* Terrain Compromise Spectrum */}
                    <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>Mountains (1)</span>
                        <span className="font-medium text-[#F5F5F0]">Terrain Compromise</span>
                        <span>Beaches (10)</span>
                      </div>
                      <div className="relative mt-4 h-1.5 rounded-full bg-gradient-to-r from-[#10B981] via-[#CCFF00] to-[#FF3B5C]">
                        <span
                          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#FF3B5C]"
                          style={{ left: terrainPct(trip.prefs.me.terrain) }}
                        />
                        <span
                          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#CCFF00]"
                          style={{ left: terrainPct(trip.prefs.partner.terrain) }}
                        />
                        <motion.span
                          animate={{ left: terrainPct(activeDest.attributes.terrain) }}
                          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                          className="absolute -top-1.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#F5F5F0] shadow"
                        />
                      </div>
                      <div className="mt-3 flex justify-center gap-4 text-[11px] text-zinc-400">
                        <span className="text-[#FF6B84]">● {user.name}</span>
                        <span className="text-[#CCFF00]">● {partnerName}</span>
                        <span className="text-[#F5F5F0]">◉ {activeDest.name}</span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-[#FF3B5C]">
                            {activeDest.region}
                          </div>
                          <h3 className="font-display mt-0.5 text-2xl font-extrabold text-[#F5F5F0]">
                            {activeDest.name}
                          </h3>
                          <p className="mt-1 text-xs text-zinc-400">{activeDest.tagline}</p>
                        </div>
                        <span className="rounded-xl border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-3 py-1.5 text-center">
                          <div className="font-mono text-base font-bold text-[#CCFF00]">
                            <AnimatedNumber value={activeDest.score} suffix="%" />
                          </div>
                          <div className="text-[10px] text-[#CCFF00]/80">Fair Fit</div>
                        </span>
                      </div>

                      {activeDest.id === trip.recommendation.id && trip.recommendation.why && (
                        <ul className="mt-3.5 space-y-1.5 border-t border-white/[0.06] pt-3 text-xs text-zinc-300">
                          {trip.recommendation.why.map((line, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#CCFF00]" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {activeDest.days.map((day, i) => (
                        <div
                          key={day.title}
                          className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4"
                        >
                          <div className="text-xs font-bold text-[#F5F5F0]">
                            <span className="font-mono text-[#FF3B5C]">Day {i + 1}</span> ·{' '}
                            {day.title}
                          </div>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-zinc-400">
                            {day.items.map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#F5F5F0]">
                          3-Day Estimate (per person)
                        </span>
                        <span className="font-mono text-base font-bold text-[#CCFF00]">
                          <AnimatedNumber value={activeDest.budget.perPerson} prefix="₹" format />
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                        {[
                          ['Stay (2N)', activeDest.budget.stay],
                          ['Food', activeDest.budget.food],
                          ['Activities', activeDest.budget.activities],
                          ['Travel', activeDest.budget.travel],
                        ].map(([label, val]) => (
                          <div key={label} className="rounded-xl bg-[#0B0B0D] p-2.5 text-center">
                            <div className="text-[11px] text-zinc-500">{label}</div>
                            <div className="mt-0.5 font-mono font-bold text-[#F5F5F0]">
                              <AnimatedNumber value={val} prefix="₹" format />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <MagneticButton
                      type="button"
                      onClick={handleShareTrip}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#ff264b]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send {activeDest.name} Plan to Chat
                    </MagneticButton>
                  </>
                )
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
