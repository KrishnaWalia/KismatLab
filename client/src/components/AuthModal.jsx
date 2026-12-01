import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, X } from 'lucide-react';
import { api } from '../lib/api.js';
import MagneticButton from './MagneticButton.jsx';

const EASE = [0.22, 1, 0.36, 1];

function strengthOf(pwd) {
  let s = 0;
  if (pwd.length >= 6) s++;
  if (pwd.length >= 10) s++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) s++;
  if (/[^a-zA-Z0-9]/.test(pwd)) s++;
  return s;
}

export default function AuthModal({ open, initialMode = 'login', onClose, onSuccess, onDemoLogin }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
    }
  }, [open, initialMode]);

  if (!open) return null;

  const strength = strengthOf(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await api.loginAuth({ email: email.trim(), password })
          : await api.registerAuth({ email: email.trim(), password });
      onSuccess(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('demo@kismatlab.app');
    setPassword('demo1234');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141417] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0B0B0D] px-6 py-4">
          <div>
            <div className="font-display text-xl font-extrabold tracking-tight text-[#F5F5F0]">
              kismatlab<span className="text-[#FF3B5C]">.</span>
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              NEON POSTGRESQL AUTHENTICATION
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

        <div className="p-6">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/[0.08] bg-[#0B0B0D] p-1">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Create Account' },
            ].map((t) => {
              const active = mode === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setMode(t.id);
                    setError('');
                  }}
                  className={`relative rounded-full py-2 text-xs font-bold transition ${
                    active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="authTabPill"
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
            <div className="mt-4 rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-3.5 py-2.5 text-xs font-medium text-[#FF6B84]">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE }}
              onSubmit={handleSubmit}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-white/[0.1] bg-[#0B0B0D] py-3 pl-10 pr-4 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full rounded-2xl border border-white/[0.1] bg-[#0B0B0D] py-3 pl-10 pr-10 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {mode === 'register' && password.length > 0 && (
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className={`h-1 rounded-full transition ${
                          strength >= n
                            ? strength >= 3
                              ? 'bg-[#CCFF00]'
                              : 'bg-[#FF3B5C]'
                            : 'bg-white/[0.08]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Confirm Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-2xl border border-white/[0.1] bg-[#0B0B0D] py-3 pl-10 pr-4 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                    />
                  </div>
                </div>
              )}

              <MagneticButton
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? mode === 'login'
                      ? 'Checking Neon DB…'
                      : 'Creating Account…'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account & Calibrate'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </motion.form>
          </AnimatePresence>

          {/* Demo Helper */}
          <div className="mt-5 border-t border-white/[0.08] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
              <button
                type="button"
                onClick={fillDemo}
                className="font-mono text-[10.5px] text-zinc-400 underline-offset-2 hover:text-[#CCFF00] hover:underline"
              >
                Fill demo: demo@kismatlab.app / demo1234
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDemoLogin?.();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-3 py-1 font-mono text-[10px] font-bold text-[#CCFF00] hover:bg-[#CCFF00]/20"
              >
                <Sparkles className="h-3 w-3" />
                1-CLICK DEMO
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
