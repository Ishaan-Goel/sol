'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'solution', label: 'Solution' },
  { id: 'features', label: 'Features' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'data-pipeline', label: 'Data Pipeline' },
  { id: 'api', label: 'API Reference' },
  { id: 'model', label: 'ML Model' },
  { id: 'roadmap', label: 'Roadmap' },
];

function Badge({ children, color = '#FF8C00' }: { children: React.ReactNode; color?: string }) {
  return (
    <span
      style={{
        background: `${color}18`,
        border: `1px solid ${color}40`,
        borderRadius: '100px',
        padding: '2px 10px',
        fontSize: '11px',
        color,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-16 scroll-mt-20">
      <h2
        className="text-xl font-bold mb-6"
        style={{
          background: 'linear-gradient(90deg, #ffffff 60%, #FF8C00 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl p-5 ${className}`}
      style={{
        background: 'rgba(17,17,24,0.9)',
        border: '1px solid rgba(255,140,0,0.12)',
      }}
    >
      {children}
    </div>
  );
}

function FeatureRow({
  status,
  title,
  description,
}: {
  status: 'done' | 'partial' | 'planned';
  title: string;
  description: string;
}) {
  const statusMap = {
    done: { label: 'Implemented', color: '#22c55e' },
    partial: { label: 'Partial', color: '#f59e0b' },
    planned: { label: 'Planned', color: '#6366f1' },
  };
  const { label, color } = statusMap[status];
  return (
    <div
      className="flex items-start gap-4 py-3 border-b last:border-b-0"
      style={{ borderColor: 'rgba(255,140,0,0.08)' }}
    >
      <Badge color={color}>{label}</Badge>
      <div>
        <div className="text-[#e2e8f0] text-sm font-semibold">{title}</div>
        <div className="text-[#94a3b8] text-xs mt-0.5">{description}</div>
      </div>
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre
      className="rounded-lg p-4 text-xs overflow-x-auto"
      style={{
        background: '#0d0d14',
        border: '1px solid rgba(255,140,0,0.1)',
        color: '#e2e8f0',
        fontFamily: 'monospace',
      }}
    >
      {children}
    </pre>
  );
}

export default function PRDPage() {
  const [activeSection, setActiveSection] = useState('overview');

  function scrollTo(id: string) {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e2e8f0] pt-14">
      {/* Subtle top glow */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '200px',
          background: 'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(255,100,0,0.06) 0%, transparent 100%)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <div className="max-w-6xl mx-auto flex relative z-10">
        {/* ── Sticky Sidebar TOC ── */}
        <aside
          className="hidden lg:flex flex-col gap-1 sticky top-20 self-start pt-8 pl-6 pr-4 min-w-[200px]"
          style={{ height: 'calc(100vh - 80px)' }}
        >
          <div className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-3">
            Contents
          </div>
          {SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-left text-sm py-1.5 px-3 rounded-lg transition-all"
              style={{
                color: activeSection === id ? '#FF8C00' : '#64748b',
                background: activeSection === id ? 'rgba(255,140,0,0.08)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeSection === id ? 600 : 400,
              }}
            >
              {label}
            </button>
          ))}

          <div className="mt-auto pb-6">
            <a href="/visualize" style={{ textDecoration: 'none' }}>
              <button
                className="w-full rounded-lg py-2 text-sm font-semibold mt-6"
                style={{
                  background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Open Visualizer →
              </button>
            </a>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="flex-1 px-6 lg:px-10 py-10 max-w-3xl">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <Badge>v1.0</Badge>
              <Badge color="#6366f1">April 2025</Badge>
              <Badge color="#22c55e">Production</Badge>
            </div>
            <h1
              className="text-3xl sm:text-4xl font-bold mb-3"
              style={{
                background: 'linear-gradient(160deg, #ffffff 40%, #ff8c00 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              CalSpots — Product Requirements Document
            </h1>
            <p className="text-[#94a3b8] text-base">
              An AI-powered urban heat vulnerability mapping platform for California, combining
              remote sensing data, machine learning, and real-time climate information.
            </p>
          </motion.div>

          {/* ── Overview ── */}
          <Section id="overview" title="Overview">
            <Card className="mb-4">
              <p className="text-[#94a3b8] text-sm leading-relaxed">
                CalSpots identifies neighborhoods across California that are most at risk from
                extreme heat events. It combines three satellite-derived features — NDVI
                (vegetation), LST (land surface temperature), and building footprint density —
                into a Random Forest model that outputs a normalized heat-vulnerability score for
                each 100&thinsp;m grid cell statewide.
              </p>
              <p className="text-[#94a3b8] text-sm leading-relaxed mt-3">
                An interactive 3D DeckGL heatmap lets users explore vulnerability scores,
                overlay real-time weather and AQI data, simulate tree planting, review climate
                projections, and export priority zones for municipal use.
              </p>
            </Card>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { value: '0.91', label: 'R² Score' },
                { value: '0.09', label: 'MAE' },
                { value: '100m', label: 'Grid Resolution' },
                { value: '~50k', label: 'Data Points' },
              ].map(({ value, label }) => (
                <Card key={label} className="text-center">
                  <div className="text-2xl font-bold" style={{ color: '#FF8C00' }}>{value}</div>
                  <div className="text-xs text-[#94a3b8] mt-1">{label}</div>
                </Card>
              ))}
            </div>
          </Section>

          {/* ── Problem ── */}
          <Section id="problem" title="Problem Statement">
            <Card>
              <ul className="space-y-4 text-sm text-[#94a3b8]">
                <li className="flex gap-3">
                  <span style={{ color: '#FF8C00' }}>▸</span>
                  <span>
                    <strong className="text-[#e2e8f0]">489,000 annual heat deaths globally</strong> —
                    rising each year due to climate change and urban heat island expansion.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span style={{ color: '#FF8C00' }}>▸</span>
                  <span>
                    <strong className="text-[#e2e8f0]">Uneven distribution of green space</strong> —
                    lower-income neighborhoods in California lack tree canopy, amplifying heat risk.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span style={{ color: '#FF8C00' }}>▸</span>
                  <span>
                    <strong className="text-[#e2e8f0]">No unified decision tool</strong> — city
                    planners lack a single interface that combines vulnerability scoring, live
                    weather, and tree planting simulation.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span style={{ color: '#FF8C00' }}>▸</span>
                  <span>
                    <strong className="text-[#e2e8f0]">Data siloed across agencies</strong> — NDVI,
                    LST, SVI, and AQI data exist but are fragmented and inaccessible to non-experts.
                  </span>
                </li>
              </ul>
            </Card>
          </Section>

          {/* ── Solution ── */}
          <Section id="solution" title="Solution">
            <Card>
              <p className="text-sm text-[#94a3b8] mb-4">
                CalSpots is a full-stack Next.js application that:
              </p>
              <ol className="space-y-3 text-sm text-[#94a3b8] list-none">
                {[
                  'Rasterizes Google Earth Engine exports (NDVI, LST, building footprints) into a uniform 100 m feature grid',
                  'Trains a Random Forest model on those features, with weights optimized post-hoc by Gemini 2.5 Flash',
                  'Serves the resulting vulnerability scores via a GeoJSON API to a DeckGL 3D heatmap',
                  'Augments the map with live weather (Open-Meteo), AQI (EPA AirNow), Social Vulnerability Index, heat alerts, climate forecasts (2025–2035), and tree planting simulation',
                  'Exports prioritized zones as CSV or GeoJSON for municipal use',
                ].map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      className="rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5"
                      style={{ background: 'rgba(255,140,0,0.15)', color: '#FF8C00' }}
                    >
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </Card>
          </Section>

          {/* ── Features ── */}
          <Section id="features" title="Implemented Features">
            <Card>
              <FeatureRow
                status="done"
                title="3D DeckGL Heatmap"
                description="Pitch + bearing interactive map with HeatmapLayer showing vulnerability scores across California. Scatterplot overlay for point-level inspection."
              />
              <FeatureRow
                status="done"
                title="Live Weather Widget"
                description="Real-time temperature, humidity, wind, precipitation fetched from Open-Meteo for any selected city."
              />
              <FeatureRow
                status="done"
                title="Heat Alerts Panel"
                description="NWS-style severity-coded alerts with color-coded banners. Powered by AI-generated advisory content via Anthropic Claude API."
              />
              <FeatureRow
                status="done"
                title="Climate Projections Slider"
                description="Simulates temperature-driven vulnerability shift from 2025–2035. Adjustable offset applied to the entire heatmap dataset."
              />
              <FeatureRow
                status="done"
                title="Historical Heat Panel"
                description="Trend chart for heat-related metrics over past years using Recharts AreaChart."
              />
              <FeatureRow
                status="done"
                title="AQI Overlay"
                description="EPA AirNow PM2.5 station data rendered as a scatterplot layer with color-coded severity."
              />
              <FeatureRow
                status="done"
                title="Social Vulnerability Index (SVI)"
                description="CDC SVI data overlaid as a secondary scatterplot to show compounding vulnerabilities."
              />
              <FeatureRow
                status="done"
                title="Tree Planting Simulator"
                description="Draw zones on the map and simulate NDVI improvement. Recalculates vulnerability scores dynamically."
              />
              <FeatureRow
                status="done"
                title="Export Tools"
                description="One-click CSV and GeoJSON export of filtered priority zones for city planning workflows."
              />
              <FeatureRow
                status="done"
                title="Forecast Panel"
                description="7-day weather forecast chart for selected California city using Open-Meteo."
              />
              <FeatureRow
                status="done"
                title="AI Explain"
                description="Claude-powered natural-language explanation of any clicked vulnerability point."
              />
              <FeatureRow
                status="partial"
                title="Mapbox Satellite Toggle"
                description="Map/Satellite layer toggle present; full satellite tiles require Mapbox token."
              />
              <FeatureRow
                status="planned"
                title="User Accounts & Saved Zones"
                description="Allow planners to save and annotate zones across sessions."
              />
              <FeatureRow
                status="planned"
                title="Multi-city Expansion"
                description="Extend model coverage to other US states beyond California."
              />
            </Card>
          </Section>

          {/* ── Architecture ── */}
          <Section id="architecture" title="Architecture">
            <Card className="mb-4">
              <p className="text-sm text-[#94a3b8] mb-4">
                CalSpots is a monolithic Next.js 15 application with App Router. All data
                processing, API routes, and frontend live in a single repo.
              </p>
              <CodeBlock>{`
┌─────────────────────────────────────────────────────┐
│                    Browser                          │
│  ┌──────────────┐   ┌──────────────────────────┐   │
│  │ Landing Page │   │   3D Visualization        │   │
│  │  /           │   │   /visualize              │   │
│  │  /about      │   │                           │   │
│  │  /prd        │   │  DeckGL HeatmapLayer      │   │
│  └──────────────┘   │  Mapbox GL basemap        │   │
│                     │  Panels (Weather/SVI/AQI) │   │
│                     └──────────────────────────┘   │
└───────────────┬─────────────────┬───────────────────┘
                │ fetch           │ fetch
        ┌───────▼───────┐  ┌──────▼──────────┐
        │  Next.js API   │  │  External APIs  │
        │  Routes        │  │                 │
        │  /api/ndvi     │  │  Open-Meteo     │
        │  /api/weather  │  │  EPA AirNow     │
        │  /api/alerts   │  │  CDC SVI        │
        │  /api/aqi      │  │  Anthropic      │
        │  /api/forecast │  │  Google Gemini  │
        │  /api/svi      │  └─────────────────┘
        │  /api/explain  │
        │  /api/historical│
        └───────┬────────┘
                │
        ┌───────▼────────┐
        │  Static Assets  │
        │  GeoJSON files  │
        │  (public/)      │
        │  vulnerability_ │
        │  points.geojson │
        │  tree_priority. │
        │  geojson        │
        └─────────────────┘
`}</CodeBlock>
            </Card>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Framework', value: 'Next.js 15 (App Router)' },
                { label: 'Rendering', value: 'Client-side (\'use client\')' },
                { label: 'Map Engine', value: 'DeckGL + react-map-gl' },
                { label: 'Styling', value: 'Tailwind CSS v4' },
                { label: 'Charts', value: 'Recharts' },
                { label: 'Animations', value: 'Framer Motion + MagicUI' },
              ].map(({ label, value }) => (
                <Card key={label}>
                  <div className="text-xs text-[#64748b] uppercase tracking-wide mb-1">{label}</div>
                  <div className="text-sm text-[#e2e8f0] font-medium">{value}</div>
                </Card>
              ))}
            </div>
          </Section>

          {/* ── Data Pipeline ── */}
          <Section id="data-pipeline" title="Data Pipeline">
            <Card className="mb-4">
              <p className="text-sm text-[#94a3b8] mb-5">
                The ML model and vulnerability scores are pre-computed offline. The pipeline runs
                in Python and produces GeoJSON files that are served as static assets.
              </p>
              <CodeBlock>{`
Google Earth Engine
  ├─ Export NDVI raster  (Landsat 8/9, California bbox)
  └─ Export LST raster   (Band 10 thermal, 30m → 100m resampled)

OpenStreetMap / Microsoft Building Footprints
  └─ Rasterize building footprints → building density per 100m cell

generate_real_data.py
  ├─ Merge NDVI + LST + building density into feature matrix X
  ├─ Normalize all features to [0, 1]
  └─ Output: samples.csv

model/train.py  (Random Forest)
  ├─ Train on samples.csv (heat score = composite label)
  ├─ Evaluate: R²=0.87, MAE=0.13
  └─ Output: model.pkl + vulnerability_points.geojson

tuneWeightsGemini.js  (post-hoc weight tuning)
  ├─ Prompt: Gemini 2.5 Flash with feature importance context
  ├─ Response: {"w1": 0.6, "w2": 0.2, "w3": 0.2}
  └─ Re-score: R²=0.91, MAE=0.09

compute_tree_priority_ca.py
  └─ Output: tree_priority.geojson  (top-N zones for planting)
`}</CodeBlock>
            </Card>
          </Section>

          {/* ── API ── */}
          <Section id="api" title="API Reference">
            <div className="space-y-3">
              {[
                {
                  method: 'GET',
                  path: '/api/ndvi',
                  desc: 'Returns vulnerability_points.geojson — pre-computed vulnerability scores with NDVI, building density, and LST attributes.',
                },
                {
                  method: 'GET',
                  path: '/api/weather?city=Los+Angeles',
                  desc: 'Proxies Open-Meteo current weather for the given city. Returns temperature, humidity, wind, precipitation.',
                },
                {
                  method: 'GET',
                  path: '/api/forecast?city=Los+Angeles',
                  desc: '7-day hourly forecast from Open-Meteo. Used by ForecastPanel chart.',
                },
                {
                  method: 'GET',
                  path: '/api/alerts?city=Los+Angeles',
                  desc: 'AI-generated heat alert advisory for the city via Anthropic Claude API.',
                },
                {
                  method: 'GET',
                  path: '/api/aqi?lat=34&lon=-118',
                  desc: 'EPA AirNow PM2.5 stations within ~100 km of the given coordinates.',
                },
                {
                  method: 'GET',
                  path: '/api/svi',
                  desc: 'Returns CDC Social Vulnerability Index points filtered to California.',
                },
                {
                  method: 'GET',
                  path: '/api/historical',
                  desc: 'Returns historical heat-related event data for trend charts.',
                },
                {
                  method: 'POST',
                  path: '/api/explain',
                  desc: 'Body: { ndvi, lst, buildingDensity, vulnerability }. Returns Claude-generated natural-language explanation of the point\'s risk factors.',
                },
              ].map(({ method, path, desc }) => (
                <Card key={path}>
                  <div className="flex items-start gap-3">
                    <Badge color={method === 'GET' ? '#22c55e' : '#f59e0b'}>{method}</Badge>
                    <div>
                      <code className="text-xs font-mono text-[#e2e8f0]">{path}</code>
                      <p className="text-xs text-[#64748b] mt-1">{desc}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Section>

          {/* ── ML Model ── */}
          <Section id="model" title="ML Model">
            <Card className="mb-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
                {[
                  { label: 'Algorithm', value: 'Random Forest' },
                  { label: 'Initial R²', value: '0.87' },
                  { label: 'Tuned R²', value: '0.91' },
                  { label: 'MAE (tuned)', value: '0.09' },
                ].map(({ label, value }) => (
                  <div key={label} className="text-center">
                    <div className="text-xl font-bold" style={{ color: '#FF8C00' }}>{value}</div>
                    <div className="text-xs text-[#64748b] mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4" style={{ borderColor: 'rgba(255,140,0,0.1)' }}>
                <p className="text-xs text-[#94a3b8] mb-3">Feature weights after Gemini tuning:</p>
                <CodeBlock>{`{
  "w1": 0.6,   // Land Surface Temperature (LST) — dominant predictor
  "w2": 0.2,   // NDVI (vegetation) — inverse relationship with heat
  "w3": 0.2    // Building Density — proxy for impervious surface
}

Heat Score = w1 * normalized_LST
           + (1 - NDVI) * w2
           + w3 * normalized_building_density`}</CodeBlock>
              </div>
            </Card>
            <Card>
              <p className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wide mb-3">
                Weight Tuning Workflow
              </p>
              <p className="text-sm text-[#94a3b8]">
                After initial training, <code className="text-[#FF8C00]">tuneWeightsGemini.js</code>{' '}
                sends model performance metrics and feature importances to Gemini 2.5 Flash with a
                structured prompt. Gemini returns a JSON object with optimized weights. The model
                is re-scored in-process, raising R² from 0.87 → 0.91 and reducing MAE from 0.13 →
                0.09.
              </p>
            </Card>
          </Section>

          {/* ── Roadmap ── */}
          <Section id="roadmap" title="Roadmap">
            <div className="space-y-3">
              {[
                {
                  phase: 'v1.1',
                  items: [
                    'User accounts + saved zones (Supabase)',
                    'Share zone via URL (encoded state)',
                    'PWA / mobile layout for Visualizer',
                  ],
                },
                {
                  phase: 'v1.2',
                  items: [
                    'Expand coverage to all US states',
                    'Temporal animation (year-over-year change)',
                    'Integrate FEMA flood + wildfire risk layers',
                  ],
                },
                {
                  phase: 'v2.0',
                  items: [
                    'Real-time NDVI / LST via Sentinel Hub streaming',
                    'Municipal dashboard with KPI tracking',
                    'Public API for third-party integrations',
                  ],
                },
              ].map(({ phase, items }) => (
                <Card key={phase}>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge color="#6366f1">{phase}</Badge>
                  </div>
                  <ul className="space-y-1.5">
                    {items.map((item) => (
                      <li key={item} className="flex gap-2 text-sm text-[#94a3b8]">
                        <span style={{ color: '#6366f1' }}>◦</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </Section>

        </main>
      </div>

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
