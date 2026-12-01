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
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0B0B0D] px-6 py-4">
          <div>
            <div className="font-display text-xl font-extrabold tracking-tight text-[#F5F5F0]">
              kismatlab<span className="text-[#FF3B5C]">.</span>
            </div>
            <p className="text-xs text-zinc-400">
              {mode === 'login' ? 'Sign in to your account' : 'Create your KismatLab account'}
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

        <div className="p-6">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-[#0B0B0D] p-1">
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
            <div className="mt-4 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-3.5 py-2.5 text-xs font-medium text-[#FF6B84]">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE }}
              onSubmit={handleSubmit}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-zinc-300">Email Address</label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">Password</label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] py-2.5 pl-10 pr-10 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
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
                  <label className="block text-xs font-medium text-zinc-300">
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
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0B0B0D] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
                    />
                  </div>
                </div>
              )}

              <MagneticButton
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3B5C] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF3B5C]/20 transition hover:bg-[#ff264b] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? mode === 'login'
                      ? 'Signing in…'
                      : 'Creating Account…'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account & Calibrate'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </motion.form>
          </AnimatePresence>

          {/* Clean Demo Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-4 text-xs">
            <button
              type="button"
              onClick={fillDemo}
              className="font-medium text-zinc-400 underline-offset-2 transition hover:text-[#CCFF00] hover:underline"
            >
              Use demo account
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onDemoLogin?.();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-3 py-1 text-xs font-semibold text-[#CCFF00] transition hover:bg-[#CCFF00]/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              1-Click Demo
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
