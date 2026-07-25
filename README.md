# Sol

[![Live Demo](https://img.shields.io/badge/Live%20Demo-calspots--sooty.vercel.app-black?style=for-the-badge&logo=vercel)](https://calspots-sooty.vercel.app/)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss)
![Python](https://img.shields.io/badge/Python-ML%20Pipeline-3776ab?style=flat-square&logo=python)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

**ML-powered urban heat vulnerability mapping for California.**

Sol identifies neighborhoods most at risk from extreme heat by combining satellite-derived vegetation, temperature, and building density data into an interactive 3D heatmap — augmented with live weather, AQI, climate projections, and tree planting simulation.

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                      Browser                         │
│  ┌────────────┐   ┌────────────┐   ┌──────────────┐  │
│  │  /         │   │  /about    │   │  /prd        │  │
│  │  Landing   │   │  How We    │   │  Product     │  │
│  │  Hero +    │   │  Built It  │   │  Docs        │  │
│  │  Stats     │   │  ML Diag.  │   │              │  │
│  └────────────┘   └────────────┘   └──────────────┘  │
│  ┌──────────────────────────────────────────────────┐ │
│  │  /visualize  — 3D Interactive Map                │ │
│  │  DeckGL HeatmapLayer + ScatterplotLayer          │ │
│  │  Panels: Weather / AQI / SVI / Climate / Export  │ │
│  └──────────────────────────────────────────────────┘ │
└─────────────────────┬──────────────────────────────────┘
                      │ Next.js API Routes
         ┌────────────┴──────────────────────┐
         │  /api/ndvi   /api/weather          │
         │  /api/alerts /api/forecast         │
         │  /api/aqi    /api/svi              │
         │  /api/explain /api/historical      │
         └──────────┬───────────────────────┘
                    │
       ┌────────────┴──────────────────────┐
       │  External Services                │
       │  Open-Meteo  •  EPA AirNow        │
       │  Anthropic Claude  •  Google GEE  │
       │  Gemini 2.5 Flash                 │
       └───────────────────────────────────┘
```

---

## Data Pipeline

```
Google Earth Engine
  ├─ Export NDVI raster      (Landsat 8/9 · California)
  └─ Export LST raster       (Band 10 thermal · 30m → 100m)

Building Footprints (OSM / Microsoft)
  └─ Rasterize → building density per 100m cell

generate_real_data.py
  ├─ Merge NDVI + LST + buildings → feature matrix X
  ├─ Normalize all features [0, 1]
  └─ Output: samples.csv

model/  (Random Forest)
  ├─ Train on samples.csv
  ├─ Metrics:  R² = 0.87,  MAE = 0.13
  └─ Output:   vulnerability_points.geojson

tuneWeightsGemini.js  (post-hoc Gemini weight tuning)
  ├─ Prompt Gemini 2.5 Flash with feature importances
  ├─ Response: { "w1": 0.6, "w2": 0.2, "w3": 0.2 }
  └─ Re-scored: R² = 0.91,  MAE = 0.09

compute_tree_priority_ca.py
  └─ Output: tree_priority.geojson  (top planting zones)
```

---

## ML Model

| Metric | Initial | After Gemini Tuning |
|--------|---------|---------------------|
| R² Score | 0.87 | **0.91** |
| MAE | 0.13 | **0.09** |
| Algorithm | Random Forest | Random Forest |
| Grid Resolution | 100 m | 100 m |

**Feature Weights (tuned):**

```json
{
  "w1": 0.6,   // Land Surface Temperature — dominant heat predictor
  "w2": 0.2,   // NDVI (vegetation) — inverse relationship with heat
  "w3": 0.2    // Building Density — proxy for impervious surface
}
```

**Composite Score:**

```
Heat Score = w1 × normalized_LST
           + (1 − NDVI) × w2
           + w3 × normalized_building_density
```

---

## Remote Sensing Visualizations

### NDVI — Vegetation Health

The NDVI raster (exported from Google Earth Engine using Landsat 8/9) shows vegetation health and density across California. Brighter pixels indicate higher vegetation density.

`public/NDVICalifornia.png`

### LST — Land Surface Temperature

The LST raster shows land surface temperature across California. Brighter areas correspond to hotter urban heat islands; darker coastal areas reflect cooler ocean-moderated temperatures.

`public/LSTCalifornia.png`

> *Notice how areas near the coast are darker — corresponding to cooler temperatures due to marine influence.*

---

## Features

| Feature | Status |
|---------|--------|
| 3D DeckGL Heatmap | ✅ Implemented |
| Live Weather (Open-Meteo) | ✅ Implemented |
| Heat Alerts (Claude AI) | ✅ Implemented |
| Climate Projections Slider (2025–2035) | ✅ Implemented |
| AQI Overlay (EPA AirNow) | ✅ Implemented |
| Social Vulnerability Index (CDC SVI) | ✅ Implemented |
| Tree Planting Simulator | ✅ Implemented |
| Export CSV / GeoJSON | ✅ Implemented |
| 7-Day Forecast Panel | ✅ Implemented |
| AI Explain (Anthropic) | ✅ Implemented |
| Historical Heat Trend Chart | ✅ Implemented |
| Satellite Imagery Toggle | ⚠️ Partial (requires Mapbox token) |
| User Accounts | 🔮 Planned |
| Multi-state Expansion | 🔮 Planned |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Map Engine | DeckGL 9 + react-map-gl + Mapbox GL |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion + MagicUI |
| Charts | Recharts |
| ML (Python) | scikit-learn Random Forest |
| AI / LLM | Anthropic Claude API + Google Gemini 2.5 Flash |
| Data Source | Google Earth Engine, Open-Meteo, EPA AirNow, CDC SVI |

---

## API Routes

| Endpoint | Description |
|----------|-------------|
| `GET /api/ndvi` | Pre-computed vulnerability GeoJSON |
| `GET /api/weather?city=` | Current weather from Open-Meteo |
| `GET /api/forecast?city=` | 7-day hourly forecast |
| `GET /api/alerts?city=` | AI-generated heat advisory via Claude |
| `GET /api/aqi?lat=&lon=` | PM2.5 stations from EPA AirNow |
| `GET /api/svi` | CDC Social Vulnerability Index points |
| `GET /api/historical` | Historical heat event trend data |
| `POST /api/explain` | Natural-language risk explanation for a point |

---

## Getting Started

```bash
# Install dependencies
npm install

# Add environment variables
cp .env.example .env.local
# Fill in: NEXT_PUBLIC_MAPBOX_TOKEN, ANTHROPIC_API_KEY, GOOGLE_API_KEY

# Run development server
npm run dev
# → http://localhost:3000
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Yes | Mapbox GL JS access token |
| `ANTHROPIC_API_KEY` | Yes | Claude API key for heat alerts + AI explain |
| `GOOGLE_API_KEY` | Yes | Gemini API key for weight tuning |

---

## Project Structure

```
Sol/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── about/page.tsx        # How we built it + NDVI/LST imagery
│   │   ├── prd/page.tsx          # Product Requirements Document
│   │   ├── visualize/page.tsx    # 3D interactive map
│   │   └── api/                  # Next.js API routes
│   ├── components/
│   │   ├── AnimatedBeamDemo.tsx  # ML pipeline diagram
│   │   ├── Navbar.tsx            # Top navigation
│   │   ├── WeatherWidget.tsx
│   │   ├── HeatAlertsPanel.tsx
│   │   ├── ClimateSlider.tsx
│   │   ├── TreeSimulatorPanel.tsx
│   │   ├── ForecastPanel.tsx
│   │   └── ExportTools.tsx
│   └── lib/utils.ts
├── public/
│   ├── NDVICalifornia.png        # NDVI raster from GEE
│   ├── LSTCalifornia.png         # LST raster from GEE
│   ├── TreeDensity.png           # Tree density classification
│   ├── BuildingDensity.png       # Building density classification
│   ├── vulnerability_points.geojson
│   └── tree_priority.geojson
├── model/                        # Python ML scripts
├── generate_real_data.py
├── compute_tree_priority_ca.py
└── tuneWeightsGemini.js
```

---

## Roadmap

**v1.1** — User accounts, shareable zone URLs, PWA mobile layout

**v1.2** — US-wide expansion, temporal animation, FEMA flood/wildfire layers

**v2.0** — Real-time Sentinel Hub streaming, municipal KPI dashboard, public API

---

## License

MIT
