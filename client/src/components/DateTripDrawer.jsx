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
        transition={{ duration: 0.36, ease: EASE }}
        className="flex h-[90vh] w-full max-w-xl flex-col rounded-t-3xl border-l border-white/[0.1] bg-[#0B0B0D] shadow-2xl md:h-full md:rounded-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#141417] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#F5F5F0]">
              Date &amp; Trip Blender
            </h2>
            <p className="font-mono text-[10px] text-zinc-400">
              VIP BOARDING PASSES · WEEKEND 48H · COMPROMISE TRIPS
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-white/[0.08] bg-[#141417] px-4 py-2.5">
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

          {/* ── MODE 1: BOARDING-PASS PARTNER RESTAURANTS ─────────────── */}
          {mode === 'deals' && (
            <div className="space-y-4">
              {dealsLoading ? (
                <div className="py-12 text-center font-mono text-xs text-zinc-500">
                  COMPUTING MIDPOINT &amp; FETCHING VIP DEALS…
                </div>
              ) : (
                deals && (
                  <>
                    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4">
                      <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                        <span className="inline-flex items-center gap-1.5 text-[#CCFF00]">
                          <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
                          MIDPOINT TELEMETRY
                        </span>
                        <span className="text-zinc-400">
                          {deals.midpoint.latitude}°N, {deals.midpoint.longitude}°E
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2 font-mono text-[10px] font-bold">
                        <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-1 text-[#FF3B5C]">
                          {user.name}
                        </span>
                        <div className="relative flex-1 border-t border-dashed border-white/25">
                          <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-zinc-400">
                            {deals.meToMidKm} KM
                          </span>
                        </div>
                        <span className="rounded-full bg-[#CCFF00] px-2.5 py-1 text-[#0B0B0D]">
                          MIDPOINT
                        </span>
                        <div className="relative flex-1 border-t border-dashed border-white/25">
                          <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-zinc-400">
                            {deals.partnerToMidKm} KM
                          </span>
                        </div>
                        <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-1 text-[#CCFF00]">
                          {partnerName}
                        </span>
                      </div>
                    </div>

                    {/* Time selector */}
                    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-3.5">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-zinc-400">
                        <Clock className="h-3.5 w-3.5 text-[#FF3B5C]" />
                        SELECT SLOT
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {TIME_PRESETS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setScheduledTime(t)}
                            className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold transition ${
                              scheduledTime === t
                                ? 'bg-[#F5F5F0] text-[#0B0B0D]'
                                : 'border border-white/[0.1] bg-[#0B0B0D] text-zinc-400 hover:text-white'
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
                          className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141417] shadow-lg transition hover:border-white/25"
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
                                  <span className="rounded bg-[#0B0B0D] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                                    {CUISINE_LABELS[r.cuisineTag] || r.cuisineTag}
                                  </span>
                                </div>
                                <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                                  {r.area} · {r.distanceKm} KM FROM BOTH ({r.fromMe}KM /{' '}
                                  {r.fromPartner}KM)
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#CCFF00]">
                                {r.fit}% FIT
                              </span>
                            </div>

                            {r.description && (
                              <p className="mt-2 text-xs text-zinc-400">{r.description}</p>
                            )}
                          </div>

                          {/* Perforated Ticket Tear Line */}
                          <div className="relative my-1 border-t border-dashed border-white/[0.14]">
                            <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#0B0B0D]" />
                            <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#0B0B0D]" />
                          </div>

                          {/* Ticket Stub */}
                          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F0F13] px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F5F0] px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase text-[#0B0B0D]">
                              <TicketPercent className="h-3.5 w-3.5 text-[#FF3B5C]" />
                              {r.discountOffer}
                            </span>

                            <MagneticButton
                              type="button"
                              disabled={proposingId === r.id}
                              onClick={() => handlePropose(r)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B5C] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#FF3B5C]/25 hover:bg-[#ff264b] disabled:opacity-60"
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

          {/* ── MODE 2: WEEKEND BLENDER ───────────────────────────────── */}
          {mode === 'weekend' && (
            <div className="space-y-4">
              {weekendLoading ? (
                <div className="py-12 text-center font-mono text-xs text-zinc-500">
                  BLENDING 48-HOUR SCHEDULE…
                </div>
              ) : (
                weekend && (
                  <>
                    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#F5F5F0]">Combined Energy Target</span>
                        <span className="rounded-lg bg-[#CCFF00] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B0B0D]">
                          {weekend.energy.blended} / 10
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[10px] text-zinc-400">
                        {user.name} ({weekend.energy.me}) + {partnerName} ({weekend.energy.partner})
                      </p>
                    </div>

                    {['Saturday', 'Sunday'].map((dayName) => (
                      <div key={dayName} className="space-y-2.5">
                        <h3 className="font-display text-sm font-extrabold uppercase tracking-wide text-[#F5F5F0]">
                          {dayName}
                        </h3>
                        {weekend.slots
                          .filter((s) => s.day === dayName)
                          .map((slot) => {
                            const idx = slotPick[slot.key] ?? 0;
                            const act = slot.candidates[idx] || slot.candidates[0];
                            return (
                              <div
                                key={slot.key}
                                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141417] p-3.5"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <AnimatePresence mode="wait">
                                    <motion.div
                                      key={act.id}
                                      initial={{ opacity: 0, y: 6 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -6 }}
                                      transition={{ duration: 0.18 }}
                                      className="flex-1"
                                    >
                                      <div className="font-mono text-[10px] font-bold uppercase text-[#FF3B5C]">
                                        {slot.slot} · <span className="text-zinc-500">{slot.role}</span>
                                      </div>
                                      <div className="mt-1 text-sm font-bold text-[#F5F5F0]">
                                        {act.name}
                                      </div>
                                      <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
                                        <span className="rounded-full border border-white/10 bg-[#0B0B0D] px-2 py-0.5 text-[#CCFF00]">
                                          {act.intensity} ({act.energy}/10)
                                        </span>
                                      </div>
                                    </motion.div>
                                  </AnimatePresence>

                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.9, rotate: -15 }}
                                    onClick={() => shuffleSlot(slot)}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/[0.12] bg-[#0B0B0D] px-3 py-1.5 font-mono text-[10px] font-bold text-[#F5F5F0] hover:border-[#CCFF00]/60 hover:text-[#CCFF00]"
                                  >
                                    <Shuffle className="h-3 w-3" />
                                    SHUFFLE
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-[#FF3B5C]/25 hover:bg-[#ff264b]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Share Weekend Plan to Chat
                    </MagneticButton>
                  </>
                )
              )}
            </div>
          )}

          {/* ── MODE 3: DREAM TRIP BLENDER ────────────────────────────── */}
          {mode === 'trip' && (
            <div className="space-y-4">
              {tripLoading ? (
                <div className="py-12 text-center font-mono text-xs text-zinc-500">
                  COMPUTING FAIR GETAWAY…
                </div>
              ) : (
                trip &&
                activeDest && (
                  <>
                    {trip.terrainConflict && (
                      <div className="rounded-2xl border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-4 py-3 text-xs text-[#CCFF00]">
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
                          className={`rounded-full border px-3 py-1.5 font-mono text-[11px] font-bold transition ${
                            d.id === activeDest.id
                              ? 'border-[#FF3B5C] bg-[#FF3B5C] text-white'
                              : 'border-white/[0.1] bg-[#141417] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {i === 0 ? `★ ${d.name}` : d.name} ({d.score}%)
                        </button>
                      ))}
                    </div>

                    {/* Terrain Compromise Spectrum */}
                    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4">
                      <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                        <span>MOUNTAINS (01)</span>
                        <span className="text-[#F5F5F0]">TERRAIN SPECTRUM</span>
                        <span>BEACHES (10)</span>
                      </div>
                      <div className="relative mt-4 h-2 rounded-full bg-gradient-to-r from-[#10B981] via-[#CCFF00] to-[#FF3B5C]">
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
                          className="absolute -top-1.5 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-[#0B0B0D] bg-[#F5F5F0] shadow"
                        />
                      </div>
                      <div className="mt-2.5 flex justify-center gap-4 font-mono text-[9.5px] text-zinc-400">
                        <span>● {user.name}</span>
                        <span className="text-[#CCFF00]">● {partnerName}</span>
                        <span className="text-[#F5F5F0]">◉ {activeDest.name}</span>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-mono text-[10px] font-bold uppercase text-[#FF3B5C]">
                            {activeDest.region}
                          </div>
                          <h3 className="font-display mt-0.5 text-2xl font-extrabold text-[#F5F5F0]">
                            {activeDest.name}
                          </h3>
                          <p className="mt-1 text-xs text-zinc-400">{activeDest.tagline}</p>
                        </div>
                        <span className="rounded-2xl border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-3 py-1.5 text-center font-mono">
                          <div className="text-base font-bold text-[#CCFF00]">
                            <AnimatedNumber value={activeDest.score} suffix="%" />
                          </div>
                          <div className="text-[9px] text-[#CCFF00]/80">FAIR FIT</div>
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
                          className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4"
                        >
                          <div className="font-mono text-xs font-bold text-[#F5F5F0]">
                            DAY 0{i + 1} // {day.title}
                          </div>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-zinc-400">
                            {day.items.map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#F5F5F0]">
                          3-Day Per Person Estimate
                        </span>
                        <span className="font-mono text-base font-bold text-[#CCFF00]">
                          <AnimatedNumber value={activeDest.budget.perPerson} prefix="₹" format />
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                        {[
                          ['Stay (2N)', activeDest.budget.stay],
                          ['Food', activeDest.budget.food],
                          ['Activity', activeDest.budget.activities],
                          ['Travel', activeDest.budget.travel],
                        ].map(([label, val]) => (
                          <div key={label} className="rounded-xl bg-[#0B0B0D] p-2 text-center">
                            <div className="font-mono text-[9.5px] text-zinc-500">{label}</div>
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-[#FF3B5C]/25 hover:bg-[#ff264b]"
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
