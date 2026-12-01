import { useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  MapPin,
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
        transition={{ duration: 0.72, delay, ease: EASE }}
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
    rx.set(-py * 12);
    ry.set(px * 12);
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
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.35, ease: EASE }}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 800 }}
      className="group relative w-full max-w-[290px] rounded-3xl bg-[#F5F5F0] p-4 text-left text-[#0B0B0D] shadow-2xl shadow-black/60 transition-shadow hover:shadow-[#FF3B5C]/15 disabled:opacity-70"
    >
      <div className="flex items-center justify-between border-b border-dashed border-black/15 pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF3B5C]">
            INSTANT PASS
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
          <div className="font-mono text-[11px] font-bold text-[#0B0B0D]">REHAAN · 27</div>
          <div className="font-mono text-[10px] text-zinc-600">CHANDIGARH · 35KM</div>
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#0B0B0D] px-2.5 py-1 font-mono text-[10px] font-bold text-[#CCFF00]">
            <span>{demoLoading ? 'ENTERING…' : 'LAUNCH DEMO'}</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>

        {/* Crisp mini QR matrix artwork */}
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
  const scrollCardLeftY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const scrollCardRightY = useTransform(scrollYProgress, [0, 1], [0, 38]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const pX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const pY = useSpring(mouseY, { stiffness: 120, damping: 22 });
  const card1X = useTransform(pX, [-1, 1], [-10, 10]);
  const card2X = useTransform(pX, [-1, 1], [12, -12]);
  const card1MY = useTransform(pY, [-1, 1], [-8, 8]);
  const card2MY = useTransform(pY, [-1, 1], [10, -10]);

  const handleHeroMouse = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    mouseY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  // Interactive calibration preview state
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
        ? { spot: 'Kindle & Crema', dist: '3.7 KM MIDPOINT', offer: 'Complimentary Dessert for Two', code: 'SYNC-KCR' }
        : food >= 7
          ? { spot: 'The Saffron Ledger', dist: '5.4 KM MIDPOINT', offer: "Chef's Tasting Upgrade for Two", code: 'SYNC-SAF' }
          : { spot: 'Shivalik Terrace Café', dist: '6.1 KM MIDPOINT', offer: 'Sunset Window Table + Free Dessert', code: 'SYNC-SHV' };
    return { overall, tags, perk, advAxis: 11 - terrain };
  }, [social, food, terrain]);

  const marqueeItems = [
    '35KM HYPER-LOCAL RADIUS',
    '15-VECTOR TASTE SYNC',
    'ZERO ENDLESS TEXTING',
    '20% OFF FIRST DATE TABLES',
    'NEON POSTGRES EARTHDISTANCE',
    'RED-STRING CONSTELLATION',
  ];

  return (
    <div className="relative overflow-hidden bg-[#0B0B0D]">
      {/* ── ASYMMETRIC KINETIC HERO ───────────────────────────────────── */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouse}
        className="bg-telemetry-grid relative mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-12"
      >
        {/* Ambient radial glows */}
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#FF3B5C]/15 blur-[120px]" />
        <div className="pointer-events-none absolute -right-20 bottom-16 h-80 w-80 rounded-full bg-[#CCFF00]/10 blur-[120px]" />

        <div className="relative">
          {/* Top telemetry bar */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-8 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#141417] px-3.5 py-1.5 font-mono text-[11px] font-medium text-zinc-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#CCFF00]" />
              CHANDIGARH TRICITY · 30–40 KM LIVE GEO-FENCE
            </div>
            <div className="hidden font-mono text-[11px] text-zinc-500 sm:block">
              30.7410° N, 76.7790° E // COSINE VECTOR ENGINE v2
            </div>
          </motion.div>

          {/* Asymmetric 2-Card Editorial Grid + Overlapping Oversized Headline */}
          <div className="relative grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Card 1: Top-left candid cafe card */}
            <motion.div
              style={{ y: scrollCardLeftY, x: card1X }}
              className="lg:col-span-5"
            >
              <motion.div
                style={{ y: card1MY }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="group relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141417] shadow-2xl shadow-black/70"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-gradient-to-br from-[#23151B] via-[#141417] to-[#0B0B0D]">
                  <img
                    src="/images/hero-cafe.jpg"
                    alt="Couple sharing espresso at dusk"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/20 to-transparent" />
                </div>

                <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#0B0B0D]/75 px-3 py-1 font-mono text-[10px] font-semibold text-[#CCFF00] backdrop-blur-md">
                  98% LIFESTYLE SYNC
                </div>
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] text-zinc-400">SECTOR 17 · 3.7 KM</div>
                    <div className="text-sm font-bold text-[#F5F5F0]">
                      Kindle &amp; Crema First Date
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#FF3B5C] px-2 py-1 font-mono text-[10px] font-bold text-white">
                    BOOK CAFÉ
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Center/Right Column: Overlapping Headline + Staggered Lower Card + Floating QR */}
            <div className="relative flex flex-col justify-between lg:col-span-7 lg:pt-8">
              {/* Oversized Kinetic Headline overlapping seam */}
              <div className="relative z-20 lg:-ml-24 xl:-ml-32">
                <h1 className="font-display text-[46px] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#F5F5F0] drop-shadow-[0_12px_36px_rgba(0,0,0,0.9)] sm:text-[66px] xl:text-[84px]">
                  <MaskedLine delay={0.06}>STOP SWIPING.</MaskedLine>
                  <MaskedLine delay={0.16} className="text-[#FF3B5C]">
                    DATE DIFFERENT.
                  </MaskedLine>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.28, ease: EASE }}
                  className="mt-5 max-w-lg text-base font-medium leading-relaxed text-zinc-300 sm:text-lg"
                >
                  Where <span className="font-bold text-[#FF3B5C]">real compatibility</span> meets
                  local dates. 15 lifestyle telemetry sliders, strict 30–40 km{' '}
                  <span className="font-mono text-sm text-[#CCFF00]">earthdistance</span> matching,
                  and redeemable partner café tables.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.36, ease: EASE }}
                  className="mt-6 flex flex-wrap items-center gap-3.5"
                >
                  <MagneticButton
                    type="button"
                    onClick={onStartOnboarding}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FF3B5C] px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#FF3B5C]/30 transition hover:bg-[#ff264b]"
                  >
                    Start Taste Calibration
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>

                  <MagneticButton
                    type="button"
                    onClick={onDemoLogin}
                    disabled={demoLoading}
                    className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#141417] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wide text-[#F5F5F0] transition hover:border-[#CCFF00]/60 hover:text-[#CCFF00]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#CCFF00]" />
                    {demoLoading ? 'Signing in…' : '1-Click Demo'}
                  </MagneticButton>
                </motion.div>
              </div>

              {/* Lower staggered image card + floating Quick Demo QR card */}
              <div className="relative mt-10 grid items-end gap-5 sm:grid-cols-12 lg:mt-12">
                <motion.div
                  style={{ y: scrollCardRightY, x: card2X }}
                  className="sm:col-span-7"
                >
                  <motion.div
                    style={{ y: card2MY }}
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.22, ease: EASE }}
                    className="group relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141417] shadow-2xl shadow-black/70"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#141D26] via-[#141417] to-[#1E1418]">
                      <img
                        src="/images/hero-drive.jpg"
                        alt="Couple overlooking misty foothills at dusk"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-transparent" />
                    </div>
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                      <div>
                        <div className="font-mono text-[10px] text-[#CCFF00]">
                          DREAM TRIP BLENDER
                        </div>
                        <div className="text-xs font-bold text-[#F5F5F0]">
                          Mountains + Coast Compromises
                        </div>
                      </div>
                      <span className="rounded-full border border-white/15 bg-[#0B0B0D]/80 px-2.5 py-1 font-mono text-[10px] text-zinc-200">
                        38.0 KM MAX
                      </span>
                    </div>
                  </motion.div>
                </motion.div>

                <div className="flex justify-end sm:col-span-5">
                  <QuickDemoQrCard onDemoLogin={onDemoLogin} demoLoading={demoLoading} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── KINETIC INFINITE MARQUEE ──────────────────────────────────── */}
      <div className="relative z-10 -mx-2 -rotate-1 overflow-hidden border-y border-[#0B0B0D]/20 bg-[#CCFF00] py-3.5 text-[#0B0B0D] shadow-xl">
        <div className="sr-marquee-track items-center gap-8 font-display text-sm font-extrabold uppercase tracking-wider sm:text-base">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 whitespace-nowrap">
              <span>{text}</span>
              <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" />
            </span>
          ))}
        </div>
      </div>

      {/* ── INTERACTIVE 30KM RADAR & TELEMETRY SANDBOX ─────────────────── */}
      <section id="radar-preview" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF3B5C]">
              01 // LIVE COSINE ENGINE
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold text-[#F5F5F0] sm:text-4xl">
              Test how taste vectors drive real dates.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Slide any preference on the telemetry card. Sync percentages, radar geometry,
              shared traits, and the midpoint café perk respond immediately using mean-centred
              cosine scoring.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/[0.08] bg-[#141417] p-5 shadow-2xl sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF3B5C] to-[#FF8A3D] font-bold text-white">
                    AN
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-[#F5F5F0]">
                        Ananya, 26
                      </span>
                      <span className="rounded-full border border-white/10 bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        7.1 KM AWAY
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400">UX Researcher · Phase 7, Mohali</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-4 py-2 text-right">
                  <div className="font-mono text-xl font-bold leading-none text-[#CCFF00]">
                    <AnimatedNumber value={live.overall} suffix="% SYNC" />
                  </div>
                </div>
              </div>

              <div className="mt-5 grid items-center gap-5 sm:grid-cols-12">
                <div className="flex justify-center rounded-2xl border border-white/[0.06] bg-[#0B0B0D] p-3 sm:col-span-4">
                  <DarkMiniRadar social={social} food={food} budget={6} travel={live.advAxis} />
                </div>

                <div className="space-y-3.5 sm:col-span-8">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF3B5C]">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Interactive Telemetry Preview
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

              <div className="mt-4 flex flex-wrap gap-1.5">
                {live.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/[0.1] bg-[#0B0B0D] px-3 py-1 font-mono text-[11px] font-medium text-[#F5F5F0]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div
                id="perks-preview"
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F5F0] px-4 py-3 text-[#0B0B0D]"
              >
                <div className="flex items-center gap-2.5">
                  <TicketPercent className="h-4 w-4 text-[#FF3B5C]" />
                  <div>
                    <div className="text-xs font-extrabold">
                      {live.perk.spot} · <span className="font-mono">{live.perk.dist}</span>
                    </div>
                    <div className="text-[11px] font-medium text-zinc-700">{live.perk.offer}</div>
                  </div>
                </div>
                <span className="rounded-lg bg-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] font-bold text-[#CCFF00]">
                  {live.perk.code}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────── */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              num: '01',
              icon: Compass,
              accent: 'text-[#FF3B5C]',
              title: '15-Vector Telemetry',
              desc: 'Calibrate Social Energy, Food, Budget, and Adventure sliders. Neon PostgreSQL filters strictly within 30–40 km.',
            },
            {
              num: '02',
              icon: Waypoints,
              accent: 'text-[#CCFF00]',
              title: 'Red-String Constellation',
              desc: 'Predict 5 real traits from your match’s taste vector to draw the glowing SVG constellation and unlock live chat.',
            },
            {
              num: '03',
              icon: TicketPercent,
              accent: 'text-[#10B981]',
              title: 'Midpoint Boarding Passes',
              desc: 'Propose midpoint partner cafés, blend balanced 48-hour weekends, and unlock scannable SYNC-XXXX QR passes.',
            },
          ].map((card, idx) => (
            <motion.div
              key={card.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE }}
              whileHover={{ y: -4 }}
              className="rounded-3xl border border-white/[0.08] bg-[#141417] p-6 transition hover:border-white/20"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-zinc-500">{card.num}</span>
                <card.icon className={`h-5 w-5 ${card.accent}`} />
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-[#F5F5F0]">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
