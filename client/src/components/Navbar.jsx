import { motion } from 'framer-motion';
import { Compass, Database, LogOut, SlidersHorizontal } from 'lucide-react';
import { avatarTone, initialsOf } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

export default function Navbar({
  user,
  view,
  health,
  onGoHome,
  onGoDashboard,
  onOpenAuth,
  onOpenTasteTune,
  onOpenDbStatus,
  onSignOut,
}) {
  const isNeon = health?.db === 'neon';

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B0B0D]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand Wordmark + Calm DB Pill */}
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onGoHome}
            className="flex items-baseline gap-0.5 text-left focus:outline-none"
          >
            <span className="font-display text-2xl font-extrabold tracking-[-0.04em] text-[#F5F5F0]">
              kismatlab
            </span>
            <span className="font-display text-2xl font-extrabold text-[#FF3B5C]">.</span>
          </motion.button>

          <button
            type="button"
            onClick={onOpenDbStatus}
            title="Inspect PostgreSQL & earthdistance status"
            className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121215] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-white/20 hover:text-[#F5F5F0] sm:inline-flex"
          >
            <Database className="h-3 w-3 text-zinc-400" />
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                health?.ok ? (isNeon ? 'bg-[#CCFF00]' : 'bg-[#10B981]') : 'bg-[#FF3B5C]'
              }`}
            />
            <span>{isNeon ? 'Neon PG' : health?.db === 'pglite' ? 'Local PG' : 'Syncing'}</span>
          </button>
        </div>

        {/* Center: Floating Warm-Alabaster Pill Navigation */}
        {!user ? (
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-full bg-[#F5F5F0] p-1 text-[#0B0B0D] shadow-md shadow-black/30 lg:flex"
          >
            {[
              { label: 'How It Works', id: 'how-it-works' },
              { label: 'Live Preview', id: 'radar-preview' },
              { label: 'Partner Perks', id: 'perks-preview' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (view !== 'landing') {
                    onGoHome();
                    setTimeout(() => scrollToSection(item.id), 140);
                  } else {
                    scrollToSection(item.id);
                  }
                }}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0D]/80 transition hover:bg-black/[0.06] hover:text-[#0B0B0D]"
              >
                {item.label}
              </button>
            ))}
          </nav>
        ) : (
          <nav
            aria-label="Workspace"
            className="hidden items-center gap-1 rounded-full bg-[#F5F5F0] p-1 text-[#0B0B0D] shadow-md shadow-black/30 md:flex"
          >
            {[
              {
                id: 'matches',
                label: 'Matches',
                active: view === 'dashboard',
                onClick: onGoDashboard,
                icon: Compass,
              },
              {
                id: 'tune',
                label: 'Tune Taste',
                active: false,
                onClick: onOpenTasteTune,
                icon: SlidersHorizontal,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  tab.active ? 'text-[#F5F5F0]' : 'text-[#0B0B0D]/80 hover:text-[#0B0B0D]'
                }`}
              >
                {tab.active && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#0B0B0D]"
                  />
                )}
                <tab.icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </nav>
        )}

        {/* Right: Auth Actions / Active Profile */}
        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#121215] px-4 py-2 text-xs font-semibold text-[#F5F5F0] transition hover:border-white/25"
              >
                Sign In
              </button>
              <MagneticButton
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center rounded-full bg-[#FF3B5C] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#FF3B5C]/20 transition hover:bg-[#ff264b] sm:px-5"
              >
                Create Account
              </MagneticButton>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onGoDashboard}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#121215] px-3 py-1.5 text-xs font-semibold text-[#F5F5F0] md:hidden"
              >
                <Compass className="h-3.5 w-3.5 text-[#CCFF00]" />
                Matches
              </button>

              <button
                type="button"
                onClick={onOpenTasteTune}
                title="Tune 15 Taste Vectors"
                className="inline-flex items-center justify-center rounded-full border border-white/[0.1] bg-[#121215] p-2 text-zinc-300 md:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF3B5C]" />
              </button>

              <div className="hidden items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#121215] py-1 pl-1.5 pr-3.5 sm:flex">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white ${avatarTone(
                    user.name,
                  )}`}
                >
                  {initialsOf(user.name)}
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#F5F5F0]">{user.name}</div>
                  <div className="text-[11px] text-zinc-400">
                    <span className="font-mono text-zinc-300">{user.matchRadiusKm || 35} km</span> ·{' '}
                    {user.city.split(',')[0]}
                  </div>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onSignOut}
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#121215] text-zinc-400 transition hover:border-white/25 hover:text-[#F5F5F0]"
              >
                <LogOut className="h-4 w-4" />
              </motion.button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
