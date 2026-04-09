'use client';

import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { TextReveal } from '@/components/magicui/text-reveal';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer,
  Tooltip, Line, LineChart, ReferenceLine,
} from "recharts";
import React, { useRef, useEffect, useState } from 'react';
import { CaliforniaLogo } from '@/components/CaliforniaLogo';

// Load the WebGPU 3D ball physics scene as a side-effect module
function useThreeScene() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if ((window as any).__calspots_running) return
    const script = document.createElement('script')
    script.type = 'module'
    // Unique URL each mount so the browser re-executes the module (ES modules are cached by URL)
    script.src = `/scene-calspots.js?t=${Date.now()}`
    script.id = 'calspots-scene'
    document.body.appendChild(script)
    return () => {
      if ((window as any).__calspots_cleanup) {
        ;(window as any).__calspots_cleanup()
      }
      document.getElementById('calspots-scene')?.remove()
    }
  }, [])
}
import { InteractiveHoverButton } from '@/components/magicui/interactive-hover-button';
import { AnimatedSubscribeButton } from '@/components/magicui/animated-subscribe-button';
import { TextAnimate } from '@/components/magicui/text-animate';

// ── Data ──────────────────────────────────────────────────────────────────────

const globalData = [
  { year: "1990", deaths: 423000 },
  { year: "1995", deaths: 441000 },
  { year: "2000", deaths: 458000 },
  { year: "2003", deaths: 481000 },
  { year: "2005", deaths: 487000 },
  { year: "2010", deaths: 501000 },
  { year: "2012", deaths: 508000 },
  { year: "2015", deaths: 518000 },
  { year: "2018", deaths: 527000 },
  { year: "2019", deaths: 533000 },
  { year: "2020", deaths: 537000 },
  { year: "2021", deaths: 540000 },
  { year: "2022", deaths: 543000 },
  { year: "2023", deaths: 546000 },
];

const usaData = [
  { year: "1999", deaths: 1069 },
  { year: "2001", deaths: 1200 },
  { year: "2003", deaths: 1400 },
  { year: "2005", deaths: 1580 },
  { year: "2006", deaths: 1900 },
  { year: "2008", deaths: 1490 },
  { year: "2010", deaths: 1580 },
  { year: "2012", deaths: 2109 },
  { year: "2014", deaths: 1540 },
  { year: "2016", deaths: 1610 },
  { year: "2018", deaths: 1600 },
  { year: "2019", deaths: 1620 },
  { year: "2020", deaths: 1714 },
  { year: "2021", deaths: 1750 },
  { year: "2022", deaths: 2200 },
  { year: "2023", deaths: 2325 },
];

const europeData = [
  { year: "2022", deaths: 61672 },
  { year: "2023", deaths: 47000 },
  { year: "2024", deaths: 32063 },
];

const europeCountries2024 = [
  { country: "Italy", deaths: 19038 },
  { country: "Spain", deaths: 6743 },
  { country: "Germany", deaths: 6282 },
  { country: "France", deaths: 3100 },
  { country: "Portugal", deaths: 1800 },
];

// ── Animated Counter ──────────────────────────────────────────────────────────

function AnimatedCounter({
  target,
  duration = 1800,
  prefix = '',
  suffix = '',
  decimals = 0,
}: {
  target: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (step >= steps) {
        setValue(target);
        clearInterval(timer);
      }
    }, interval);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  const display =
    decimals > 0
      ? value.toFixed(decimals)
      : Math.floor(value).toLocaleString();

  return (
    <span ref={ref}>
      {prefix}{display}{suffix}
    </span>
  );
}

// ── Recharts custom tooltip ───────────────────────────────────────────────────

function DarkTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { value: number; dataKey: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: '#111118',
        border: '1px solid rgba(255,140,0,0.25)',
        borderRadius: '10px',
        padding: '10px 14px',
        fontSize: '12px',
        color: '#e2e8f0',
      }}
    >
      <div style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</div>
      <div style={{ fontWeight: 700, color: '#FF8C00' }}>
        {Number(payload[0].value).toLocaleString()} deaths
      </div>
    </div>
  );
}

const CHART_STYLE = {
  background: '#111118',
  border: '1px solid rgba(255,140,0,0.15)',
  borderRadius: '16px',
  boxShadow: '0 8px 40px rgba(255,100,0,0.07)',
  padding: '20px',
};

