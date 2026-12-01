import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, MapPin, Shuffle, Sparkles } from 'lucide-react';
import { api } from '../lib/api.js';
import { CATEGORY_COLOR } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

const DEFAULT_VECTOR = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
const EASE = [0.22, 1, 0.36, 1];

function PersonaRadar({ scores }) {
  const cx = 82, cy = 82, r = 56;
  const pts = [
    [cx, cy - (scores.social / 10) * r],
    [cx + (scores.food / 10) * r, cy],
    [cx, cy + (scores.budget / 10) * r],
    [cx - (scores.travel / 10) * r, cy],
  ];
  const toStr = (p) => p.map((x) => `${x[0].toFixed(1)},${x[1].toFixed(1)}`).join(' ');

  return (
    <svg viewBox="0 0 164 164" className="mx-auto h-40 w-40">
      {[0.33, 0.66, 1].map((k) => (
        <polygon
          key={k}
          points={toStr([
            [cx, cy - r * k],
            [cx + r * k, cy],
            [cx, cy + r * k],
            [cx - r * k, cy],
          ])}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />
      ))}
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <motion.polygon
        initial={{ points: toStr(pts) }}
        animate={{ points: toStr(pts) }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        fill="#FF3B5C"
        fillOpacity="0.24"
        stroke="#CCFF00"
        strokeWidth="2"
      />
      <text x={cx} y="14" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        SOC {scores.social.toFixed(1)}
      </text>
      <text x="159" y={cy + 3} textAnchor="end" fontSize="8.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        FOOD {scores.food.toFixed(1)}
      </text>
      <text x={cx} y="156" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        PACE {scores.budget.toFixed(1)}
      </text>
      <text x="4" y={cy + 3} textAnchor="start" fontSize="8.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        TRIP {scores.travel.toFixed(1)}
      </text>
    </svg>
  );
}

function morphTraitLabel(q, val) {
  if (val <= 3) return q.leftTag === 'Homebody' ? 'Low-Key Cozy' : q.leftTag;
  if (val >= 8) return q.rightTag;
  if (val <= 4) return `${q.leftTag} Lean`;
  if (val >= 7) return `${q.rightTag} Lean`;
  return 'Balanced Rhythm';
}

export default function OnboardingView({ authUser, onComplete, onBack }) {
  const [meta, setMeta] = useState(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [metaError, setMetaError] = useState('');

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState(26);
  const [gender, setGender] = useState('male');
  const [preferredGender, setPreferredGender] = useState('female');
  const [neighbourhoodId, setNeighbourhoodId] = useState('chd-17');
  const [matchRadiusKm, setMatchRadiusKm] = useState(35);
  const [occupation, setOccupation] = useState('');
  const [bio, setBio] = useState('');
  const [tasteVector, setTasteVector] = useState(DEFAULT_VECTOR);
  const [touched, setTouched] = useState(() => new Set());
  const [activeCat, setActiveCat] = useState('social');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .getMeta()
      .then((m) => {
        if (!alive) return;
        setMeta(m);
        if (m.neighbourhoods?.[0]) setNeighbourhoodId(m.neighbourhoods[0].id);
        if (m.radius?.default) setMatchRadiusKm(m.radius.default);
      })
      .catch((err) => alive && setMetaError(err.message))
      .finally(() => alive && setLoadingMeta(false));
    return () => {
      alive = false;
    };
  }, []);

  const selectedHood = meta?.neighbourhoods?.find((n) => n.id === neighbourhoodId);

  const livePersona = useMemo(() => {
    if (!meta?.questions) return null;
    const avgOf = (cat) => {
      const qs = meta.questions.filter((q) => q.category === cat);
      const sum = qs.reduce(
        (s, q) => s + (q.radarSign > 0 ? tasteVector[q.id] : 11 - tasteVector[q.id]),
        0,
      );
      return sum / (qs.length || 1);
    };
    const scores = {
      social: avgOf('social'),
      food: avgOf('food'),
      budget: avgOf('budget'),
      travel: avgOf('travel'),
    };
    const tags = meta.questions
      .map((q) => ({ q, val: tasteVector[q.id], ext: Math.abs(tasteVector[q.id] - 5.5) }))
      .sort((a, b) => b.ext - a.ext)
      .slice(0, 4)
      .map((x) => (x.val <= 5 ? x.q.leftTag : x.q.rightTag));

    let archetype = 'Balanced Urban Explorer';
    if (tasteVector[11] <= 4 && tasteVector[5] <= 4) archetype = 'Mountain Café Romantic';
    else if (tasteVector[0] >= 7 && tasteVector[5] >= 7) archetype = 'Spontaneous Rooftop Explorer';
    else if (tasteVector[0] <= 4 && tasteVector[1] <= 4) archetype = 'Cozy Homebody Planner';
    else if (tasteVector[14] >= 7 && tasteVector[13] >= 7) archetype = 'Offbeat Trail Seeker';
    else if (tasteVector[8] >= 7 && tasteVector[4] >= 7) archetype = 'Luxe Culinary Connoisseur';

    return { scores, tags, archetype };
  }, [meta, tasteVector]);

  const handleAutoCalibrate = (jumpToStep2 = true) => {
    if (!name.trim()) setName('Aryan');
    if (!age) setAge(27);
    if (!occupation.trim()) setOccupation('Product designer');
    if (!bio.trim()) setBio('Book cafés on Sunday mornings, mountain road trips on long weekends.');
    if (meta?.demoVector) setTasteVector([...meta.demoVector]);
    setTouched(new Set(Array.from({ length: 15 }, (_, i) => i)));
    setError('');
    if (jumpToStep2) setStep(2);
  };

  const handleRandomize = () => {
    setTasteVector(Array.from({ length: 15 }, () => Math.floor(Math.random() * 10) + 1));
    setTouched(new Set(Array.from({ length: 15 }, (_, i) => i)));
  };

  const handleSliderChange = (idx, value) => {
    setTasteVector((prev) => {
      const next = [...prev];
      next[idx] = Number(value);
      return next;
    });
    setTouched((prev) => new Set(prev).add(idx));
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Enter your first name or click Auto-Calibrate Demo.');
      return;
    }
    const numAge = Number(age);
    if (!Number.isFinite(numAge) || numAge < 18 || numAge > 99) {
      setError('Age must be between 18 and 99.');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setStep(1);
      setError('Enter your name first.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.onboardUser({
        name: name.trim(),
        age: Number(age),
        gender,
        preferredGender,
        neighbourhoodId,
        matchRadiusKm: Number(matchRadiusKm),
        occupation: occupation.trim() || undefined,
        bio: bio.trim() || undefined,
        tasteVector,
      });
      onComplete(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMeta) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center font-mono text-xs text-zinc-400">
        INITIALIZING TELEMETRY DECK…
      </div>
    );
  }

  if (metaError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#FF3B5C]/30 bg-[#141417] p-6">
          <p className="text-sm font-medium text-[#FF3B5C]">{metaError}</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 rounded-full bg-[#F5F5F0] px-5 py-2 text-xs font-bold text-[#0B0B0D]"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const calibratedCount = step === 1 ? 0 : Math.max(touched.size, 1);
  const progressPct = step === 1 ? 12 : Math.round((calibratedCount / 15) * 100);
  const activeQuestions = meta.questions.filter((q) => q.category === activeCat);
  const activeTheme = CATEGORY_COLOR[activeCat] || CATEGORY_COLOR.social;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Progress & Counter */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={step === 1 ? onBack : () => setStep(1)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400 transition hover:text-[#F5F5F0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {step === 1 ? 'Landing' : 'Step 01 // Coordinates'}
            </button>
            <h1 className="font-display mt-2 text-2xl font-extrabold text-[#F5F5F0] sm:text-3xl">
              {step === 1 ? 'Identity & Geo-Fence' : 'Lifestyle Telemetry Deck'}
            </h1>
            {authUser?.email && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#CCFF00]">
                ACCOUNT // {authUser.email}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-2 text-right">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                VECTORS CALIBRATED
              </div>
              <div className="font-mono text-base font-bold text-[#CCFF00]">
                {String(calibratedCount).padStart(2, '0')} / 15
              </div>
            </div>

            <MagneticButton
              type="button"
              onClick={() => handleAutoCalibrate(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F0] px-4 py-2.5 text-xs font-extrabold text-[#0B0B0D] shadow-lg transition hover:bg-[#CCFF00]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF3B5C]" />
              Auto-Calibrate Demo
            </MagneticButton>
          </div>
        </div>

        {/* Live Glowing Progress Bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0B0D]">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: EASE }}
            className="h-full rounded-full bg-gradient-to-r from-[#FF3B5C] to-[#CCFF00]"
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-3 text-xs font-medium text-[#FF6B84]">
          {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.form
            key="step1"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: EASE }}
            onSubmit={handleNextStep}
            className="mt-6 max-w-3xl rounded-3xl border border-white/[0.08] bg-[#141417] p-6 sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  First Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aryan"
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Age *
                </label>
                <input
                  type="number"
                  min={18}
                  max={99}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 font-mono text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                />
                <div className="mt-2 font-mono text-[10.5px] text-[#CCFF00]">
                  MATCH WINDOW: {Math.max(18, (Number(age) || 18) - 2)}–{(Number(age) || 18) + 2}{' '}
                  YRS (±2 STRICT)
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Identity
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { id: 'male', label: 'Man' },
                    { id: 'female', label: 'Woman' },
                    { id: 'non_binary', label: 'Non-binary' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGender(opt.id)}
                      className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition ${
                        gender === opt.id
                          ? 'border-[#F5F5F0] bg-[#F5F5F0] text-[#0B0B0D]'
                          : 'border-white/[0.08] bg-[#0B0B0D] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Match Preference
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { id: 'female', label: 'Women' },
                    { id: 'male', label: 'Men' },
                    { id: 'everyone', label: 'Everyone' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPreferredGender(opt.id)}
                      className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition ${
                        preferredGender === opt.id
                          ? 'border-[#FF3B5C] bg-[#FF3B5C] text-white'
                          : 'border-white/[0.08] bg-[#0B0B0D] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Occupation (Optional)
                </label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Architect"
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Tricity Sector / Neighbourhood
                </label>
                <select
                  value={neighbourhoodId}
                  onChange={(e) => setNeighbourhoodId(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                >
                  {meta.neighbourhoods.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
                {selectedHood && (
                  <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#CCFF00]">
                    <MapPin className="h-3 w-3 text-[#FF3B5C]" />
                    GPS: {selectedHood.lat.toFixed(4)}°N, {selectedHood.lng.toFixed(4)}°E
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Bio Hook (Optional)
              </label>
              <input
                type="text"
                maxLength={200}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Sunday trail walks, espresso, and spontaneous Kasauli drives."
                className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
              />
            </div>

            <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-[#F5F5F0]">Hyper-Local Radar Radius</div>
                  <div className="font-mono text-[11px] text-zinc-400">
                    PostgreSQL earthdistance strict fence (30–40 KM)
                  </div>
                </div>
                <span className="rounded-xl bg-[#CCFF00] px-3 py-1 font-mono text-sm font-bold text-[#0B0B0D]">
                  {matchRadiusKm} KM
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={40}
                step={1}
                value={matchRadiusKm}
                onChange={(e) => setMatchRadiusKm(Number(e.target.value))}
                style={{ '--pct': `${((matchRadiusKm - 30) / 10) * 100}%` }}
                className="sr-range mt-4"
              />
            </div>

            <div className="mt-6 flex justify-end">
              <MagneticButton
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b]"
              >
                Open Telemetry Sliders
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </motion.form>
        ) : (
          <motion.form
            key="step2"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={{ duration: 0.28, ease: EASE }}
            onSubmit={handleSubmit}
            className="mt-6 grid items-start gap-6 lg:grid-cols-12"
          >
            {/* Left: Category Switcher + Sliders */}
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#141417] p-3">
                <div className="flex flex-wrap gap-1.5">
                  {meta.categories.map((cat) => {
                    const active = activeCat === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setActiveCat(cat.key)}
                        className={`relative rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                          active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="telemetryCatPill"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-xl bg-[#F5F5F0]"
                          />
                        )}
                        <span className="relative z-10">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleRandomize}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0B0B0D] px-3 py-2 font-mono text-[11px] font-semibold text-zinc-300 hover:border-white/25"
                >
                  <Shuffle className="h-3.5 w-3.5 text-[#CCFF00]" />
                  RANDOMIZE
                </button>
              </div>

              {/* Active Category Deck */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCat}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase ${activeTheme.pill}`}
                    >
                      {meta.categories.find((c) => c.key === activeCat)?.label}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      {activeQuestions.length} VECTORS
                    </span>
                  </div>

                  <div className="mt-5 space-y-6">
                    {activeQuestions.map((q) => {
                      const val = tasteVector[q.id];
                      const pct = ((val - 1) / 9) * 100;
                      const morphLabel = morphTraitLabel(q, val);

                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-white/[0.05] bg-[#0B0B0D]/80 p-4"
                        >
                          <div className="mb-2.5 flex items-center justify-between gap-2 text-xs font-medium">
                            <span className={val <= 4 ? 'font-bold text-[#FF3B5C]' : 'text-zinc-400'}>
                              {q.left}
                            </span>
                            <span className="rounded-lg border border-white/[0.1] bg-[#141417] px-2.5 py-0.5 font-mono text-xs font-bold text-[#CCFF00]">
                              {String(val).padStart(2, '0')} / 10
                            </span>
                            <span className={val >= 7 ? 'font-bold text-[#CCFF00]' : 'text-zinc-400'}>
                              {q.right}
                            </span>
                          </div>

                          <input
                            type="range"
                            min={1}
                            max={10}
                            value={val}
                            onChange={(e) => handleSliderChange(q.id, e.target.value)}
                            style={{
                              '--pct': `${pct}%`,
                              '--thumb-ring': val >= 6 ? '#CCFF00' : '#FF3B5C',
                            }}
                            className="sr-range"
                          />

                          {/* Morphing personality badge */}
                          <div className="mt-3 flex items-center justify-between">
                            <span className="font-mono text-[10px] text-zinc-500">
                              VECTOR #{String(q.id + 1).padStart(2, '0')}
                            </span>
                            <AnimatePresence mode="wait">
                              <motion.span
                                key={morphLabel}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.16 }}
                                className="rounded-full border border-white/[0.1] bg-[#141417] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F5F5F0]"
                              >
                                {morphLabel}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Category quick next + Submit */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-full border border-white/[0.12] bg-[#141417] px-5 py-3 text-xs font-bold text-zinc-300 hover:border-white/25"
                  >
                    Back
                  </button>
                  {activeCat !== 'travel' && (
                    <button
                      type="button"
                      onClick={() => {
                        const order = meta.categories.map((c) => c.key);
                        const next = order[(order.indexOf(activeCat) + 1) % order.length];
                        setActiveCat(next);
                      }}
                      className="rounded-full border border-white/[0.12] bg-[#141417] px-4 py-3 font-mono text-xs font-bold text-[#F5F5F0] hover:border-[#CCFF00]/50"
                    >
                      Next Category →
                    </button>
                  )}
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b] disabled:opacity-60"
                >
                  <Check className="h-4 w-4" />
                  {submitting ? 'Computing Cosine Sync…' : 'Lock Telemetry & Match'}
                </MagneticButton>
              </div>
            </div>

            {/* Right: Sticky Live Persona Telemetry */}
            {livePersona && (
              <aside className="lg:sticky lg:top-20 lg:col-span-4">
                <div className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CCFF00]">
                      LIVE TELEMETRY PROFILE
                    </span>
                    <Sparkles className="h-4 w-4 text-[#FF3B5C]" />
                  </div>

                  <h3 className="font-display mt-2 text-2xl font-extrabold text-[#F5F5F0]">
                    {livePersona.archetype}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                    {name} · {selectedHood?.label} · {matchRadiusKm}KM
                  </p>

                  <div className="my-4 rounded-2xl border border-white/[0.06] bg-[#0B0B0D] p-3">
                    <PersonaRadar scores={livePersona.scores} />
                  </div>

                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    DOMINANT TAGS
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {livePersona.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/[0.1] bg-[#0B0B0D] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F5F5F0]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </aside>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
