import { motion } from 'framer-motion';
import { Compass, Database, LogOut, SlidersHorizontal, Sparkles } from 'lucide-react';
import { avatarTone, initialsOf } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

export default function Navbar({
  user,
  view,
  health,
  onGoHome,
  onGoDashboard,
  onGoOnboarding,
  onDemoLogin,
  demoLoading,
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
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B0B0D]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Brand Wordmark + DB Telemetry Pill */}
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

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenDbStatus}
            title="Inspect PostgreSQL & earthdistance status"
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition sm:inline-flex ${
              isNeon
                ? 'border-[#CCFF00]/35 bg-[#CCFF00]/10 text-[#CCFF00] hover:bg-[#CCFF00]/15'
                : 'border-white/[0.12] bg-[#141417] text-zinc-300 hover:border-white/25'
            }`}
          >
            <Database className="h-3 w-3" />
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                health?.ok ? (isNeon ? 'bg-[#CCFF00]' : 'bg-[#10B981]') : 'bg-[#FF3B5C]'
              }`}
            />
            {isNeon ? 'NEON PG' : health?.db === 'pglite' ? 'LOCAL PG' : 'SYNCING'}
          </motion.button>
        </div>

        {/* Center: Floating Warm-Alabaster Pill Navigation */}
        {!user ? (
          <div className="hidden items-center gap-1 rounded-full bg-[#F5F5F0] p-1 text-[#0B0B0D] shadow-lg shadow-black/40 lg:flex">
            {[
              { label: 'How It Works', id: 'how-it-works' },
              { label: '30km Radar', id: 'radar-preview' },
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
            <button
              type="button"
              onClick={onDemoLogin}
              disabled={demoLoading}
              className="rounded-full bg-[#0B0B0D] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#CCFF00] transition hover:bg-zinc-800 disabled:opacity-60"
            >
              {demoLoading ? 'LOADING…' : 'DEMO LOGIN'}
            </button>
          </div>
        ) : (
          <div className="hidden items-center gap-1 rounded-full bg-[#F5F5F0] p-1 text-[#0B0B0D] shadow-lg shadow-black/40 md:flex">
            {[
              { id: 'matches', label: 'Matches', active: view === 'dashboard', onClick: onGoDashboard, icon: Compass },
              { id: 'tune', label: 'Tune Taste', active: false, onClick: onOpenTasteTune, icon: SlidersHorizontal },
              { id: 'db', label: 'DB Telemetry', active: false, onClick: onOpenDbStatus, icon: Database },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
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
          </div>
        )}

        {/* Right: Primary CTA / User Telemetry */}
        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <button
                type="button"
                onClick={onDemoLogin}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#141417] px-3 py-2 font-mono text-[11px] font-semibold text-[#F5F5F0] transition hover:border-white/25 lg:hidden"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#CCFF00]" />
                {demoLoading ? '…' : 'DEMO'}
              </button>
              <MagneticButton
                type="button"
                onClick={onGoOnboarding}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B5C] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b] sm:px-5 sm:text-sm"
              >
                Start Calibration
              </MagneticButton>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onGoDashboard}
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#141417] px-3 py-1.5 text-xs font-semibold text-[#F5F5F0] md:hidden"
              >
                <Compass className="h-3.5 w-3.5 text-[#CCFF00]" />
                Matches
              </button>

              <button
                type="button"
                onClick={onOpenTasteTune}
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#141417] px-3 py-1.5 text-xs font-semibold text-[#F5F5F0] md:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF3B5C]" />
              </button>

              <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-[#141417] py-1 pl-1.5 pr-3 sm:flex">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white ${avatarTone(
                    user.name,
                  )}`}
                >
                  {initialsOf(user.name)}
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#F5F5F0]">{user.name}</div>
                  <div className="font-mono text-[10px] text-[#CCFF00]">
                    {user.matchRadiusKm || 35}KM · {user.city.split(',')[0].toUpperCase()}
                  </div>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onSignOut}
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#141417] text-zinc-400 transition hover:border-white/25 hover:text-[#F5F5F0]"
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
