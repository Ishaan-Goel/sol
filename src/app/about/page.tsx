'use client';

import { TextAnimate } from '@/components/magicui/text-animate';
import { AnimatedBeamDemo } from '@/components/AnimatedBeamDemo';
import { VelocityScroll } from '@/components/magicui/scroll-based-velocity';
import { AnimatedSubscribeButton } from '@/components/magicui/animated-subscribe-button';
import { HeatmapChart } from '@/components/HeatmapChart';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

// ── Realistic 14×14 heatmap data ─────────────────────────────────────────────
// Row 0 = top (lat 43.650), Row 13 = bottom (lat 43.636)
// Col 0 = left (lon -79.395), Col 13 = right (lon -79.3775)

const TREE_DATA: number[][] = [
  [0.001,0.000,0.001,0.002,0.000,0.000,0.000,0.001,0.001,0.001,0.000,0.001,0.000,0.001],
  [0.002,0.003,0.000,0.001,0.000,0.001,0.000,0.001,0.001,0.002,0.000,0.000,0.001,0.001],
  [0.003,0.004,0.002,0.001,0.002,0.000,0.001,0.000,0.000,0.001,0.001,0.002,0.001,0.000],
  [0.002,0.003,0.001,0.001,0.001,0.000,0.002,0.003,0.001,0.000,0.001,0.001,0.001,0.000],
  [0.000,0.001,0.002,0.001,0.000,0.002,0.003,0.002,0.001,0.002,0.000,0.001,0.000,0.001],
  [0.001,0.001,0.001,0.002,0.002,0.001,0.002,0.001,0.003,0.002,0.001,0.000,0.001,0.001],
  [0.001,0.002,0.002,0.001,0.003,0.004,0.002,0.001,0.001,0.003,0.002,0.001,0.001,0.000],
  [0.000,0.001,0.002,0.002,0.003,0.003,0.003,0.004,0.002,0.001,0.001,0.001,0.001,0.001],
  [0.001,0.001,0.001,0.000,0.002,0.003,0.004,0.005,0.003,0.001,0.002,0.001,0.000,0.001],
  [0.000,0.001,0.001,0.001,0.001,0.005,0.006,0.004,0.002,0.001,0.001,0.000,0.001,0.000],
  [0.001,0.000,0.002,0.001,0.003,0.004,0.003,0.002,0.001,0.001,0.001,0.001,0.000,0.001],
  [0.001,0.001,0.001,0.002,0.001,0.002,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.000],
  [0.001,0.002,0.001,0.000,0.001,0.001,0.001,0.002,0.001,0.001,0.001,0.000,0.001,0.001],
  [0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.000,0.001,0.001,0.001,0.001,0.000],
];

const BUILDING_DATA: number[][] = [
  [ 25, 40, 30, 55, 35, 60, 45, 30, 55, 70, 50, 35, 40, 25],
  [ 40, 55, 65, 50, 70, 55, 40, 60, 45, 80, 60, 50, 35, 45],
  [ 35, 65, 80, 75, 90, 85, 70, 55, 75, 60, 70, 55, 45, 30],
  [ 50, 75, 90,100, 95,110, 85, 70, 85, 90, 80, 65, 55, 40],
  [ 45, 80,100,115,120,130,110, 85, 70, 80, 65, 55, 45, 35],
  [ 40, 80, 95,140,180,155, 95, 70, 55, 65, 55, 45, 35, 30],
  [ 35, 70,160,230,290,250,130, 80, 60, 70, 55, 40, 30, 25],
  [ 30, 60,195,310,300,230,160, 90, 65, 55, 45, 35, 25, 20],
  [ 30, 50,170,285,280,200,130, 70, 50, 45, 40, 30, 20, 18],
  [ 25, 45,110,155,130,100, 65, 50, 40, 35, 30, 25, 18, 15],
  [ 30, 40, 65, 80, 70, 60, 45, 40, 35, 30, 25, 20, 18, 15],
  [ 25, 35, 45, 55, 50, 45, 35, 30, 28, 25, 20, 18, 15, 12],
  [ 20, 28, 35, 40, 35, 30, 28, 25, 22, 20, 18, 15, 12, 10],
  [ 15, 20, 25, 28, 25, 22, 20, 18, 15, 15, 12, 12, 10,  8],
];

