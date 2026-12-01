import { motion } from 'framer-motion';
import {
  Compass,
  Database,
  LogOut,
  MessageCircle,
  Radar,
  TicketPercent,
  User,
} from 'lucide-react';
import { avatarTone, initialsOf } from '../lib/avatar.js';

export default function AppShell({
  user,
  activeTab,
  onSelectTab,
  chatsCount = 0,
  passesCount = 0,
  health,
  onOpenDbStatus,
  onSignOut,
  wide = false,
  children,
}) {
  const isNeon = health?.db === 'neon';

  const navItems = [
    { id: 'discover', label: 'Discover', shortLabel: 'Discover', icon: Compass },
    { id: 'chats', label: 'Chats', shortLabel: 'Chats', icon: MessageCircle, badge: chatsCount },
    { id: 'radar', label: 'Radar', shortLabel: 'Radar', icon: Radar },
    {
      id: 'passes',
      label: 'Date Passes',
      shortLabel: 'Passes',
      icon: TicketPercent,
      badge: passesCount,
    },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
  ];

  const cityShort = (user?.city || 'Tricity').split(',')[0];

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F5F5F0]">
      {/* Desktop Left Taskbar Rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between border-r border-white/[0.06] bg-[#0E0E11] px-3.5 py-5 lg:flex">
        <div>
          <div className="px-2.5">
            <button
              type="button"
              onClick={() => onSelectTab('discover')}
              className="flex items-baseline gap-0.5 text-left focus:outline-none"
            >
              <span className="font-brand text-2xl font-extrabold text-[#F5F5F0]">
                kismatlab
              </span>
              <span className="font-brand text-2xl font-extrabold text-[#FF3B5C]">.</span>
            </button>
          </div>

          <nav aria-label="App Taskbar" className="mt-7 space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-[#F5F5F0]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="taskbarActive"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#F5F5F0]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <item.icon
                      className={`h-4 w-4 ${active ? 'text-[#FF3B5C]' : 'text-zinc-400'}`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`relative z-10 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                        active
                          ? 'bg-[#0B0B0D] text-[#CCFF00]'
                          : 'bg-white/[0.08] text-zinc-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Area */}
        <div className="space-y-3 border-t border-white/[0.06] pt-4">
          <button
            type="button"
            onClick={onOpenDbStatus}
            title="Inspect PostgreSQL & earthdistance telemetry"
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-[#121215] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:text-[#F5F5F0]"
          >
            <span className="inline-flex items-center gap-2">
              <Database className="h-3.5 w-3.5 text-zinc-400" />
              <span>{isNeon ? 'Neon PG' : health?.db === 'pglite' ? 'Local PG' : 'Syncing'}</span>
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                health?.ok ? (isNeon ? 'bg-[#CCFF00]' : 'bg-[#10B981]') : 'bg-[#FF3B5C]'
              }`}
            />
          </button>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#121215] p-2.5">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-bold text-white ${avatarTone(
                  user?.name,
                )}`}
              >
                {initialsOf(user?.name)}
              </span>
              <div className="min-w-0 leading-tight">
                <div className="truncate text-xs font-semibold text-[#F5F5F0]">
                  {user?.name}
                </div>
                <div className="truncate text-[11px] text-zinc-400">
                  <span className="font-mono">{user?.age}</span> · {cityShort}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.08] hover:text-[#FF3B5C]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile & Tablet Slim Top Chrome */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.06] bg-[#0E0E11]/90 px-4 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="flex items-baseline gap-0.5 text-left"
        >
          <span className="font-brand text-xl font-extrabold text-[#F5F5F0]">kismatlab</span>
          <span className="font-brand text-xl font-extrabold text-[#FF3B5C]">.</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDbStatus}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121215] px-2.5 py-1 text-[11px] font-medium text-zinc-300"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                health?.ok ? (isNeon ? 'bg-[#CCFF00]' : 'bg-[#10B981]') : 'bg-[#FF3B5C]'
              }`}
            />
            {isNeon ? 'Neon PG' : 'Local PG'}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#121215] text-zinc-400 hover:text-[#FF3B5C]"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="min-h-screen pb-24 lg:pb-12 lg:pl-60">
        <div
          className={`mx-auto px-4 py-6 sm:px-6 lg:py-8 ${
            wide ? 'max-w-6xl' : 'max-w-5xl'
          }`}
        >
          {children}
        </div>
      </main>

      {/* Mobile & Tablet Fixed Bottom Taskbar Dock */}
      <nav
        aria-label="Bottom Taskbar"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/[0.08] bg-[#0E0E11]/95 px-1.5 py-1.5 backdrop-blur-xl lg:hidden"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                active ? 'text-[#F5F5F0]' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-6 rounded-full bg-[#FF3B5C]" />
              )}
              <div className="relative">
                <item.icon
                  className={`h-4 w-4 ${active ? 'text-[#CCFF00]' : 'text-zinc-400'}`}
                />
                {item.badge > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#FF3B5C] px-1 font-mono text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
