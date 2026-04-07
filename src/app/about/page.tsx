'use client';

import { TextAnimate } from '@/components/magicui/text-animate';
import { AnimatedBeamDemo } from '@/components/AnimatedBeamDemo';
import { VelocityScroll } from '@/components/magicui/scroll-based-velocity';
import { AnimatedSubscribeButton } from '@/components/magicui/animated-subscribe-button';
import { motion } from 'framer-motion';

export default function AboutPage() {
  return (
    <div
      className="flex flex-col items-center min-h-screen px-4 sm:px-8 md:px-16 lg:px-32 xl:px-0 max-w-5xl mx-auto relative bg-[#0a0a0f] text-[#e2e8f0] pt-20"
    >
      {/* Subtle gradient background */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(255, 100, 0, 0.08) 0%, transparent 70%)',
        }}
      />

      {/* ── Page Hero ── */}
      <section className="w-full flex flex-col items-center text-center pt-16 pb-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span
            style={{
              background: 'rgba(255, 140, 0, 0.1)',
              border: '1px solid rgba(255, 140, 0, 0.3)',
              borderRadius: '100px',
              padding: '4px 16px',
              fontSize: '12px',
              color: '#FF8C00',
              fontWeight: 600,
            }}
          >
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

      {/* ── ML Pipeline Diagram ── */}
      <section className="w-full relative z-10 mt-8 mb-4">
        <div className="hidden md:block -ml-20 w-full">
          <AnimatedBeamDemo />
        </div>
        {/* Mobile fallback */}
        <div className="md:hidden w-full flex flex-col gap-3 px-2 py-6">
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
      </section>

      {/* ── Remote Sensing Data ── */}
      <section className="w-full relative z-10 mt-16">
        <TextAnimate
          animation="slideUp"
          by="word"
          as="h2"
          className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-center"
        >
          Remote Sensing Data
        </TextAnimate>
        <p className="text-[#94a3b8] text-center text-base mb-12 max-w-xl mx-auto">
          Both NDVI and LST rasters were exported directly from Google Earth Engine using Landsat
          8/9 imagery for California.
        </p>

        <div className="flex flex-col sm:flex-row items-start justify-center gap-12">
          {/* NDVI */}
          <div className="flex flex-col items-center w-full sm:w-auto">
            <div style={{ perspective: '1200px' }}>
              <img
                src="/NDVICalifornia.png"
                alt="NDVI raster — California"
                className="w-80 rounded-xl shadow-2xl"
                style={{ transform: 'rotateY(-6deg) rotateX(4deg)' }}
              />
            </div>
            <div className="mt-5 text-sm text-[#94a3b8] text-left w-80">
              <div
                className="font-semibold text-[#e2e8f0] mb-1"
                style={{ fontSize: '0.9rem' }}
              >
                Google Earth Rasterization of NDVI
              </div>
              NDVI raster shows vegetation health and density across California, with brighter
              areas indicating more vegetation.
            </div>
          </div>

          {/* LST */}
          <div className="flex flex-col items-center w-full sm:w-auto">
            <div style={{ perspective: '1200px' }}>
              <img
                src="/LSTCalifornia.png"
                alt="LST raster — California"
                className="w-80 rounded-xl shadow-2xl"
                style={{ transform: 'rotateY(6deg) rotateX(4deg)' }}
              />
            </div>
            <div className="mt-5 text-sm text-[#94a3b8] text-left w-80">
              <div
                className="font-semibold text-[#e2e8f0] mb-1"
                style={{ fontSize: '0.9rem' }}
              >
                Google Earth Rasterization of LST
              </div>
              LST raster shows land surface temperature across California, with brighter areas
              indicating higher temperatures (hotter urban heat islands).
              <br />
              <br />
              <span className="italic text-[#7c9ab8]">
                *Notice how areas near the coast are darker, corresponding to cooler temperatures.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── VelocityScroll ── */}
      <div className="w-full my-16 relative mt-24 mb-16 z-10" style={{ minHeight: '4.5rem' }}>
        <div
          className="pointer-events-none absolute top-0 left-0 h-full w-16 z-10"
          style={{ background: 'linear-gradient(to right, #0a0a0f 80%, transparent)' }}
        />
        <div
          className="pointer-events-none absolute top-0 right-0 h-full w-16 z-10"
          style={{ background: 'linear-gradient(to left, #0a0a0f 80%, transparent)' }}
        />
        <VelocityScroll defaultVelocity={5} numRows={2} className="text-[#e2e8f0] relative z-0">
          Machine Learning Model Dataframes
        </VelocityScroll>
      </div>

      {/* ── Data Classifications ── */}
      <section className="w-full flex flex-col items-center justify-center mt-8 max-w-5xl mx-auto px-4 relative z-10">
        <TextAnimate
          animation="slideUp"
          by="word"
          as="h2"
          className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 text-center"
        >
          Data Classifications for ML Model
        </TextAnimate>
        <p className="max-w-2xl mx-auto text-base text-[#94a3b8] text-center mb-10">
          As part of feature extraction, we rasterized both building density and tree density into
          uniform 100&thinsp;m grid cells across California. These become two of the three columns
          in our feature matrix <span className="font-mono">X</span> (the third being normalized
          temperature). We then fed <span className="font-mono">X</span> into our Random Forest,
          which learned how those spatial patterns combine to predict heat‐vulnerability scores.
        </p>

        <div className="flex flex-col sm:flex-row items-start justify-center gap-10">
          <div className="flex flex-col items-center">
            <div style={{ perspective: '1200px' }}>
              <img
                src="/TreeDensity.png"
                alt="Tree Density raster"
                className="w-96 rounded-lg shadow-2xl"
                style={{ transform: 'rotateY(-8deg) rotateX(6deg)' }}
              />
            </div>
            <div className="mt-6 text-sm text-[#94a3b8] text-left w-96">
              <div className="font-semibold text-[#e2e8f0]">Tree Density Raster</div>
              Tree density raster shows the distribution of tree cover across California. Each
              pixel in the grid represents the density of trees in that area—brighter areas
              indicate higher tree density, while darker areas indicate fewer trees.
              <br />
              <br />
              <span className="italic">
                In ML terms: Vegetation input (proxy for NDVI), representing normalized
                tree/vegetation cover for each 100&thinsp;m cell.
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div style={{ perspective: '1200px' }}>
              <img
                src="/BuildingDensity.png"
                alt="Building Density raster"
                className="w-96 rounded-lg shadow-2xl"
                style={{ transform: 'rotateY(8deg) rotateX(6deg)' }}
              />
            </div>
            <div className="mt-6 text-sm text-[#94a3b8] text-left w-96">
              <div className="font-semibold text-[#e2e8f0]">Building Density Raster</div>
              Building density raster shows the concentration of buildings across California. Each
              pixel represents the density of buildings in that area—brighter areas indicate more
              buildings, while darker areas indicate fewer buildings.
              <br />
              <br />
              <span className="italic">
                In ML terms: Urbanization input, showing how built-up each grid cell is (m² of
                roof per 10,000&thinsp;m²).
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full flex flex-col items-center justify-center mt-24 mb-20 relative z-10">
        <TextAnimate
          animation="slideUp"
          by="word"
          as="h3"
          className="text-2xl sm:text-3xl font-bold mb-6 text-center"
        >
          Enough Technical Talk. Check out the 3D City Visualization.
        </TextAnimate>
        <div className="flex gap-4 flex-wrap justify-center">
          <a href="/prd" style={{ textDecoration: 'none' }}>
            <button
              style={{
                border: '1.2px solid rgba(255,140,0,0.4)',
                color: '#94a3b8',
                background: 'transparent',
                borderRadius: '100px',
                padding: '10px 24px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              View PRD
            </button>
          </a>
          <a href="/visualize" style={{ textDecoration: 'none' }}>
            <AnimatedSubscribeButton
              className="text-white border transition-colors duration-300 rounded-full px-8 py-3 text-base font-semibold"
              style={{
                background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
                border: '1px solid #FF8C00',
              }}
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