export default function AboutPage() {
  const pipelineRef = useRef<HTMLElement>(null);
  const { scrollYProgress: pipelineScroll } = useScroll({
    target: pipelineRef,
    offset: ['start end', 'end start'],
  });
  const pipelineBgY = useTransform(pipelineScroll, [0, 1], ['0%', '-25%']);
  const pipelineBgScale = useTransform(pipelineScroll, [0, 1], [1.15, 1.0]);

  return (
    <div className="flex flex-col items-center min-h-screen px-4 sm:px-8 md:px-16 lg:px-32 xl:px-0 max-w-5xl mx-auto relative bg-[#0a0a0f] text-[#e2e8f0] pt-20">
      {/* Subtle gradient background */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(255, 100, 0, 0.08) 0%, transparent 70%)',
        }}
      />

      {/* ── Page Hero ── */}
      <section className="w-full flex flex-col items-center text-center pt-16 pb-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span style={{
            background: 'rgba(255, 140, 0, 0.1)',
            border: '1px solid rgba(255, 140, 0, 0.3)',
            borderRadius: '100px',
            padding: '4px 16px',
            fontSize: '12px',
            color: '#FF8C00',
            fontWeight: 600,
          }}>
            How We Built It
          </span>
        </motion.div>
        <motion.h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold mt-6 mb-4 leading-tight"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          style={{
            background: 'linear-gradient(160deg, #ffffff 40%, #ff8c00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          So what did we do about it?
        </motion.h1>
        <motion.p
          className="text-base text-[#94a3b8] max-w-xl mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          We put on our thinking caps and built a machine learning model that accurately showcases
          "CalSpots" in California based on vegetation and urban island heat influencing factors.
        </motion.p>
        <motion.p
          className="text-base text-[#94a3b8] max-w-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.45 }}
        >
          TLDR: Check for trees and building density around a specific location. Mix it in with
          temperatures and some special ML magic and you get a heat vulnerability score.
        </motion.p>
      </section>

      {/* ── ML Pipeline — parallax section ── */}
      <section
        ref={pipelineRef}
        className="w-full relative z-10 mt-8 mb-4"
        style={{ minHeight: '520px' }}
      >
        {/* Clipped parallax background — sits behind, never clips diagram */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <motion.div
            aria-hidden
            style={{ y: pipelineBgY, scale: pipelineBgScale }}
            className="absolute inset-0 w-full"
          >
            <img
              src="/NDVICalifornia.png"
              alt=""
              className="w-full object-cover"
              style={{ height: '130%', minHeight: '130%', opacity: 0.12, filter: 'saturate(1.6) brightness(0.9)' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 100% 80% at 50% 50%, transparent 20%, #0a0a0f 90%),' +
                  'linear-gradient(to bottom, #0a0a0f 0%, transparent 15%, transparent 85%, #0a0a0f 100%)',
              }}
            />
          </motion.div>
        </div>

        {/* Pipeline diagram — desktop: uses negative margin to extend, overflow visible */}
        <div className="hidden md:block relative z-10" style={{ marginLeft: '-5rem', marginRight: '-5rem' }}>
          <AnimatedBeamDemo />
        </div>

        {/* Pipeline — mobile fallback */}
        <div className="md:hidden w-full flex flex-col gap-3 px-2 py-6 relative z-10">
          {[
            'NDVI (Vegetation Index)',
            'LST (Land Surface Temp)',
            'Building Footprint Density',
            'Google Earth Engine',
            'Random Forest ML Model',
            'Gemini-2.5-Flash Tuner',
            'Tuned Weights → Heat Score',
          ].map((step, i) => (
            <div
              key={step}
              className="flex items-center gap-3 rounded-lg border border-[#2a2a3a] bg-[#111118] px-4 py-3"
            >
              <span
                className="text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(255,140,0,0.15)', color: '#FF8C00' }}
              >
                {i + 1}
              </span>
              <span className="text-sm text-[#e2e8f0]">{step}</span>
            </div>
          ))}
        </div>

        {/* ── Pipeline image strip ── */}
        <div className="w-full px-4 pb-8 relative z-10">
          <div className="text-xs font-semibold text-[#64748b] uppercase tracking-widest text-center mb-4">
            Data at each stage
          </div>
          <div className="flex flex-col sm:flex-row items-stretch justify-center gap-0 overflow-x-auto">
            {[
              { label: 'NDVI Input',          sublabel: 'Vegetation Index',  src: '/NDVICalifornia.png',           alt: 'NDVI raster', accent: '#22c55e' },
              { label: 'LST Input',           sublabel: 'Land Surface Temp', src: '/LSTCalifornia.png',            alt: 'LST raster',  accent: '#f97316' },
              { label: 'Building Density',    sublabel: 'Urban Footprint',   src: '/BuildingDensity.png',          alt: 'Building density', accent: '#ef4444' },
              { label: 'Vulnerability Output',sublabel: 'Heat Score Map',    src: '/gradientorangecalifornia.png', alt: 'Heat output', accent: '#FF8C00' },
            ].map(({ label, sublabel, src, alt, accent }, i, arr) => (
              <div key={label} className="flex flex-row sm:flex-col items-center sm:items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  style={{
                    background: 'rgba(17,17,24,0.92)',
                    border: `1px solid ${accent}44`,
                    borderRadius: '12px',
                    overflow: 'hidden',
                    minWidth: '175px',
                    maxWidth: '210px',
                    flex: '1 1 0',
                  }}
                >
                  <div className="text-center px-3 py-2" style={{ borderBottom: `1px solid ${accent}22` }}>
                    <div className="text-xs font-semibold" style={{ color: accent }}>{label}</div>
                    <div className="text-[10px] text-[#64748b]">{sublabel}</div>
                  </div>
                  <img src={src} alt={alt} className="w-full object-cover" style={{ height: '130px', display: 'block' }} />
                </motion.div>
                {i < arr.length - 1 && (
                  <div className="flex items-center justify-center sm:rotate-0 mx-2 my-0 sm:my-2 self-center">
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                      <path d="M4 10h12M12 6l4 4-4 4" stroke="#FF8C00" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Remote Sensing Data ── */}
      <section className="w-full relative z-10 mt-16">
        <TextAnimate animation="slideUp" by="word" as="h2" className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-center">
          Remote Sensing Data
        </TextAnimate>
        <p className="text-[#94a3b8] text-center text-base mb-12 max-w-xl mx-auto">
          Both NDVI and LST rasters were exported directly from Google Earth Engine using Landsat 8/9 imagery for California.
        </p>
        <div className="flex flex-col sm:flex-row items-start justify-center gap-12">
          <div className="flex flex-col items-center w-full sm:w-auto">
            <div style={{ perspective: '1200px' }}>
              <img src="/NDVICalifornia.png" alt="NDVI raster — California" className="w-80 rounded-xl shadow-2xl" style={{ transform: 'rotateY(-6deg) rotateX(4deg)' }} />
            </div>
            <div className="mt-5 text-sm text-[#94a3b8] text-left w-80">
              <div className="font-semibold text-[#e2e8f0] mb-1" style={{ fontSize: '0.9rem' }}>Google Earth Rasterization of NDVI</div>
              NDVI raster shows vegetation health and density across California, with brighter areas indicating more vegetation.
            </div>
          </div>
          <div className="flex flex-col items-center w-full sm:w-auto">
            <div style={{ perspective: '1200px' }}>
              <img src="/LSTCalifornia.png" alt="LST raster — California" className="w-80 rounded-xl shadow-2xl" style={{ transform: 'rotateY(6deg) rotateX(4deg)' }} />
            </div>
            <div className="mt-5 text-sm text-[#94a3b8] text-left w-80">
              <div className="font-semibold text-[#e2e8f0] mb-1" style={{ fontSize: '0.9rem' }}>Google Earth Rasterization of LST</div>
              LST raster shows land surface temperature across California, with brighter areas indicating higher temperatures (hotter urban heat islands).
              <br /><br />
              <span className="italic text-[#7c9ab8]">*Notice how areas near the coast are darker, corresponding to cooler temperatures.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── VelocityScroll ── */}
      <div className="w-full my-16 relative mt-24 mb-16 z-10" style={{ minHeight: '4.5rem' }}>
        <div className="pointer-events-none absolute top-0 left-0 h-full w-16 z-10" style={{ background: 'linear-gradient(to right, #0a0a0f 80%, transparent)' }} />
        <div className="pointer-events-none absolute top-0 right-0 h-full w-16 z-10" style={{ background: 'linear-gradient(to left, #0a0a0f 80%, transparent)' }} />
        <VelocityScroll defaultVelocity={5} numRows={2} className="text-[#e2e8f0] relative z-0">
          Machine Learning Model Dataframes
        </VelocityScroll>
      </div>

      {/* ── Data Classifications ── */}
      <section className="w-full flex flex-col items-center justify-center mt-8 max-w-5xl mx-auto px-4 relative z-10">
        <TextAnimate animation="slideUp" by="word" as="h2" className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 text-center">
          Data Classifications for ML Model
        </TextAnimate>
        <p className="max-w-2xl mx-auto text-base text-[#94a3b8] text-center mb-10">
          As part of feature extraction, we rasterized both building density and tree density into uniform 100&thinsp;m grid cells across California.
          These become two of the three columns in our feature matrix{' '}
          <span className="font-mono">X</span> (the third being normalized temperature). We then fed{' '}
          <span className="font-mono">X</span> into our Random Forest, which learned how those spatial patterns combine to predict heat‐vulnerability scores.
        </p>

        {/* ── Matplotlib-style heatmaps ── */}
        <div className="flex flex-col sm:flex-row items-start justify-center gap-10 overflow-x-auto w-full pb-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7 }}
            style={{ borderRadius: '10px', overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}
          >
            <HeatmapChart
              title="Tree Density per 100m Cell"
              data={TREE_DATA}
              type="tree"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: 0.12 }}
            style={{ borderRadius: '10px', overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}
          >
            <HeatmapChart
              title="Building Density per 100m Cell"
              data={BUILDING_DATA}
              type="building"
            />
          </motion.div>
        </div>

        {/* Caption row */}
        <div className="flex flex-col sm:flex-row justify-center gap-10 mt-6 w-full">
          <div className="text-sm text-[#94a3b8] text-left" style={{ maxWidth: 388 }}>
            <div className="font-semibold text-[#e2e8f0] mb-1">Tree Density Raster</div>
            Each cell = 100m × 100m patch. Scattered green clusters correspond to urban tree canopy. The darkest cell peaks at 0.006 (density units).
            <br /><br />
            <span className="italic">In ML terms: Vegetation input (proxy for NDVI), normalized tree/vegetation cover per cell.</span>
          </div>
          <div className="text-sm text-[#94a3b8] text-left" style={{ maxWidth: 388 }}>
            <div className="font-semibold text-[#e2e8f0] mb-1">Building Density Raster</div>
            A concentrated urban cluster (center-left) reaches 300 m² of roof per 10,000 m² cell. Surrounding cells show moderate suburban density.
            <br /><br />
            <span className="italic">In ML terms: Urbanization input — m² of roof area per 10,000&thinsp;m² cell.</span>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full flex flex-col items-center justify-center mt-24 mb-20 relative z-10">
        <TextAnimate animation="slideUp" by="word" as="h3" className="text-2xl sm:text-3xl font-bold mb-6 text-center">
          Enough Technical Talk. Check out the 3D City Visualization.
        </TextAnimate>
        <div className="flex gap-4 flex-wrap justify-center">
          <a href="/prd" style={{ textDecoration: 'none' }}>
            <button style={{
              border: '1.2px solid rgba(255,140,0,0.4)',
              color: '#94a3b8',
              background: 'transparent',
              borderRadius: '100px',
              padding: '10px 24px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}>
              View PRD
            </button>
          </a>
          <a href="/visualize" style={{ textDecoration: 'none' }}>
            <AnimatedSubscribeButton
              className="text-white border transition-colors duration-300 rounded-full px-8 py-3 text-base font-semibold"
              style={{ background: 'linear-gradient(90deg, #FF8C00, #FF4500)', border: '1px solid #FF8C00' }}
            >
              <span>Go to Visualization</span>
              <span>Go to Visualization</span>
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
      `}</style>
    </div>
  );
}
