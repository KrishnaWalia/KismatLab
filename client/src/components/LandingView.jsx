import { useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  QrCode,
  SlidersHorizontal,
  Sparkles,
  TicketPercent,
  Waypoints,
} from 'lucide-react';
import AnimatedNumber from './AnimatedNumber.jsx';
import MagneticButton from './MagneticButton.jsx';

const ANANYA = { social: 3.5, food: 3.5, terrain: 3, budget: 6 };
const EASE = [0.22, 1, 0.36, 1];

function MaskedLine({ children, delay = 0, className = '' }) {
  return (
    <span className="block overflow-hidden">
      <motion.span
        initial={{ y: '108%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.7, delay, ease: EASE }}
        className={`block ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

function DarkMiniRadar({ social, food, budget, travel }) {
  const cx = 64, cy = 64, r = 46;
  const userPts = [
    [cx, cy - (social / 10) * r],
    [cx + (food / 10) * r, cy],
    [cx, cy + (budget / 10) * r],
    [cx - (travel / 10) * r, cy],
  ];
  const partnerPts = [
    [cx, cy - (ANANYA.social / 10) * r],
    [cx + (ANANYA.food / 10) * r, cy],
    [cx, cy + (ANANYA.budget / 10) * r],
    [cx - (7.5 / 10) * r, cy],
  ];
  const toStr = (pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

  return (
    <svg viewBox="0 0 128 128" className="h-32 w-32 shrink-0">
      {[0.35, 0.7, 1].map((k) => (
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
      <polygon
        points={toStr(partnerPts)}
        fill="#CCFF00"
        fillOpacity="0.18"
        stroke="#CCFF00"
        strokeWidth="1.6"
      />
      <motion.polygon
        initial={{ points: toStr(userPts) }}
        animate={{ points: toStr(userPts) }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        fill="#FF3B5C"
        fillOpacity="0.24"
        stroke="#FF3B5C"
        strokeWidth="1.8"
      />
      <text x={cx} y="10" textAnchor="middle" fontSize="7.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        SOC
      </text>
      <text x="124" y={cy + 3} textAnchor="end" fontSize="7.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        FOOD
      </text>
      <text x={cx} y="124" textAnchor="middle" fontSize="7.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        PACE
      </text>
      <text x="4" y={cy + 3} textAnchor="start" fontSize="7.5" fontFamily="JetBrains Mono" fill="#A1A1AA">
        TRIP
      </text>
    </svg>
  );
}

function QuickDemoQrCard({ onDemoLogin, demoLoading }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 20 });
  const sry = useSpring(ry, { stiffness: 220, damping: 20 });

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rx.set(-py * 10);
    ry.set(px * 10);
  };

  return (
    <motion.button
      type="button"
      onClick={onDemoLogin}
      disabled={demoLoading}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 800 }}
      className="group relative w-full rounded-2xl bg-[#F5F5F0] p-4 text-left text-[#0B0B0D] shadow-2xl shadow-black/50 transition-shadow hover:shadow-[#FF3B5C]/15 disabled:opacity-70"
    >
      <div className="flex items-center justify-between border-b border-dashed border-black/15 pb-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF3B5C]">
            Instant Pass
          </span>
          <div className="font-display text-base font-extrabold tracking-tight">
            1-Click Demo Login
          </div>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B0B0D] text-[#CCFF00] transition-transform group-hover:rotate-6">
          <QrCode className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-[#0B0B0D]">
            Rehaan · <span className="font-mono">27</span>
          </div>
          <div className="text-[11px] text-zinc-600">
            Chandigarh · <span className="font-mono">35 km</span>
          </div>
          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0D] px-3 py-1 text-[11px] font-bold text-[#CCFF00]">
            <span>{demoLoading ? 'Entering…' : 'Launch Demo'}</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>

        <svg viewBox="0 0 42 42" className="h-14 w-14 shrink-0 rounded-xl bg-white p-1.5 shadow-inner">
          <rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="#0B0B0D" strokeWidth="2.5" />
          <rect x="6" y="6" width="4" height="4" fill="#0B0B0D" />
          <rect x="28" y="2" width="12" height="12" rx="2" fill="none" stroke="#0B0B0D" strokeWidth="2.5" />
          <rect x="32" y="6" width="4" height="4" fill="#FF3B5C" />
          <rect x="2" y="28" width="12" height="12" rx="2" fill="none" stroke="#0B0B0D" strokeWidth="2.5" />
          <rect x="6" y="32" width="4" height="4" fill="#0B0B0D" />
          <rect x="18" y="4" width="4" height="4" fill="#0B0B0D" />
          <rect x="18" y="14" width="6" height="4" fill="#0B0B0D" />
          <rect x="18" y="22" width="4" height="6" fill="#FF3B5C" />
          <rect x="26" y="20" width="6" height="4" fill="#0B0B0D" />
          <rect x="34" y="20" width="4" height="8" fill="#0B0B0D" />
          <rect x="20" y="32" width="8" height="4" fill="#0B0B0D" />
          <rect x="32" y="32" width="6" height="6" fill="#0B0B0D" />
        </svg>
      </div>
    </motion.button>
  );
}

export default function LandingView({ onStartOnboarding, onDemoLogin, demoLoading }) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const scrollCardLeftY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const scrollCardRightY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const pX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const pY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const card1X = useTransform(pX, [-1, 1], [-8, 8]);
  const card2X = useTransform(pX, [-1, 1], [8, -8]);
  const card1MY = useTransform(pY, [-1, 1], [-6, 6]);
  const card2MY = useTransform(pY, [-1, 1], [6, -6]);

  const handleHeroMouse = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    mouseY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const [social, setSocial] = useState(4);
  const [food, setFood] = useState(3);
  const [terrain, setTerrain] = useState(3);

  const live = useMemo(() => {
    const syncS = Math.max(42, Math.round(100 - Math.abs(social - ANANYA.social) * 7.5));
    const syncF = Math.max(42, Math.round(100 - Math.abs(food - ANANYA.food) * 7.5));
    const syncT = Math.max(40, Math.round(100 - Math.abs(terrain - ANANYA.terrain) * 7.5));
    const overall = Math.min(99, Math.round((syncS + syncF + syncT + 96) / 4));
    const tags = [
      social <= 4 ? 'Low-Key Cozy' : social >= 7 ? 'Social High-Voltage' : 'Balanced Social',
      food <= 4 ? 'Book Café Purist' : food >= 7 ? 'Fine Dining' : 'Food Explorer',
      terrain <= 4 ? 'Mountain Soul' : terrain >= 7 ? 'Coast & Hills Blend' : 'All-Terrain',
    ];
    const perk =
      food <= 4
        ? { spot: 'Kindle & Crema', dist: '3.7 km midpoint', offer: 'Complimentary Dessert for Two', code: 'SYNC-KCR' }
        : food >= 7
          ? { spot: 'The Saffron Ledger', dist: '5.4 km midpoint', offer: "Chef's Tasting Upgrade for Two", code: 'SYNC-SAF' }
          : { spot: 'Shivalik Terrace Café', dist: '6.1 km midpoint', offer: 'Sunset Window Table + Free Dessert', code: 'SYNC-SHV' };
    return { overall, tags, perk, advAxis: 11 - terrain };
  }, [social, food, terrain]);

  const marqueeItems = [
    '35km Hyper-Local Radius',
    '15-Vector Taste Sync',
    'Strict ±2 Year Age Window',
    'Red-String Constellation',
    'Midpoint Café Passes',
    'Neon PostgreSQL Geo-Fence',
  ];

  return (
    <div className="relative overflow-hidden bg-[#0B0B0D]">
      {/* ── CLEAN EDITORIAL HERO ─────────────────────────────────────── */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouse}
        className="bg-telemetry-grid relative mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:pb-20 lg:pt-14"
      >
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#FF3B5C]/12 blur-[130px]" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[#CCFF00]/8 blur-[130px]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline + Clear Actions + Key Metrics */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#121215] px-3.5 py-1.5 text-xs font-medium text-zinc-300"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#CCFF00]" />
              <span>Chandigarh Tricity · 30–40 km · ±2 yrs</span>
            </motion.div>

            <h1 className="font-display mt-6 text-5xl font-extrabold uppercase leading-[0.98] tracking-[-0.04em] text-[#F5F5F0] sm:text-6xl xl:text-[66px]">
              <MaskedLine delay={0.05}>Stop Swiping.</MaskedLine>
              <MaskedLine delay={0.14} className="text-[#FF3B5C]">
                Date Different.
              </MaskedLine>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: EASE }}
              className="mt-5 max-w-md text-base leading-relaxed text-zinc-400"
            >
              Where <span className="font-semibold text-[#F5F5F0]">real compatibility</span> meets
              local dates — 15 taste vectors, strict <span className="font-mono text-zinc-200">30–40 km</span>{' '}
              &amp; <span className="font-mono text-zinc-200">±2 yr</span> matching, and midpoint café perks.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.32, ease: EASE }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <MagneticButton
                type="button"
                onClick={onStartOnboarding}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b]"
              >
                Create Account
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                type="button"
                onClick={onDemoLogin}
                disabled={demoLoading}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#121215] px-6 py-3.5 text-sm font-semibold text-[#F5F5F0] transition hover:border-white/25 hover:text-[#CCFF00]"
              >
                <Sparkles className="h-4 w-4 text-[#CCFF00]" />
                {demoLoading ? 'Signing in…' : '1-Click Demo'}
              </MagneticButton>
            </motion.div>

            {/* Clean 3-column metrics rail */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-9 grid grid-cols-3 gap-4 border-t border-white/[0.07] pt-6"
            >
              <div>
                <div className="font-mono text-xl font-bold text-[#F5F5F0]">30–40 km</div>
                <div className="mt-0.5 text-xs text-zinc-500">Strict geo-fence</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-[#CCFF00]">±2 yrs</div>
                <div className="mt-0.5 text-xs text-zinc-500">Peer age window</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-[#F5F5F0]">15 pts</div>
                <div className="mt-0.5 text-xs text-zinc-500">Cosine taste sync</div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Clean Asymmetric Photo Collage + Quick Demo Pass */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 items-start gap-4">
              {/* Left tall photo */}
              <motion.div style={{ y: scrollCardLeftY, x: card1X }} className="col-span-6">
                <motion.div
                  style={{ y: card1MY }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, ease: EASE }}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215] shadow-2xl shadow-black/60"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src="/images/hero-cafe.jpg"
                      alt="Couple sharing espresso at dusk"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/90 via-transparent to-transparent" />
                  </div>
                  <div className="absolute inset-x-3.5 bottom-3.5">
                    <div className="font-mono text-[10px] text-[#CCFF00]">98% SYNC · 3.7 KM</div>
                    <div className="mt-0.5 text-sm font-bold text-[#F5F5F0]">
                      Kindle &amp; Crema Date
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right stacked photo + Quick Demo card */}
              <div className="col-span-6 space-y-4 pt-6 sm:pt-8">
                <motion.div style={{ y: scrollCardRightY, x: card2X }}>
                  <motion.div
                    style={{ y: card2MY }}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.14, ease: EASE }}
                    className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215] shadow-2xl shadow-black/60"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src="/images/hero-drive.jpg"
                        alt="Couple overlooking misty foothills at dusk"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/90 via-transparent to-transparent" />
                    </div>
                    <div className="absolute inset-x-3.5 bottom-3">
                      <div className="font-mono text-[10px] text-[#FF3B5C]">3-DAY GETAWAY</div>
                      <div className="mt-0.5 text-xs font-bold text-[#F5F5F0]">
                        Dream Trip Blender
                      </div>
                    </div>
                  </motion.div>
                </motion.div>

                <QuickDemoQrCard onDemoLogin={onDemoLogin} demoLoading={demoLoading} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CALM EDITORIAL TICKER ─────────────────────────────────────── */}
      <div className="overflow-hidden border-y border-white/[0.07] bg-[#121215] py-3 text-zinc-300">
        <div className="sr-marquee-track items-center gap-8 text-xs font-semibold uppercase tracking-[0.14em]">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 whitespace-nowrap">
              <span>{text}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C]" />
            </span>
          ))}
        </div>
      </div>

      {/* ── INTERACTIVE LIVE COMPATIBILITY PREVIEW ───────────────────── */}
      <section id="radar-preview" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B5C]">
              Live Compatibility Preview
            </span>
            <h2 className="font-display mt-2.5 text-3xl font-extrabold text-[#F5F5F0] sm:text-4xl">
              See how taste vectors shape local dates.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Move any preference slider to watch sync percentage, radar overlap, personality tags,
              and midpoint café perks update live.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-6 shadow-xl">
              {/* Partner header row */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B5C] to-[#FF8A3D] font-bold text-white">
                    AN
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-[#F5F5F0]">
                        Ananya, <span className="font-mono">26</span>
                      </span>
                      <span className="rounded-full border border-white/[0.08] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300">
                        7.1 km
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400">UX Researcher · Phase 7, Mohali</div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-3.5 py-2 text-right">
                  <div className="font-mono text-lg font-bold leading-none text-[#CCFF00]">
                    <AnimatedNumber value={live.overall} suffix="% Sync" />
                  </div>
                </div>
              </div>

              {/* Radar + 3 interactive sliders */}
              <div className="mt-5 grid items-center gap-6 sm:grid-cols-12">
                <div className="flex justify-center rounded-xl border border-white/[0.06] bg-[#0B0B0D] p-4 sm:col-span-4">
                  <DarkMiniRadar social={social} food={food} budget={6} travel={live.advAxis} />
                </div>

                <div className="space-y-4 sm:col-span-8">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF3B5C]" />
                    <span>Adjust preferences</span>
                  </div>

                  {[
                    { label: 'Quiet Nights ↔ Rooftop Crowds', val: social, set: setSocial },
                    { label: 'Book Cafés ↔ Fine Dining', val: food, set: setFood },
                    { label: 'Mountains ↔ Beaches', val: terrain, set: setTerrain },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="mb-1.5 flex justify-between text-xs font-medium text-zinc-300">
                        <span>{s.label}</span>
                        <span className="font-mono font-bold text-[#CCFF00]">
                          {String(s.val).padStart(2, '0')} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={s.val}
                        onChange={(e) => s.set(Number(e.target.value))}
                        style={{ '--pct': `${((s.val - 1) / 9) * 100}%` }}
                        className="sr-range"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic trait tags */}
              <div className="mt-5 flex flex-wrap gap-2">
                {live.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/[0.08] bg-[#0B0B0D] px-3 py-1 text-xs font-medium text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Midpoint partner perk preview */}
              <div
                id="perks-preview"
                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5F5F0] px-4 py-3 text-[#0B0B0D]"
              >
                <div className="flex items-center gap-2.5">
                  <TicketPercent className="h-4 w-4 shrink-0 text-[#FF3B5C]" />
                  <div>
                    <div className="text-xs font-bold">
                      {live.perk.spot} · <span className="font-mono font-semibold">{live.perk.dist}</span>
                    </div>
                    <div className="text-xs text-zinc-700">{live.perk.offer}</div>
                  </div>
                </div>
                <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-1 font-mono text-xs font-bold text-[#CCFF00]">
                  {live.perk.code}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────── */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B5C]">
              How KismatLab Works
            </span>
            <h2 className="font-display mt-2 text-3xl font-extrabold text-[#F5F5F0]">
              Three steps from vector sync to a booked table.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-400">
            Designed around meaningful local discovery instead of endless swiping.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              num: '01',
              icon: Compass,
              accent: 'text-[#FF3B5C]',
              title: '15-Vector Telemetry',
              desc: 'Calibrate Social Energy, Food, Budget, and Adventure sliders. Filtered strictly within 30–40 km and ±2 years.',
            },
            {
              num: '02',
              icon: Waypoints,
              accent: 'text-[#CCFF00]',
              title: 'Red-String Constellation',
              desc: 'Predict 5 real traits from your match’s taste vector to connect the constellation and unlock your shared workspace.',
            },
            {
              num: '03',
              icon: TicketPercent,
              accent: 'text-[#10B981]',
              title: 'Midpoint Date Passes',
              desc: 'Propose midpoint partner cafés, blend balanced 48-hour weekends, and unlock scannable SYNC-XXXX QR passes.',
            },
          ].map((card, idx) => (
            <motion.div
              key={card.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE }}
              whileHover={{ y: -3 }}
              className="rounded-2xl border border-white/[0.07] bg-[#121215] p-6 transition hover:border-white/20"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-zinc-500">{card.num}</span>
                <card.icon className={`h-5 w-5 ${card.accent}`} />
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-[#F5F5F0]">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── MINIMAL FOOTER ────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="font-display text-lg font-extrabold tracking-[-0.04em] text-[#F5F5F0]">
            kismatlab<span className="text-[#FF3B5C]">.</span>
          </div>
          <p className="text-xs text-zinc-500">
            Hyper-local compatibility · Powered by Neon PostgreSQL &amp; earthdistance
          </p>
        </div>
      </footer>
    </div>
  );
}
