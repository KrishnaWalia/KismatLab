import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, Heart, MapPin, Sparkles, Waypoints, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { CATEGORY_COLOR } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

const EASE = [0.22, 1, 0.36, 1];

const DOTS = [
  { id: 1, x: 190, y: 232 },
  { id: 2, x: 86, y: 174 },
  { id: 3, x: 92, y: 86 },
  { id: 4, x: 190, y: 114 },
  { id: 5, x: 288, y: 86 },
  { id: 6, x: 294, y: 174 },
];

export default function ConnectDotsModal({ match, user, onClose, onUnlocked }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState([]);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockedScore, setUnlockedScore] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .getQuiz(match.matchId, user.id)
      .then((res) => alive && setQuiz(res))
      .catch((err) => alive && setError(err.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [match.matchId, user.id]);

  const questions = quiz?.questions || [];
  const currentQ = questions[currentIdx];
  const currentResult = results[currentIdx];
  const partnerName = quiz?.partner?.name || match.profile?.name || 'your match';

  const correctCount = useMemo(() => results.filter((r) => r?.correct).length, [results]);

  const handleChoice = async (choiceIdx) => {
    if (!currentQ || currentResult || submittingAnswer) return;
    setSubmittingAnswer(true);
    setError('');
    try {
      const graded = await api.answerQuiz(match.matchId, user.id, currentQ.questionId, choiceIdx);
      const nextResults = [...results];
      nextResults[currentIdx] = {
        questionId: currentQ.questionId,
        choice: choiceIdx,
        ...graded,
      };
      setResults(nextResults);

      if (graded.correct) {
        confetti({
          particleCount: 24,
          spread: 45,
          origin: { y: 0.55 },
          colors: ['#FF3B5C', '#CCFF00'],
        });
      }

      if (nextResults.filter(Boolean).length === questions.length && questions.length === 5) {
        setUnlocking(true);
        const payload = nextResults.map((r) => ({
          questionId: r.questionId,
          choice: r.choice,
        }));
        const unlocked = await api.unlockMatch(match.matchId, user.id, payload);
        setUnlockedScore(unlocked.intuitionScore);
        confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.58 },
          colors: ['#FF3B5C', '#CCFF00', '#F5F5F0', '#10B981'],
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingAnswer(false);
      setUnlocking(false);
    }
  };

  const isUnlocked = unlockedScore !== null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/90 p-3 backdrop-blur-xl sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141417] shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0B0B0D] px-5 py-4">
          <div className="flex items-center gap-3">
            <motion.span
              layoutId="constellation-hero"
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/15 text-[#FF3B5C]"
            >
              <Waypoints className="h-5 w-5" />
            </motion.span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#F5F5F0]">
                Red-String Constellation · {partnerName}
              </h2>
              <p className="font-mono text-[11px] text-zinc-400">
                PREDICT 5 TASTE VECTORS TO UNLOCK WORKSPACE
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="scrollbar-thin grid flex-1 overflow-y-auto md:grid-cols-12">
          {/* Left: Interactive Laser SVG Constellation */}
          <div className="bg-telemetry-grid relative flex flex-col items-center justify-center border-b border-white/[0.08] bg-[#0B0B0D] p-5 md:col-span-6 md:border-b-0 md:border-r">
            <div className="mb-2 flex w-full items-center justify-between font-mono text-[10px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#FF3B5C]">
                <Sparkles className="h-3.5 w-3.5 text-[#CCFF00]" />
                CONSTELLATION CANVAS
              </span>
              <span className="text-[#CCFF00]">
                {results.filter(Boolean).length}/5 LINKED · {correctCount} EXACT
              </span>
            </div>

            <svg
              viewBox="0 0 380 280"
              className="w-full max-w-[360px] select-none overflow-visible"
              role="img"
              aria-label="Connect the Dots red-string constellation"
            >
              <defs>
                <linearGradient id="crimson-lime-laser" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF3B5C" />
                  <stop offset="100%" stopColor="#CCFF00" />
                </linearGradient>
                <filter id="laser-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {[
                [38, 42],
                [334, 46],
                [52, 232],
                [328, 224],
                [190, 38],
                [140, 250],
                [245, 250],
              ].map(([sx, sy], i) => (
                <circle key={i} cx={sx} cy={sy} r="1.4" fill="rgba(255,255,255,0.22)" />
              ))}

              {/* Guide circuit */}
              {DOTS.map((d, i) => {
                const next = DOTS[(i + 1) % DOTS.length];
                return (
                  <path
                    key={`guide-${d.id}`}
                    d={`M ${d.x} ${d.y} L ${next.x} ${next.y}`}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                  />
                );
              })}

              {/* Animated SVG pathLength laser edges */}
              {results.map((res, i) => {
                if (!res) return null;
                const a = DOTS[i];
                const b = DOTS[i + 1];
                return (
                  <motion.path
                    key={`edge-${i}`}
                    d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                    fill="none"
                    stroke={res.correct ? 'url(#crimson-lime-laser)' : '#FF3B5C'}
                    strokeOpacity={res.correct ? 1 : 0.65}
                    strokeWidth={res.correct ? 3.5 : 2.2}
                    strokeLinecap="round"
                    strokeDasharray={res.correct ? undefined : '6 5'}
                    filter={res.correct ? 'url(#laser-glow)' : undefined}
                    initial={{ pathLength: 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                );
              })}

              {/* Closing edge (06 -> 01) on unlock */}
              {isUnlocked && (
                <motion.path
                  d={`M ${DOTS[5].x} ${DOTS[5].y} L ${DOTS[0].x} ${DOTS[0].y}`}
                  fill="none"
                  stroke="#CCFF00"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  filter="url(#laser-glow)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.65, ease: EASE }}
                />
              )}

              {/* Center reveal emblem (static translate wrapping motion.g) */}
              {isUnlocked && (
                <g transform="translate(190, 165)">
                  <motion.g
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 16 }}
                  >
                    <circle r="26" fill="#CCFF00" fillOpacity="0.16" />
                    <circle r="18" fill="#FF3B5C" />
                    <path
                      d="M0 8.5s-7.5-4.8-7.5-10a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.2-7.5 10-7.5 10z"
                      fill="#F5F5F0"
                    />
                    <circle cx="0" cy="-2" r="2.1" fill="#0B0B0D" />
                  </motion.g>
                </g>
              )}

              {/* 6 Telemetry Nodes */}
              {DOTS.map((d, idx) => {
                const reached = idx === 0 || Boolean(results[idx - 1]);
                const active = !isUnlocked && idx === currentIdx;
                const edgeCorrect = idx > 0 && results[idx - 1]?.correct;
                const fill =
                  idx === 0
                    ? '#FF3B5C'
                    : isUnlocked
                      ? '#CCFF00'
                      : reached
                        ? edgeCorrect
                          ? '#CCFF00'
                          : '#FF3B5C'
                        : '#1C1C22';
                const textColor =
                  (isUnlocked && idx > 0) || (reached && edgeCorrect) ? '#0B0B0D' : '#F5F5F0';

                return (
                  <g key={d.id}>
                    {active && (
                      <circle
                        cx={d.x}
                        cy={d.y}
                        r="17"
                        fill="none"
                        stroke="#FF3B5C"
                        strokeWidth="2"
                        className="animate-pulse-ring"
                      />
                    )}
                    <motion.circle
                      cx={d.x}
                      cy={d.y}
                      animate={{ r: active || reached ? 14.5 : 13 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      fill={fill}
                      stroke={reached ? '#F5F5F0' : 'rgba(255,255,255,0.2)'}
                      strokeWidth="2"
                      filter={reached ? 'url(#laser-glow)' : undefined}
                    />
                    <text
                      x={d.x}
                      y={d.y + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                      fontWeight="700"
                      fill={textColor}
                    >
                      0{d.id}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-3 flex items-center gap-5 font-mono text-[10px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
                EXACT INTUITION
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" />
                DISCOVERED TRAIT
              </span>
            </div>
          </div>

          {/* Right: Prompts / Unlocked */}
          <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-6">
            {loading ? (
              <div className="py-16 text-center font-mono text-xs text-zinc-400">
                CALIBRATING INTUITION PROMPTS…
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 p-4 text-xs text-[#FF6B84]">
                {error}
              </div>
            ) : isUnlocked ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="my-auto space-y-5"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#CCFF00]">
                  <CheckCircle2 className="h-4 w-4" />
                  CONSTELLATION COMPLETE · UNLOCKED
                </div>

                <div>
                  <h3 className="font-display text-2xl font-extrabold text-[#F5F5F0]">
                    {unlockedScore}/5 Intuition Sync with {partnerName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    Live Socket.io chat, dark compatibility radar, midpoint boarding-pass dining
                    deals, and Weekend &amp; Dream Trip Blenders are now active.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0D] p-4">
                  <div className="flex items-center justify-between font-mono text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#CCFF00]">
                      <Heart className="h-4 w-4 text-[#FF3B5C]" />
                      {match.compatibility}% SYNC
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-300">
                      <MapPin className="h-3.5 w-3.5 text-[#FF3B5C]" />
                      {match.distanceKm} KM
                    </span>
                  </div>
                </div>

                <MagneticButton
                  type="button"
                  onClick={() => onUnlocked(match.matchId)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#CCFF00] px-5 py-3.5 text-sm font-extrabold text-[#0B0B0D] shadow-lg shadow-[#CCFF00]/20 transition hover:bg-[#d9ff33]"
                >
                  Enter Compatibility &amp; Live Chat
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </motion.div>
            ) : (
              <div>
                <div className="flex items-center gap-1.5">
                  {questions.map((q, idx) => {
                    const done = results[idx];
                    const active = idx === currentIdx;
                    return (
                      <button
                        key={q.questionId}
                        type="button"
                        onClick={() =>
                          (done || idx <= results.filter(Boolean).length) && setCurrentIdx(idx)
                        }
                        className={`h-2 flex-1 rounded-full transition ${
                          done
                            ? done.correct
                              ? 'bg-[#CCFF00]'
                              : 'bg-[#FF3B5C]'
                            : active
                              ? 'bg-[#F5F5F0]'
                              : 'bg-white/[0.1]'
                        }`}
                      />
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  {currentQ && (
                    <motion.div
                      key={currentQ.questionId}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.24, ease: EASE }}
                      className="mt-5"
                    >
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          CATEGORY_COLOR[currentQ.category]?.pill || CATEGORY_COLOR.social.pill
                        }`}
                      >
                        {currentQ.category} · 0{currentIdx + 1} / 05
                      </span>

                      <h3 className="font-display mt-3 text-xl font-bold leading-snug text-[#F5F5F0]">
                        {currentQ.prompt}
                      </h3>

                      <div className="mt-5 space-y-3">
                        {currentQ.options.map((opt, choiceIdx) => {
                          const chosen = currentResult?.choice === choiceIdx;
                          const isRightOpt = currentResult?.correctIndex === choiceIdx;

                          let style =
                            'border-white/[0.1] bg-[#0B0B0D] text-[#F5F5F0] hover:border-[#FF3B5C]/60 hover:bg-[#FF3B5C]/10';
                          if (currentResult) {
                            if (isRightOpt) {
                              style = 'border-[#CCFF00] bg-[#CCFF00]/15 text-[#CCFF00]';
                            } else if (chosen && !currentResult.correct) {
                              style = 'border-[#FF3B5C]/60 bg-[#FF3B5C]/15 text-[#FF6B84]';
                            } else {
                              style = 'border-white/[0.05] bg-[#0B0B0D]/50 text-zinc-500';
                            }
                          }

                          return (
                            <motion.button
                              key={opt}
                              type="button"
                              whileTap={!currentResult ? { scale: 0.985 } : undefined}
                              disabled={Boolean(currentResult) || submittingAnswer}
                              onClick={() => handleChoice(choiceIdx)}
                              className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition ${style}`}
                            >
                              <span>{opt}</span>
                              {currentResult && isRightOpt && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#CCFF00]" />
                              )}
                            </motion.button>
                          );
                        })}
                      </div>

                      {currentResult && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`mt-4 rounded-2xl border p-3.5 text-xs ${
                            currentResult.correct
                              ? 'border-[#CCFF00]/35 bg-[#CCFF00]/10 text-[#CCFF00]'
                              : 'border-[#FF3B5C]/35 bg-[#FF3B5C]/10 text-[#F5F5F0]'
                          }`}
                        >
                          <div className="font-bold">
                            {currentResult.correct
                              ? 'Direct hit — laser node locked.'
                              : 'Signal calibrated — node linked.'}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] opacity-85">
                            {currentResult.explanation}
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-6 flex items-center justify-between">
                  <span className="font-mono text-[10px] text-zinc-500">
                    {unlocking ? 'UNLOCKING WORKSPACE…' : 'GUESS TO CONNECT CONSTELLATION'}
                  </span>
                  {currentResult && currentIdx < questions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F0] px-4 py-2 text-xs font-bold text-[#0B0B0D] transition hover:bg-[#CCFF00]"
                    >
                      Next Node
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
