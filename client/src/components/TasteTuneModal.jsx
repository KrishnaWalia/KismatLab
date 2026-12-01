import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Sparkles, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { CATEGORY_COLOR } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

export default function TasteTuneModal({ user, onClose, onSaved }) {
  const [meta, setMeta] = useState(null);
  const [vector, setVector] = useState([...(user?.tasteVector || [])]);
  const [activeCat, setActiveCat] = useState('social');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getMeta()
      .then(setMeta)
      .catch((err) => setError(err.message));
  }, []);

  const updateVal = (idx, val) => {
    setVector((prev) => {
      const next = [...prev];
      next[idx] = Number(val);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await api.updateUser(user.id, { tasteVector: vector });
      onSaved(res.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const activeQuestions = meta?.questions?.filter((q) => q.category === activeCat) || [];
  const activeTheme = CATEGORY_COLOR[activeCat] || CATEGORY_COLOR.social;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0B0B0D] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#F5F5F0]">
              Tune 15 Taste Vectors
            </h2>
            <p className="text-xs text-zinc-400">
              Match rankings recalculate automatically when saved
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

        {/* 4-Category Tab Bar */}
        {meta && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0B0B0D]/60 px-5 py-2.5">
            <div className="flex flex-wrap gap-1.5">
              {meta.categories.map((cat) => {
                const active = activeCat === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCat(cat.key)}
                    className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="tuneCatPill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-lg bg-[#F5F5F0]"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${activeTheme.pill}`}
            >
              {activeQuestions.length} traits
            </span>
          </div>
        )}

        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
          {error && (
            <div className="mb-4 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-3 py-2 text-xs text-[#FF6B84]">
              {error}
            </div>
          )}

          {!meta ? (
            <div className="py-10 text-center text-xs text-zinc-500">Loading sliders…</div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCat}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="divide-y divide-white/[0.06]"
              >
                {activeQuestions.map((q) => {
                  const val = vector[q.id] ?? 5;
                  return (
                    <div key={q.id} className="py-4 first:pt-1 last:pb-1">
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
                        onChange={(e) => updateVal(q.id, e.target.value)}
                        style={{
                          '--pct': `${((val - 1) / 9) * 100}%`,
                          '--thumb-ring': val >= 6 ? '#CCFF00' : '#FF3B5C',
                        }}
                        className="sr-range"
                      />
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-[#0B0B0D] px-5 py-3.5">
          <button
            type="button"
            onClick={() => meta?.demoVector && setVector([...meta.demoVector])}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#121215] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF3B5C]" />
            Auto-Calibrate Demo
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/[0.1] px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <MagneticButton
              type="button"
              onClick={handleSave}
              disabled={saving || !meta}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B5C] px-5 py-2 text-xs font-bold text-white shadow-lg shadow-[#FF3B5C]/20 hover:bg-[#ff264b] disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? 'Updating…' : 'Save & Re-rank'}
            </MagneticButton>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
