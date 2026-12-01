import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Copy, Database, RefreshCw, Server, Sparkles, X } from 'lucide-react';

const ENV_SNIPPET = `DATABASE_URL=postgresql://user:pass@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
PORT=4000
CLIENT_ORIGIN=http://localhost:5173`;

export default function DbStatusModal({ open, health, refreshing, onRefresh, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const isNeon = health?.db === 'neon';
  const counts = health?.counts || {};
  const extensions = health?.extensions || [];

  const copyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0B0D] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#121215] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                isNeon ? 'bg-[#CCFF00]/15 text-[#CCFF00]' : 'bg-[#FF3B5C]/15 text-[#FF3B5C]'
              }`}
            >
              <Database className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#F5F5F0]">
                Database Status
              </h2>
              <p className="text-xs text-zinc-400">Live PostgreSQL &amp; geo-index health check</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="scrollbar-thin space-y-4 overflow-y-auto p-5">
          <div
            className={`rounded-2xl border p-4 ${
              isNeon
                ? 'border-[#CCFF00]/25 bg-[#CCFF00]/[0.05]'
                : 'border-white/[0.08] bg-[#121215]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    health?.ok ? (isNeon ? 'bg-[#CCFF00]' : 'bg-[#10B981]') : 'bg-[#FF3B5C]'
                  }`}
                />
                <span className="text-sm font-bold text-[#F5F5F0]">
                  {isNeon ? 'Neon Serverless PostgreSQL' : 'Local PostgreSQL Preview (PGlite)'}
                </span>
              </div>
              <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-[#CCFF00]">
                {health?.db || 'offline'}
              </span>
            </div>

            <div className="mt-2.5 space-y-1 text-xs text-zinc-400">
              <div>
                Host: <span className="font-mono text-[#F5F5F0]">{health?.host || '—'}</span>
              </div>
              {health?.pgVersion && (
                <div>
                  Engine: <span className="font-mono text-[#F5F5F0]">{health.pgVersion}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-[#FF3B5C]" />
                Extensions
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {['cube', 'earthdistance'].map((ext) => {
                  const active = extensions.includes(ext);
                  return (
                    <span
                      key={ext}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        active
                          ? 'border-[#CCFF00]/30 bg-[#CCFF00]/10 text-[#CCFF00]'
                          : 'border-white/10 bg-[#0B0B0D] text-zinc-500'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {ext}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <Server className="h-3.5 w-3.5 text-[#CCFF00]" />
                Row Counts
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                {[
                  ['Users', counts.users ?? 0],
                  ['Spots', counts.restaurants ?? 0],
                  ['Matches', counts.matches ?? 0],
                  ['Messages', counts.messages ?? 0],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-lg bg-[#0B0B0D] px-2.5 py-1.5"
                  >
                    <span className="text-zinc-500">{label}</span>
                    <strong className="font-mono text-[#F5F5F0]">{val}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {!isNeon && (
            <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#F5F5F0]">
                  Connect Your Cloud Neon DB
                </h3>
                <button
                  type="button"
                  onClick={copyEnv}
                  className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:border-white/25"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-[#CCFF00]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied ? 'Copied' : 'Copy .env'}
                </button>
              </div>
              <p className="mt-2 text-xs text-zinc-400">
                Paste your pooled Neon <code className="font-mono text-[#CCFF00]">DATABASE_URL</code>{' '}
                into <code className="font-mono text-[#F5F5F0]">.env.local</code> in the project
                root, then restart <code className="font-mono text-zinc-200">npm run dev</code>.
              </p>
              <pre className="mt-2.5 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0B0B0D] p-3 font-mono text-[11px] text-[#CCFF00]">
                {ENV_SNIPPET}
              </pre>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#121215] px-5 py-3.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:border-white/25 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Checking…' : 'Re-check'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#F5F5F0] px-5 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#CCFF00]"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
