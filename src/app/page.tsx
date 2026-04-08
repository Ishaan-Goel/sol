'use client';

import { InteractiveHoverButton } from '@/components/magicui/interactive-hover-button';
import { AnimatedSubscribeButton } from '@/components/magicui/animated-subscribe-button';
import { TextAnimate } from '@/components/magicui/text-animate';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { TextReveal } from '@/components/magicui/text-reveal';
import { TrendingUp } from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer,
  Tooltip, Line, LineChart, ReferenceLine,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { useRef, useEffect, useState } from 'react';
import { CaliforniaLogo } from '@/components/CaliforniaLogo';

// ── Data ──────────────────────────────────────────────────────────────────────

const globalData = [
  { year: "1990", deaths: 423000 },
  { year: "1995", deaths: 441000 },
  { year: "2000", deaths: 458000 },
  { year: "2003", deaths: 481000 }, // European heatwave year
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

// ── Page ──────────────────────────────────────────────────────────────────────

type ChartTab = 'global' | 'usa' | 'europe';

export default function Home() {
  const [tab, setTab] = useState<ChartTab>('global');

  const textSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: textScrollProgress } = useScroll({
    target: textSectionRef,
    offset: ['start start', 'end end'],
  });
  const bgParallaxY = useTransform(textScrollProgress, [0, 1], ['0%', '-30%']);
  const bgScale = useTransform(textScrollProgress, [0, 1], [1.15, 1.0]);

  return (
    <div className="flex flex-col items-center min-h-screen px-4 sm:px-8 md:px-16 lg:px-32 xl:px-0 max-w-5xl mx-auto relative bg-[#0a0a0f] text-[#e2e8f0] pt-14">

      {/* ── Hero Section ── */}
      <section className="w-full flex flex-col items-center justify-center min-h-screen relative overflow-hidden" style={{ padding: '10vw 2vw' }}>

        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse 80% 55% at 50% 110%, rgba(255, 100, 0, 0.55) 0%, rgba(255, 60, 0, 0.25) 40%, transparent 70%),' +
              'radial-gradient(ellipse 60% 40% at 50% 100%, rgba(255, 200, 0, 0.35) 0%, rgba(255, 120, 0, 0.15) 50%, transparent 70%)',
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            backgroundImage:
              'linear-gradient(rgba(255,120,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,120,0,0.04) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 100%, black, transparent)',
          }}
        />

        <motion.div
          className="wordmark flex items-center justify-center gap-2 mt-0 relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, delay: 0.2 }}
        >
          <CaliforniaLogo size={32} />
          <span
            className="text-3xl font-bold tracking-tight"
            style={{
              fontFamily: 'NeueHaasDisplay, Neue, sans-serif',
              background: 'linear-gradient(90deg, #FFD700 0%, #FF8C00 55%, #FF4500 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            CalSpots
          </span>
        </motion.div>

        <motion.h1
          className="slogan text-6xl sm:text-7xl md:text-8xl font-bold text-center mb-6 mt-3 leading-tight max-w-2xl mx-auto relative z-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.4 }}
          style={{
            background: 'linear-gradient(160deg, #ffffff 40%, #ff8c00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          California's heat, exposed.
        </motion.h1>

        <TextAnimate
          animation="slideUp"
          by="word"
          className="text-[15px] mb-8 text-[#94a3b8] text-center max-w-[480px] relative z-10"
        >
          Explore urban heat vulnerability and tree planting priorities in California — with live weather, climate projections, and heat alerts.
        </TextAnimate>

        <motion.div
          className="flex flex-wrap gap-2 justify-center mb-8 relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          {['🌡️ Live Weather', '📊 Climate 2025–2035', '🚨 Heat Alerts', '📤 Municipal Export'].map((label) => (
            <span
              key={label}
              style={{
                background: 'rgba(255, 140, 0, 0.1)',
                border: '1px solid rgba(255, 140, 0, 0.3)',
                borderRadius: '100px',
                padding: '4px 12px',
                fontSize: '12px',
                color: '#FF8C00',
                fontWeight: 600,
              }}
            >
              {label}
            </span>
          ))}
        </motion.div>

        <div className="landing-btn-row relative z-10" style={{ display: 'flex', flexDirection: 'row', gap: 16, marginBottom: 24 }}>
          <a href="/visualize" style={{ textDecoration: 'none' }}>
            <InteractiveHoverButton style={{ border: '1.2px solid #FF8C00', color: '#e2e8f0', background: 'transparent' }}>
              View 3D City Map Visualization
            </InteractiveHoverButton>
          </a>
          <AnimatedSubscribeButton
            className="text-white border transition-colors duration-300 rounded-full px-6 py-2 focus:outline focus:outline-2"
            style={{
              background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
              border: '1px solid #FF8C00',
            }}
            onClick={() => {
              const el = document.getElementById('text-reveal-section');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <span>Learn More</span>
            <span>Learn More</span>
          </AnimatedSubscribeButton>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
           BG WRAPPER — parallax image fades to black across the full
           text-reveal → counter → stat cards → charts → narrative run
           ══════════════════════════════════════════════════════════════ */}
      <div ref={textSectionRef} className="relative w-full">

        {/* Clipped parallax layer — image + long fade-to-black gradient */}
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

          {/* Smooth fade: image visible at top → fully black by chart section */}
          <div
            className="absolute inset-0"
            style={{
              background: [
                'linear-gradient(to bottom,',
                '  #0a0a0f 0%,',           /* solid before text reveal starts */
                '  transparent 6%,',        /* image fades in */
                '  transparent 42%,',       /* fully visible during scroll-text */
                '  rgba(10,10,15,0.25) 54%,',/* gentle darkening near counter */
                '  rgba(10,10,15,0.60) 65%,',/* stat cards — noticeably darker */
                '  rgba(10,10,15,0.88) 76%,',/* charts — nearly black */
                '  #0a0a0f 86%)',            /* fully black by narrative */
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
        <section className="w-full flex flex-col items-center justify-center text-center max-w-xl mx-auto -mt-[68rem] mb-0 relative z-10">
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
        <section className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 mt-16 max-w-4xl mx-auto px-2 relative z-10">
        {[
          {
            value: 546000,
            label: 'annual heat deaths',
            sub: '2023 estimate',
            suffix: '',
            prefix: '',
          },
          {
            value: 23,
            label: 'increase since 1990s',
            sub: 'heat mortality rate',
            suffix: '%',
            prefix: '+',
          },
          {
            value: 178000,
            label: 'heatwave deaths in 2023',
            sub: 'extreme events only',
            suffix: '+',
            prefix: '',
          },
          {
            value: 370,
            label: 'projected future increase',
            sub: 'under climate change',
            suffix: '%',
            prefix: 'up to ',
          },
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
        <section className="w-full flex flex-col items-center justify-center mt-16 max-w-4xl mx-auto px-2 relative z-10">

        {/* Tab bar */}
        <div className="flex gap-2 mb-6 p-1 rounded-full" style={{ background: '#111118', border: '1px solid rgba(255,140,0,0.12)' }}>
          {(['global', 'usa', 'europe'] as ChartTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '6px 20px',
                borderRadius: '100px',
                fontSize: '13px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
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
                <div className="text-sm font-semibold text-[#e2e8f0] mb-1">
                  Global Heat-Related Deaths (1990–2023)
                </div>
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
                    <YAxis
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                      width={38}
                    />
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
                  <div
                    key={label}
                    style={{
                      background: '#111118',
                      border: `1px solid ${color}22`,
                      borderLeft: `3px solid ${color}`,
                      borderRadius: '10px',
                      padding: '12px 14px',
                    }}
                  >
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
                <div className="text-sm font-semibold text-[#e2e8f0] mb-1">
                  USA Heat Deaths (1999–2023)
                </div>
                <div className="text-xs text-[#64748b] mb-4">CDC WONDER database — extreme heat as underlying cause</div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={usaData} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
                    <defs>
                      <linearGradient id="usaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#FF4500" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,140,0,0.07)" vertical={false} />
                    <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval={2} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} width={38} />
                    <Tooltip content={<DarkTooltip />} />
                    <Line
                      dataKey="deaths"
                      stroke="#FF8C00"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#FF8C00', stroke: 'none' }}
                      activeDot={{ r: 5, fill: '#FF4500' }}
                    />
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
                  <div
                    key={label}
                    style={{
                      background: '#111118',
                      border: `1px solid ${color}22`,
                      borderLeft: `3px solid ${color}`,
                      borderRadius: '10px',
                      padding: '12px 14px',
                    }}
                  >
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
                      <YAxis
                        tick={{ fill: '#64748b', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                        width={34}
                      />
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
                  <div
                    key={label}
                    style={{
                      background: '#111118',
                      border: `1px solid ${color}22`,
                      borderLeft: `3px solid ${color}`,
                      borderRadius: '10px',
                      padding: '12px 14px',
                    }}
                  >
                    <div className="font-black text-lg" style={{ color }}>{label}</div>
                    <div className="text-xs text-[#64748b] mt-0.5">{desc}</div>
                  </div>
                ))}
              </div>
            </>
          )}

        </div>

        {/* Source footnote */}
        <p className="text-[10px] text-[#374151] mt-4 text-center">
          Sources: Our World in Data · Lancet Planetary Health · CDC WONDER · PubMed Central · European Environment Agency
        </p>
      </section>

        {/* ── Narrative bridge ── */}
        <section className="w-full max-w-2xl mx-auto mt-20 mb-4 px-2 relative z-10">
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

      </div>{/* ── end BG WRAPPER ── */}

      {/* ── CTA Section ── */}
      <section className="w-full flex flex-col items-center justify-center mt-24 mb-16 max-w-lg mx-auto gap-6">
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
              style={{
                background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
                border: '1px solid #FF8C00',
              }}
            >
              <span>3D City Map</span>
              <span>3D City Map</span>
            </AnimatedSubscribeButton>
          </a>
        </div>
      </section>

      <style jsx global>{`
        @font-face {
          font-family: 'NeueHaasDisplay';
          src: url('/fonts/NeueHaasDisplayMediu.woff') format('woff');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }
        @media (max-width: 900px) {
          .landing-btn-row {
            gap: 8px !important;
          }
          .landing-btn-row a > *, .landing-btn-row button {
            font-size: 13px !important;
            padding: 7px 14px !important;
            border-radius: 18px !important;
            min-width: 0 !important;
            height: 36px !important;
            line-height: 1.1 !important;
          }
        }
      `}</style>
    </div>
  );
}
