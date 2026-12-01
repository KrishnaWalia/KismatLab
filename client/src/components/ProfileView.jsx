import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Database, MapPin, Shuffle, Sparkles } from 'lucide-react';
import { api } from '../lib/api.js';
import { avatarTone, CATEGORY_COLOR, initialsOf } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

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

export default function ProfileView({ user, onSaved, onOpenDbStatus }) {
  const [meta, setMeta] = useState(null);
  const [tab, setTab] = useState('account');
  const [activeCat, setActiveCat] = useState('social');

  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age || 25);
  const [gender, setGender] = useState(user?.gender || 'male');
  const [preferredGender, setPreferredGender] = useState(user?.preferredGender || 'female');
  const [neighbourhoodId, setNeighbourhoodId] = useState('chd-17');
  const [matchRadiusKm, setMatchRadiusKm] = useState(user?.matchRadiusKm || 35);
  const [occupation, setOccupation] = useState(user?.occupation || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [tasteVector, setTasteVector] = useState(
    user?.tasteVector?.length === 15 ? [...user.tasteVector] : Array(15).fill(5),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setAge(user?.age || 25);
    setGender(user?.gender || 'male');
    setPreferredGender(user?.preferredGender || 'female');
    setMatchRadiusKm(user?.matchRadiusKm || 35);
    setOccupation(user?.occupation || '');
    setBio(user?.bio || '');
    if (user?.tasteVector?.length === 15) setTasteVector([...user.tasteVector]);
  }, [user]);

  useEffect(() => {
    let alive = true;
    api
      .getMeta()
      .then((m) => {
        if (!alive) return;
        setMeta(m);
        const match = m.neighbourhoods?.find((n) => n.label === user?.city);
        if (match) setNeighbourhoodId(match.id);
      })
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [user?.city]);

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
    return {
      social: avgOf('social'),
      food: avgOf('food'),
      budget: avgOf('budget'),
      travel: avgOf('travel'),
    };
  }, [meta, tasteVector]);

  const showToast = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 2600);
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');
    if (!name.trim()) {
      setError('First name is required.');
      return;
    }
    const numAge = Number(age);
    if (!Number.isInteger(numAge) || numAge < 18 || numAge > 99) {
      setError('Age must be an integer between 18 and 99.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateUser(user.id, {
        name: name.trim(),
        age: numAge,
        gender,
        preferredGender,
        neighbourhoodId,
        matchRadiusKm: Number(matchRadiusKm),
        occupation: occupation.trim(),
        bio: bio.trim(),
      });
      onSaved(res.user);
      showToast('Profile & matching preferences updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTaste = async () => {
    setError('');
    setSavedNotice('');
    setSaving(true);
    try {
      const res = await api.updateUser(user.id, { tasteVector });
      onSaved(res.user);
      showToast('15 taste vectors saved — match scores refreshed.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const ageMin = Math.max(18, (Number(age) || 18) - 2);
  const ageMax = (Number(age) || 18) + 2;
  const activeQuestions = meta?.questions?.filter((q) => q.category === activeCat) || [];
  const activeTheme = CATEGORY_COLOR[activeCat] || CATEGORY_COLOR.social;

  return (
    <div>
      {/* Profile Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-base font-extrabold text-white ${avatarTone(
              user?.name,
            )}`}
          >
            {initialsOf(user?.name)}
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#F5F5F0]">
              {user?.name}, <span className="font-mono text-xl">{user?.age}</span>
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
              <span>{user?.email}</span>
              <span className="text-zinc-600">·</span>
              <span className="inline-flex items-center gap-1 text-zinc-300">
                <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
                {user?.city}
              </span>
              <span className="text-zinc-600">·</span>
              <span className="font-mono text-[#CCFF00]">
                Match window {Math.max(18, (user?.age || 25) - 2)}–{(user?.age || 25) + 2} yrs
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenDbStatus}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25"
        >
          <Database className="h-3.5 w-3.5 text-[#CCFF00]" />
          DB Status
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="mt-5 inline-flex gap-1 rounded-full border border-white/[0.08] bg-[#121215] p-1">
        {[
          { id: 'account', label: 'Account & Location' },
          { id: 'taste', label: '15 Taste Vectors' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setError('');
              }}
              className={`relative rounded-full px-4 py-1.5 text-xs font-bold transition ${
                active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="profileSubTab"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-full bg-[#F5F5F0]"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-3 text-xs font-medium text-[#FF6B84]">
          {error}
        </div>
      )}

      {savedNotice && (
        <div className="mt-4 rounded-xl border border-[#CCFF00]/35 bg-[#CCFF00]/10 px-4 py-3 text-xs font-semibold text-[#CCFF00]">
          {savedNotice}
        </div>
      )}

      <AnimatePresence mode="wait">
        {tab === 'account' ? (
          <motion.form
            key="account"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            onSubmit={handleSaveAccount}
            className="mt-5 max-w-2xl rounded-2xl border border-white/[0.07] bg-[#121215] p-6"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">First Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">Age</label>
                <input
                  type="number"
                  min={18}
                  max={99}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 font-mono text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                />
                <div className="mt-1.5 text-[11px] text-zinc-400">
                  Matches shown for ages{' '}
                  <span className="font-mono text-[#CCFF00]">
                    {ageMin}–{ageMax}
                  </span>{' '}
                  (±2 yrs strict)
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">Identity</label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {[
                    { id: 'male', label: 'Man' },
                    { id: 'female', label: 'Woman' },
                    { id: 'non_binary', label: 'Non-binary' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGender(opt.id)}
                      className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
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
                <label className="block text-xs font-medium text-zinc-300">Looking For</label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {[
                    { id: 'female', label: 'Women' },
                    { id: 'male', label: 'Men' },
                    { id: 'everyone', label: 'Everyone' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPreferredGender(opt.id)}
                      className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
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
                <label className="block text-xs font-medium text-zinc-300">Occupation</label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Designer"
                  className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Neighbourhood (Tricity)
                </label>
                <select
                  value={neighbourhoodId}
                  onChange={(e) => setNeighbourhoodId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                >
                  {(meta?.neighbourhoods || []).map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-medium text-zinc-300">Bio</label>
              <input
                type="text"
                maxLength={280}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell matches what a great Sunday looks like for you…"
                className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
              />
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0B0B0D] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F5F5F0]">Default Match Radius</span>
                <span className="font-mono font-bold text-[#CCFF00]">{matchRadiusKm} km</span>
              </div>
              <input
                type="range"
                min={30}
                max={40}
                step={1}
                value={matchRadiusKm}
                onChange={(e) => setMatchRadiusKm(Number(e.target.value))}
                style={{ '--pct': `${((matchRadiusKm - 30) / 10) * 100}%` }}
                className="sr-range mt-3"
              />
            </div>

            <div className="mt-6 flex justify-end">
              <MagneticButton
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#ff264b] disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                {saving ? 'Saving…' : 'Save Profile Changes'}
              </MagneticButton>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="taste"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="mt-5 grid items-start gap-6 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-[#121215] p-3">
                <div className="flex flex-wrap gap-1.5">
                  {(meta?.categories || []).map((cat) => {
                    const active = activeCat === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setActiveCat(cat.key)}
                        className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                          active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="profileCatPill"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-xl bg-[#F5F5F0]"
                          />
                        )}
                        <span className="relative z-10">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => meta?.demoVector && setTasteVector([...meta.demoVector])}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-white/25"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#FF3B5C]" />
                    Demo Preset
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTasteVector(
                        Array.from({ length: 15 }, () => Math.floor(Math.random() * 10) + 1),
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-white/25"
                  >
                    <Shuffle className="h-3.5 w-3.5 text-[#CCFF00]" />
                    Randomize
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <span
                    className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-semibold ${activeTheme.pill}`}
                  >
                    {meta?.categories?.find((c) => c.key === activeCat)?.label}
                  </span>
                  <span className="text-xs text-zinc-500">{activeQuestions.length} sliders</span>
                </div>

                <div className="divide-y divide-white/[0.06]">
                  {activeQuestions.map((q) => {
                    const val = tasteVector[q.id] ?? 5;
                    return (
                      <div key={q.id} className="py-4 first:pt-4 last:pb-1">
                        <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                          <span className="text-zinc-300">{q.left}</span>
                          <span className="rounded-md bg-[#0B0B0D] px-2 py-0.5 font-mono text-[11px] font-bold text-[#CCFF00]">
                            {String(val).padStart(2, '0')}/10
                          </span>
                          <span className="text-zinc-300">{q.right}</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          value={val}
                          onChange={(e) => {
                            const nextVal = Number(e.target.value);
                            setTasteVector((prev) => {
                              const next = [...prev];
                              next[q.id] = nextVal;
                              return next;
                            });
                          }}
                          style={{
                            '--pct': `${((val - 1) / 9) * 100}%`,
                            '--thumb-ring': val >= 6 ? '#CCFF00' : '#FF3B5C',
                          }}
                          className="sr-range"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end">
                <MagneticButton
                  type="button"
                  disabled={saving}
                  onClick={handleSaveTaste}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#ff264b] disabled:opacity-60"
                >
                  <Check className="h-4 w-4" />
                  {saving ? 'Updating Vectors…' : 'Save & Re-rank Matches'}
                </MagneticButton>
              </div>
            </div>

            {livePersona && (
              <aside className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5 lg:sticky lg:top-8 lg:col-span-4">
                <div className="text-xs font-semibold text-[#CCFF00]">Taste Shape Preview</div>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Live cosine radar for {user?.name}
                </p>
                <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0B0B0D] p-3">
                  <PersonaRadar scores={livePersona} />
                </div>
              </aside>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