// ── Corner Bracket ────────────────────────────────────────────────────────────

function CornerBracket({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const isR = pos[1] === 'r';
  const isB = pos[0] === 'b';
  return (
    <div style={{
      position: 'absolute', width: 30, height: 30, zIndex: 2, pointerEvents: 'none',
      top: isB ? undefined : 24, bottom: isB ? 24 : undefined,
      left: isR ? undefined : 24, right: isR ? 24 : undefined,
    }}>
      <div style={{
        position: 'absolute', width: 20, height: 1, background: 'rgba(255,140,0,0.2)',
        top: isB ? undefined : 0, bottom: isB ? 0 : undefined,
        left: isR ? undefined : 0, right: isR ? 0 : undefined,
      }} />
      <div style={{
        position: 'absolute', width: 1, height: 20, background: 'rgba(255,140,0,0.2)',
        top: isB ? undefined : 0, bottom: isB ? 0 : undefined,
        left: isR ? undefined : 0, right: isR ? 0 : undefined,
      }} />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

type ChartTab = 'global' | 'usa' | 'europe';

export default function Home() {
  useThreeScene()
  const [tab, setTab] = useState<ChartTab>('global');

  const textSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: textScrollProgress } = useScroll({
    target: textSectionRef,
    offset: ['start start', 'end end'],
  });
  const bgParallaxY = useTransform(textScrollProgress, [0, 1], ['0%', '-30%']);
  const bgScale = useTransform(textScrollProgress, [0, 1], [1.15, 1.0]);

  return (
    <div style={{ color: '#e2e8f0' }}>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      {/* background: transparent — the Three.js canvas (z-index:0, fixed) shows through */}
      <section style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden', background: 'transparent' }}>

        {/* Edge vignette — matches reference .overlay */}
        <div aria-hidden style={{
          position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 90%, rgba(255,140,0,0.06) 0%, transparent 50%),' +
            'radial-gradient(ellipse at 50% 50%, rgba(10,10,15,0) 0%, rgba(10,10,15,0.15) 30%, rgba(10,10,15,0.75) 80%)',
        }} />

        {/* Corner brackets */}
        <CornerBracket pos="tl" />
        <CornerBracket pos="tr" />
        <CornerBracket pos="bl" />
        <CornerBracket pos="br" />

        {/* Status badge — top right */}
        <div style={{
          position: 'absolute', top: 80, right: 48, zIndex: 3,
          display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'none',
        }}>
          <span className="cs-pulse-dot" />
          <span style={{
            fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
            fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase',
            background: 'linear-gradient(90deg, #FFD700, #FF8C00)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text', opacity: 0.8,
          }}>Live Data</span>
        </div>

        {/* ── Center hero content ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, delay: 0.2 }}
          style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center', zIndex: 2,
            width: '100%', maxWidth: 680, padding: '0 24px',
          }}
        >
          {/* Eyebrow — logo + name */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 10, marginBottom: 16,
            fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, fontWeight: 700,
            letterSpacing: '6px', textTransform: 'uppercase',
            background: 'linear-gradient(135deg, #FFD700, #FF8C00)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text', opacity: 0.9,
          }}>
            <CaliforniaLogo size={20} />
            CalSpots
          </div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.4 }}
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(42px, 6vw, 72px)',
              fontWeight: 700, margin: 0, lineHeight: 1.1,
              background: 'linear-gradient(135deg, #ffffff 0%, #FF8C00 50%, #FF4500 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 60px rgba(255, 140, 0, 0.25))',
            }}
          >
            California&apos;s heat,<br />exposed.
          </motion.h1>

          {/* Subtext */}
          <p style={{
            fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 300,
            letterSpacing: '0.5px', color: '#94a3b8', opacity: 0.7,
            marginTop: 14, lineHeight: 1.7, maxWidth: 420,
            marginLeft: 'auto', marginRight: 'auto',
          }}>
            Explore urban heat vulnerability and tree planting<br />
            priorities across California communities.
          </p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 24 }}
          >
            {['🌡️ Live Weather', '📊 Climate 2025–2035', '🚨 Heat Alerts', '📤 Municipal Export'].map((label) => (
              <span key={label} style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 10, fontWeight: 700, letterSpacing: '1px',
                padding: '6px 14px', borderRadius: 20,
                background: 'rgba(255,140,0,0.08)', border: '1px solid rgba(255,140,0,0.2)',
                color: '#FF8C00', whiteSpace: 'nowrap',
              }}>
                {label}
              </span>
            ))}
          </motion.div>

          {/* CTAs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 28 }}>
            <a
              href="/visualize"
              className="cs-cta-outline"
              style={{
                fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 700,
                letterSpacing: '2px', textTransform: 'uppercase',
                padding: '12px 28px', borderRadius: 6, textDecoration: 'none',
                background: 'transparent', color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)', transition: 'all 0.3s',
              }}
            >
              View 3D City Map
            </a>
            <a
              href="#data-section"
              className="cs-cta-primary"
              style={{
                fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 700,
                letterSpacing: '2px', textTransform: 'uppercase',
                padding: '12px 28px', borderRadius: 6, textDecoration: 'none',
                background: 'linear-gradient(135deg, #FF8C00, #FF4500)',
                color: '#fff', border: 'none', transition: 'all 0.3s',
              }}
            >
              Learn More
            </a>
          </div>

          {/* Decorative line */}
          <div style={{
            width: 40, height: 2,
            background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
            margin: '28px auto 0', opacity: 0.5, borderRadius: 1,
          }} />
        </motion.div>

        {/* ── Left panel ── */}
        <div className="cs-panel-left" style={{
          position: 'absolute', left: 48, bottom: 40, zIndex: 2,
          pointerEvents: 'none', display: 'flex', alignItems: 'flex-end', gap: 20,
        }}>
          <div style={{
            writingMode: 'vertical-rl', textOrientation: 'mixed',
            transform: 'rotate(180deg)',
            fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
            fontSize: 9, letterSpacing: '5px', textTransform: 'uppercase',
            color: '#fff', opacity: 0.2,
            display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <span style={{ display: 'block', width: 1, height: 40, background: '#FF8C00', opacity: 0.6, flexShrink: 0 }} />
            Heat Vulnerability — CalSpots
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {[
              { text: 'LIVE.FEED', accent: true },
              { text: 'GRID 100M', accent: false },
              { text: 'R² 0.91', accent: false },
              { text: 'MAE 0.09', accent: false },
              { text: 'V.1.0', accent: true },
            ].map(({ text, accent }) => (
              <span key={text} style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
                fontSize: 10, letterSpacing: '3px',
                color: accent ? '#FF8C00' : '#fff',
                opacity: accent ? 0.5 : 0.15,
              }}>
                {text}
              </span>
            ))}
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="cs-panel-right" style={{
          position: 'absolute', right: 48, bottom: 40, zIndex: 2,
          pointerEvents: 'none', textAlign: 'right',
        }}>
          {[['50K', 'Data Points'], ['100m', 'Grid Res'], ['0.91', 'Model R²']].map(([value, label]) => (
            <div key={label} style={{ marginBottom: 28 }}>
              <div style={{
                fontFamily: "'Space Grotesk', sans-serif", fontSize: 38,
                background: 'linear-gradient(135deg, #FFD700, #FF8C00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text', lineHeight: 1, opacity: 0.9,
              }}>
                {value}
              </div>
              <div style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
                fontSize: 9, letterSpacing: '5px', textTransform: 'uppercase',
                color: '#fff', opacity: 0.25, marginTop: 4,
              }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Bottom tags ── */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '28px 48px', pointerEvents: 'none',
        }}>
          {['NDVI Analysis', 'Land Surface Temp', 'Random Forest ML', 'Heat Vulnerability'].map((tag, i) => (
            <span key={tag} style={{
              fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
              fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase',
              color: '#fff', opacity: 0.25, padding: '6px 22px',
              borderLeft: i > 0 ? '1px solid rgba(255,140,0,0.25)' : 'none',
            }}>
              {tag}
            </span>
          ))}
        </div>

      </section>

      {/* ══════════════════════════════════════════════════════════════
           DATA SECTIONS — scrollable below hero
           ══════════════════════════════════════════════════════════════ */}
      <div ref={textSectionRef} id="data-section" className="relative w-full" style={{ background: '#0a0a0f' }}>

        {/* Clipped parallax layer */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          <motion.div
            style={{ y: bgParallaxY, scale: bgScale }}
            className="absolute inset-0 w-full"
          >
            <img
              src="/NDVIBackgroundimage.png"
              alt=""
              className="w-full object-cover"
              style={{ height: '115%', minHeight: '115%', opacity: 0.22, filter: 'saturate(1.5) brightness(1.05)' }}
            />
          </motion.div>
          <div
            className="absolute inset-0"
            style={{
              background: [
                'linear-gradient(to bottom,',
                '  #0a0a0f 0%,',
                '  transparent 6%,',
                '  transparent 42%,',
                '  rgba(10,10,15,0.25) 54%,',
                '  rgba(10,10,15,0.60) 65%,',
                '  rgba(10,10,15,0.88) 76%,',
                '  #0a0a0f 86%)',
              ].join(''),
            }}
          />
        </div>

        {/* ── Text Reveal ── */}
        <section
          id="text-reveal-section"
          className="w-full flex flex-col items-center text-center justify-start h-[300vh] relative"
        >
          <TextReveal className="title text-left relative z-10">
            {`Heat doesn't care where you live. But it hits harder in some places than others.`}
          </TextReveal>
        </section>

        {/* ── Big Impact Number ── */}
        <section className="w-full flex flex-col items-center justify-center text-center max-w-xl mx-auto -mt-[68rem] mb-0 relative z-10 px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.9 }}
          >
            <div
              className="text-[5rem] sm:text-[7rem] md:text-[9rem] font-black leading-none mb-2"
              style={{
                background: 'linear-gradient(160deg, #ffffff 30%, #FF4500 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <AnimatedCounter target={5000000} duration={2200} />
            </div>
            <p className="text-base sm:text-lg text-[#94a3b8] mb-1">
              premature deaths from non-optimal temperatures — every year.
            </p>
            <p className="text-sm text-[#64748b]">
              Source: Lancet Planetary Health · Our World in Data
            </p>
          </motion.div>
        </section>

        {/* ── Stat Cards ── */}
        <section className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 mt-16 max-w-4xl mx-auto px-4 relative z-10">
          {[
            { value: 546000, label: 'annual heat deaths', sub: '2023 estimate', suffix: '', prefix: '' },
            { value: 23, label: 'increase since 1990s', sub: 'heat mortality rate', suffix: '%', prefix: '+' },
            { value: 178000, label: 'heatwave deaths in 2023', sub: 'extreme events only', suffix: '+', prefix: '' },
            { value: 370, label: 'projected future increase', sub: 'under climate change', suffix: '%', prefix: 'up to ' },
          ].map(({ value, label, sub, suffix, prefix }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7 }}
              style={{
                background: '#111118',
                border: '1px solid rgba(255,140,0,0.15)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
              }}
            >
              <div
                className="text-2xl sm:text-3xl font-black mb-1"
                style={{ color: '#FF8C00', fontVariantNumeric: 'tabular-nums' }}
              >
                <AnimatedCounter target={value} prefix={prefix} suffix={suffix} duration={1600} />
              </div>
              <div className="text-xs text-[#e2e8f0] font-semibold">{label}</div>
              <div className="text-[10px] text-[#64748b] mt-0.5">{sub}</div>
            </motion.div>
          ))}
        </section>

        {/* ── Chart Section ── */}
        <section className="w-full flex flex-col items-center justify-center mt-16 max-w-4xl mx-auto px-4 relative z-10">

          {/* Tab bar */}
          <div className="flex gap-2 mb-6 p-1 rounded-full" style={{ background: '#111118', border: '1px solid rgba(255,140,0,0.12)' }}>
            {(['global', 'usa', 'europe'] as ChartTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '6px 20px', borderRadius: '100px', fontSize: '13px', fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  background: tab === t ? 'linear-gradient(90deg, #FF8C00, #FF4500)' : 'transparent',
                  color: tab === t ? '#fff' : '#64748b',
                  transition: 'all 0.2s',
                }}
              >
                {t === 'global' ? '🌍 Global' : t === 'usa' ? '🇺🇸 USA' : '🇪🇺 Europe'}
              </button>
            ))}
          </div>

          <div className="w-full flex flex-col md:flex-row gap-6 items-start">

            {/* ── Global Tab ── */}
            {tab === 'global' && (
              <>
                <div className="w-full md:w-3/5" style={CHART_STYLE}>
                  <div className="text-sm font-semibold text-[#e2e8f0] mb-1">Global Heat-Related Deaths (1990–2023)</div>
                  <div className="text-xs text-[#64748b] mb-4">Annual deaths from non-optimal temperatures (millions scale)</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={globalData} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
                      <defs>
                        <linearGradient id="globalGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#FF4500" stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,140,0,0.07)" vertical={false} />
                      <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval={2} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} width={38} />
                      <Tooltip content={<DarkTooltip />} />
                      <ReferenceLine x="2003" stroke="rgba(255,80,0,0.4)" strokeDasharray="4 3" label={{ value: '2003 EU heatwave', fill: '#FF8C00', fontSize: 9, position: 'insideTopLeft' }} />
                      <Area dataKey="deaths" stroke="#FF8C00" strokeWidth={2} fill="url(#globalGrad)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-2/5 flex flex-col gap-3">
                  {[
                    { label: '546,000', desc: 'annual deaths from extreme heat (2023)', color: '#FF8C00' },
                    { label: '5 million', desc: 'annual deaths from all non-optimal temperatures', color: '#FF4500' },
                    { label: '+23%', desc: 'increase in heat mortality rate since the 1990s', color: '#f59e0b' },
                    { label: '370%', desc: 'projected increase under unmitigated climate change', color: '#ef4444' },
                  ].map(({ label, desc, color }) => (
                    <div key={label} style={{ background: '#111118', border: `1px solid ${color}22`, borderLeft: `3px solid ${color}`, borderRadius: '10px', padding: '12px 14px' }}>
                      <div className="font-black text-lg" style={{ color }}>{label}</div>
                      <div className="text-xs text-[#64748b] mt-0.5">{desc}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── USA Tab ── */}
            {tab === 'usa' && (
              <>
                <div className="w-full md:w-3/5" style={CHART_STYLE}>
                  <div className="text-sm font-semibold text-[#e2e8f0] mb-1">USA Heat Deaths (1999–2023)</div>
                  <div className="text-xs text-[#64748b] mb-4">CDC WONDER database — extreme heat as underlying cause</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={usaData} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,140,0,0.07)" vertical={false} />
                      <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval={2} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} width={38} />
                      <Tooltip content={<DarkTooltip />} />
                      <Line dataKey="deaths" stroke="#FF8C00" strokeWidth={2} dot={{ r: 3, fill: '#FF8C00', stroke: 'none' }} activeDot={{ r: 5, fill: '#FF4500' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-2/5 flex flex-col gap-3">
                  {[
                    { label: '2,325', desc: 'heat deaths in 2023 — highest in recorded history', color: '#FF4500' },
                    { label: '1,069', desc: 'heat deaths in 1999 — the CDC baseline year', color: '#FF8C00' },
                    { label: '+117%', desc: 'increase from 1999 to 2023 (24 years)', color: '#f59e0b' },
                    { label: '2,109', desc: 'peak year deaths in 2012 during severe US drought', color: '#94a3b8' },
                  ].map(({ label, desc, color }) => (
                    <div key={label} style={{ background: '#111118', border: `1px solid ${color}22`, borderLeft: `3px solid ${color}`, borderRadius: '10px', padding: '12px 14px' }}>
                      <div className="font-black text-lg" style={{ color }}>{label}</div>
                      <div className="text-xs text-[#64748b] mt-0.5">{desc}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── Europe Tab ── */}
            {tab === 'europe' && (
              <>
                <div className="w-full md:w-3/5 flex flex-col gap-4">
                  <div style={CHART_STYLE}>
                    <div className="text-sm font-semibold text-[#e2e8f0] mb-1">Europe — Annual Heat Deaths</div>
                    <div className="text-xs text-[#64748b] mb-4">Total heat-related excess deaths, 2022–2024</div>
                    <ResponsiveContainer width="100%" height={140}>
                      <BarChart data={europeData} margin={{ left: 0, right: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,140,0,0.07)" vertical={false} />
                        <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} width={34} />
                        <Tooltip content={<DarkTooltip />} />
                        <Bar dataKey="deaths" radius={[6, 6, 0, 0]} fill="#FF8C00" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={CHART_STYLE}>
                    <div className="text-sm font-semibold text-[#e2e8f0] mb-3">2024 — Top Countries</div>
                    <ResponsiveContainer width="100%" height={130}>
                      <BarChart data={europeCountries2024} layout="vertical" margin={{ left: 10, right: 10 }}>
                        <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis dataKey="country" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={62} />
                        <Tooltip content={<DarkTooltip />} />
                        <Bar dataKey="deaths" radius={[0, 6, 6, 0]} fill="#FF4500" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="w-full md:w-2/5 flex flex-col gap-3">
                  {[
                    { label: '61,672', desc: '2022 deaths — record heatwaves across Western Europe', color: '#FF4500' },
                    { label: '47,000+', desc: '2023 deaths — still devastating despite below-record temps', color: '#FF8C00' },
                    { label: '19,038', desc: 'Italy 2024 — highest toll of any European nation', color: '#f59e0b' },
                    { label: '~130K', desc: 'European heat deaths in just 3 years (2022–2024)', color: '#94a3b8' },
                  ].map(({ label, desc, color }) => (
                    <div key={label} style={{ background: '#111118', border: `1px solid ${color}22`, borderLeft: `3px solid ${color}`, borderRadius: '10px', padding: '12px 14px' }}>
                      <div className="font-black text-lg" style={{ color }}>{label}</div>
                      <div className="text-xs text-[#64748b] mt-0.5">{desc}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

          </div>

          <p className="text-[10px] text-[#374151] mt-4 text-center">
            Sources: Our World in Data · Lancet Planetary Health · CDC WONDER · PubMed Central · European Environment Agency
          </p>
        </section>

        {/* ── Narrative bridge ── */}
        <section className="w-full max-w-2xl mx-auto mt-20 mb-4 px-4 relative z-10">
          <motion.p
            className="text-base text-[#94a3b8] text-center leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
          >
            Heat-related mortality is rising in every region — driven by climate change, urban heat
            islands, aging populations, and unequal access to cooling. The elderly are
            disproportionately at risk, and heatwaves are now the deadliest extreme weather event
            in many countries.{' '}
            <span style={{ color: '#FF8C00', fontWeight: 600 }}>
              CalSpots exists to give communities the tools to fight back.
            </span>
          </motion.p>
        </section>

      </div>{/* ── end data wrapper ── */}

      {/* ── CTA Section ── */}
      <section className="w-full flex flex-col items-center justify-center mt-24 mb-16 max-w-lg mx-auto gap-6 px-4" style={{ background: '#0a0a0f' }}>
        <TextAnimate animation="slideUp" by="word" as="h3" className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 text-center">
          Ready to explore?
        </TextAnimate>
        <TextAnimate animation="slideUp" by="word" as="p" className="text-base text-[#94a3b8] text-center mb-4">
          Dive into how we built it, or jump straight to the interactive map.
        </TextAnimate>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          <a href="/about" style={{ textDecoration: 'none' }}>
            <InteractiveHoverButton style={{ border: '1.2px solid #FF8C00', color: '#e2e8f0', background: 'transparent' }}>
              How We Built It
            </InteractiveHoverButton>
          </a>
          <a href="/visualize" style={{ textDecoration: 'none' }}>
            <AnimatedSubscribeButton
              className="text-white border transition-colors duration-300 rounded-full px-8 py-3 text-lg font-semibold"
              style={{ background: 'linear-gradient(90deg, #FF8C00, #FF4500)', border: '1px solid #FF8C00' }}
            >
              <span>3D City Map</span>
              <span>3D City Map</span>
            </AnimatedSubscribeButton>
          </a>
        </div>
      </section>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500&display=swap');

        @font-face {
          font-family: 'NeueHaasDisplay';
          src: url('/fonts/NeueHaasDisplayMediu.woff') format('woff');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        .cs-pulse-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #FF8C00;
          box-shadow: 0 0 8px #FF8C00;
          animation: cs-pulse 2s ease-in-out infinite;
          flex-shrink: 0;
          display: inline-block;
        }

        @keyframes cs-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .cs-cta-outline:hover {
          border-color: #FF8C00 !important;
          color: #FF8C00 !important;
          box-shadow: 0 0 20px rgba(255,140,0,0.1);
        }

        .cs-cta-primary:hover {
          filter: brightness(1.15);
          box-shadow: 0 0 30px rgba(255,140,0,0.3);
        }

        @media (max-width: 900px) {
          .cs-panel-left,
          .cs-panel-right {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
