import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { CATEGORY_COLOR } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

export default function TasteTuneModal({ user, onClose, onSaved }) {
  const [meta, setMeta] = useState(null);
  const [vector, setVector] = useState([...(user?.tasteVector || [])]);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0B0D] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#141417] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#F5F5F0]">
              Recalibrate 15 Taste Vectors
            </h2>
            <p className="font-mono text-[11px] text-zinc-400">
              COSINE SIMILARITY RE-RANKS LIVE ON SAVE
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

        <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <div className="rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-3 py-2 text-xs text-[#FF6B84]">
              {error}
            </div>
          )}

          {!meta ? (
            <div className="py-10 text-center font-mono text-xs text-zinc-500">
              LOADING TELEMETRY VECTORS…
            </div>
          ) : (
            meta.categories.map((cat) => {
              const qs = meta.questions.filter((q) => q.category === cat.key);
              const theme = CATEGORY_COLOR[cat.key] || CATEGORY_COLOR.social;
              return (
                <div
                  key={cat.key}
                  className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4"
                >
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${theme.pill}`}
                  >
                    {cat.label}
                  </span>
                  <div className="mt-3.5 space-y-4">
                    {qs.map((q) => {
                      const val = vector[q.id] ?? 5;
                      return (
                        <div key={q.id}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="text-zinc-400">{q.left}</span>
                            <span className="font-mono text-[11px] font-bold text-[#CCFF00]">
                              {String(val).padStart(2, '0')}/10
                            </span>
                            <span className="text-zinc-400">{q.right}</span>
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
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#141417] px-5 py-3.5">
          <button
            type="button"
            onClick={() => meta?.demoVector && setVector([...meta.demoVector])}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2 font-mono text-[11px] font-semibold text-zinc-300 hover:border-white/25"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF3B5C]" />
            AUTO-CALIBRATE DEMO
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/[0.12] px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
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
