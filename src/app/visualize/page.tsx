'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import DeckGL from '@deck.gl/react';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { ScatterplotLayer } from '@deck.gl/layers';
import StaticMap, { NavigationControl } from 'react-map-gl';
import Link from 'next/link';
import { CaliforniaLogo } from '@/components/CaliforniaLogo';
import { WeatherWidget } from '@/components/WeatherWidget';
import { HeatAlertsPanel } from '@/components/HeatAlertsPanel';
import { ClimateSlider } from '@/components/ClimateSlider';
import { ExportTools } from '@/components/ExportTools';
import { HistoricalHeatPanel } from '@/components/HistoricalHeatPanel';
import { AlertTriangle, TrendingUp, X } from 'lucide-react';
import { ForecastPanel } from '@/components/ForecastPanel';
import { TreeSimulatorPanel, type TreeZone, type PlantedTree } from '@/components/TreeSimulatorPanel';

const INITIAL_VIEW_STATE = {
  latitude: 34.0522,
  longitude: -118.2437,
  zoom: 10,
  pitch: 50,
  bearing: 0,
};

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

type PointData = {
  position: [number, number];
  weight: number;
  ndvi?: number;
  bldDensity?: number;
  vulnerability?: number;
};

type TooltipInfo = {
  x: number;
  y: number;
  ndvi: number;
  bldDensity: number;
  vulnerability: number;
  point: PointData;
} | null;

type SVIPoint = { position: [number, number]; svi: number; population: number; location: string };
type AQIPoint = { position: [number, number]; pm25: number; stationName: string; city: string };
type SidebarTab = 'climate' | 'export' | 'layers' | 'history';

type AlertBanner = {
  event: string;
  areaDesc: string;
  severity: string;
} | null;

function formatTime(date: Date) {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const mins = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${mins} ${ampm}`;
}

function aqiCategory(pm25: number): string {
  if (pm25 <= 12) return 'Good';
  if (pm25 <= 35.4) return 'Moderate';
  if (pm25 <= 55.4) return 'Unhealthy for Sensitive Groups';
  if (pm25 <= 150.4) return 'Unhealthy';
  return 'Very Unhealthy';
}

function aqiColor(pm25: number): [number, number, number, number] {
  if (pm25 <= 12) return [0, 228, 0, 200];
  if (pm25 <= 35.4) return [255, 255, 0, 210];
  if (pm25 <= 55.4) return [255, 126, 0, 220];
  if (pm25 <= 150.4) return [255, 0, 0, 230];
  return [143, 63, 151, 240];
}

const toggleOnStyle = (color: string) => ({
  background: `rgba(${color},0.2)`,
  border: `1px solid rgba(${color},0.8)`,
  color: `rgb(${color})`,
  padding: '4px 10px', borderRadius: 7, cursor: 'pointer', fontSize: 11, fontWeight: 700,
} as React.CSSProperties);

const toggleOffStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: '#64748b',
  padding: '4px 10px', borderRadius: 7, cursor: 'pointer', fontSize: 11, fontWeight: 700,
};

export default function Visualize() {
  const [data, setData] = useState<PointData[]>([]);
  const [mode, setMode] = useState<'gradient' | 'circle'>('circle');
  const [tooltip, setTooltip] = useState<TooltipInfo>(null);
  const [quantiles, setQuantiles] = useState<{ q1: number; q2: number }>({ q1: 0.33, q2: 0.66 });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchViewState, setSearchViewState] = useState(INITIAL_VIEW_STATE);
  const weatherCenterRef = useRef({ lat: INITIAL_VIEW_STATE.latitude, lon: INITIAL_VIEW_STATE.longitude });
  const [weatherCenter, setWeatherCenter] = useState({ lat: INITIAL_VIEW_STATE.latitude, lon: INITIAL_VIEW_STATE.longitude });
  const weatherDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const [mapContainerRef, setMapContainerRef] = useState<HTMLDivElement | null>(null);
  const [lastUpdated] = useState(() => new Date());
  const [climateMultiplier, setClimateMultiplier] = useState(1.0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('climate');
  const [weatherOpen, setWeatherOpen] = useState(true);
  const [alertBanner, setAlertBanner] = useState<AlertBanner>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [showSVI, setShowSVI] = useState(false);
  const [sviData, setSviData] = useState<SVIPoint[]>([]);
  const [sviLoading, setSviLoading] = useState(false);
  const [showAQI, setShowAQI] = useState(false);
  const [aqiData, setAqiData] = useState<AQIPoint[]>([]);
  const [aqiLoading, setAqiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aqiTooltip, setAqiTooltip] = useState<{ x: number; y: number; pm25: number; name: string; city: string } | null>(null);
  const [sviTooltip, setSviTooltip] = useState<{ x: number; y: number; svi: number; pop: number; loc: string } | null>(null);
  const [treePriorityData, setTreePriorityData] = useState<TreeZone[]>([]);
  const [showTreeLayer, setShowTreeLayer] = useState(false);
  const [plantedTrees, setPlantedTrees] = useState<PlantedTree[]>([]);
  const [treeTooltip, setTreeTooltip] = useState<{ x: number; y: number; priority: number; vuln: number } | null>(null);
  const [realNdvi, setRealNdvi] = useState<{ value: number; source: string } | null>(null);

  const searchOptions: { name: string; coords: [number, number] }[] = [
    { name: 'Palm Springs', coords: [33.8303, -116.5453] },
    { name: 'Coachella Valley', coords: [33.7206, -116.2156] },
    { name: 'Bakersfield', coords: [35.3733, -119.0187] },
    { name: 'Fresno', coords: [36.7378, -119.7871] },
    { name: 'Stockton', coords: [37.9577, -121.2908] },
    { name: 'Sacramento', coords: [38.5816, -121.4944] },
    { name: 'San Bernardino', coords: [34.1083, -117.2898] },
    { name: 'Riverside', coords: [33.9806, -117.3755] },
    { name: 'Downtown Los Angeles', coords: [34.0522, -118.2437] },
    { name: 'South Central LA', coords: [33.9731, -118.2479] },
    { name: 'Van Nuys', coords: [34.1898, -118.4495] },
    { name: 'San Jose', coords: [37.3382, -121.8863] },
    { name: 'Oakland', coords: [37.8044, -122.2712] },
    { name: 'Santa Monica', coords: [34.0195, -118.4912] },
    { name: 'San Francisco', coords: [37.7749, -122.4194] },
  ];

  const filteredOptions = searchOptions.filter(o =>
    o.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = (location: { name: string; coords: [number, number] }) => {
    setSearchViewState({ ...INITIAL_VIEW_STATE, latitude: location.coords[0], longitude: location.coords[1], zoom: 16 });
    setSearchQuery('');
  };

  useEffect(() => {
    fetch('/vulnerability_points.geojson')
      .then(res => res.json())
      .then(geojson => {
        const pts: PointData[] = geojson.features.map((f: any) => ({
          position: f.geometry.coordinates,
          weight: f.properties.vulnerability,
          ndvi: f.properties.ndvi,
          bldDensity: f.properties.bldDensity,
          vulnerability: f.properties.vulnerability,
        }));
        setData(pts);
        if (pts.length > 0) {
          const sorted = [...pts].sort((a, b) => a.weight - b.weight);
          setQuantiles({
            q1: sorted[Math.floor(0.33 * sorted.length)]?.weight ?? 0.33,
            q2: sorted[Math.floor(0.66 * sorted.length)]?.weight ?? 0.66,
          });
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch('/api/alerts')
      .then(res => res.json())
      .then(json => {
        const alerts = json.alerts ?? [];
        if (alerts.length > 0) {
          setAlertBanner({ event: alerts[0].event, areaDesc: alerts[0].areaDesc, severity: alerts[0].severity });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  useEffect(() => {
    if (!showSVI || sviData.length > 0) return;
    setSviLoading(true);
    fetch('/api/svi')
      .then(r => r.json())
      .then(d => setSviData(d.points ?? []))
      .catch(console.error)
      .finally(() => setSviLoading(false));
  }, [showSVI]);

  useEffect(() => {
    if (!showAQI || aqiData.length > 0) return;
    setAqiLoading(true);
    fetch('/api/aqi')
      .then(r => r.json())
      .then(d => setAqiData(d.stations ?? []))
      .catch(console.error)
      .finally(() => setAqiLoading(false));
  }, [showAQI]);

  useEffect(() => {
    fetch('/tree_priority.geojson')
      .then(r => r.json())
      .then(gj => {
        const zones: TreeZone[] = gj.features.map((f: any) => ({
          position: f.geometry.coordinates as [number, number],
          plantPriority: f.properties.plantPriority ?? 0,
          vulnerability: f.properties.vulnerability ?? 0,
          ndvi: f.properties.ndvi ?? 0,
          bldDensity: f.properties.bldDensity ?? 0,
        }));
        setTreePriorityData(zones);
      })
      .catch(console.error);
  }, []);

  const toggleFullscreen = () => {
    if (mapContainerRef) {
      if (!document.fullscreenElement) { mapContainerRef.requestFullscreen(); setIsFullscreen(true); }
      else { document.exitFullscreen(); setIsFullscreen(false); }
    }
  };

  const explainPoint = useCallback(async (point: PointData) => {
    setAiLoading(true);
    setAiExplanation(null);
    // Fetch real NDVI in parallel
    fetch(`/api/ndvi?lat=${point.position[1]}&lon=${point.position[0]}`)
      .then(r => r.json())
      .then(d => { if (d.ndvi !== null) setRealNdvi({ value: d.ndvi, source: d.source }); })
      .catch(() => {});
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: point.position[1],
          lon: point.position[0],
          vulnerability: (point.vulnerability ?? point.weight) * climateMultiplier,
          ndvi: point.ndvi ?? 0,
          bldDensity: point.bldDensity ?? 0,
        }),
      });
      const data = await res.json();
      setAiExplanation(data.explanation ?? data.error ?? 'No explanation available');
    } catch {
      setAiExplanation('Failed to load explanation');
    } finally {
      setAiLoading(false);
    }
  }, [climateMultiplier]);

  const handlePlantTree = useCallback((zone: TreeZone) => {
    setPlantedTrees(prev => [...prev, {
      position: zone.position,
      ndviIncrease: 0.15,
      vulnReduction: 0.03,
    }]);
  }, []);

  const adjustedQ1 = quantiles.q1 / climateMultiplier;
  const adjustedQ2 = quantiles.q2 / climateMultiplier;

  const heatmapLayer = new HeatmapLayer<PointData>({
    id: 'hot-spots-heatmap',
    data,
    getPosition: d => d.position,
    getWeight: d => d.weight * climateMultiplier,
    radiusPixels: 600,
    intensity: 1,
    threshold: 0.1,
    colorRange: [
      [0, 255, 255, 0],
      [0, 255, 255, 50],
      [0, 200, 255, 100],
      [100, 255, 0, 150],
      [255, 255, 0, 200],
      [255, 140, 0, 220],
      [255, 60, 0, 240],
      [200, 0, 0, 255],
    ],
  });

  const scatterLayer = new ScatterplotLayer<PointData>({
    id: 'hot-spots-scatter',
    data,
    getPosition: d => d.position,
    getRadius: d => Math.max(40, d.weight * climateMultiplier * 120),
    getFillColor: d => {
      const v = d.weight * climateMultiplier;
      if (v < adjustedQ1) return [255, 220, 50, 200];
      if (v < adjustedQ2) return [255, 140, 0, 210];
      return [255, 60, 0, 230];
    },
    radiusUnits: 'meters',
    radiusScale: 1,
    radiusMinPixels: 3,
    radiusMaxPixels: 30,
    pickable: true,
    filled: true,
    onHover: info => {
      if (info?.object) {
        setTooltip({
          x: info.x, y: info.y,
          ndvi: info.object.ndvi ?? 0,
          bldDensity: info.object.bldDensity ?? 0,
          vulnerability: (info.object.vulnerability ?? info.object.weight ?? 0) * climateMultiplier,
          point: info.object,
        });
      } else {
        setTooltip(null);
        setAiExplanation(null);
        setAiLoading(false);
        setRealNdvi(null);
      }
    },
    onClick: info => {
      if (info?.object) explainPoint(info.object);
    },
  });

  const sviLayer = new ScatterplotLayer<SVIPoint>({
    id: 'svi-layer',
    data: sviData,
    visible: showSVI,
    getPosition: d => d.position,
    getRadius: d => Math.max(300, d.population / 20),
    getFillColor: d => [
      Math.floor(100 + 155 * d.svi),
      0,
      Math.floor(200 - 100 * d.svi),
      Math.floor(40 + 160 * d.svi),
    ],
    radiusUnits: 'meters',
    radiusMinPixels: 5,
    radiusMaxPixels: 18,
    pickable: true,
    onHover: info => {
      if (info?.object) {
        setSviTooltip({ x: info.x, y: info.y, svi: info.object.svi, pop: info.object.population, loc: info.object.location });
      } else {
        setSviTooltip(null);
      }
    },
  });

  const aqiLayer = new ScatterplotLayer<AQIPoint>({
    id: 'aqi-layer',
    data: aqiData,
    visible: showAQI,
    getPosition: d => d.position,
    getRadius: () => 2000,
    getFillColor: d => aqiColor(d.pm25),
    radiusUnits: 'meters',
    radiusMinPixels: 8,
    radiusMaxPixels: 28,
    pickable: true,
    onHover: info => {
      if (info?.object) {
        setAqiTooltip({ x: info.x, y: info.y, pm25: info.object.pm25, name: info.object.stationName, city: info.object.city });
      } else {
        setAqiTooltip(null);
      }
    },
  });

  const treePriorityLayer = new ScatterplotLayer<TreeZone>({
    id: 'tree-priority-layer',
    data: treePriorityData,
    visible: showTreeLayer,
    getPosition: d => d.position,
    getRadius: 180,
    getFillColor: d => [34, 197, 94, Math.floor(60 + 140 * d.plantPriority)],
    getLineColor: [34, 197, 94, 200],
    stroked: true,
    lineWidthMinPixels: 1,
    radiusUnits: 'meters',
    radiusMinPixels: 4,
    radiusMaxPixels: 16,
    pickable: true,
    onClick: info => { if (info?.object) handlePlantTree(info.object); },
    onHover: info => {
      if (info?.object) setTreeTooltip({ x: info.x, y: info.y, priority: info.object.plantPriority, vuln: info.object.vulnerability });
      else setTreeTooltip(null);
    },
  });

  const plantedTreeLayer = new ScatterplotLayer<PlantedTree>({
    id: 'planted-trees-layer',
    data: plantedTrees,
    visible: showTreeLayer,
    getPosition: d => d.position,
    getRadius: 120,
    getFillColor: [0, 255, 100, 220],
    getLineColor: [255, 255, 255, 180],
    stroked: true,
    lineWidthMinPixels: 2,
    radiusUnits: 'meters',
    radiusMinPixels: 6,
    radiusMaxPixels: 20,
    pickable: false,
  });

  const alertColor =
    alertBanner?.severity === 'Extreme' ? '#ef4444' :
    alertBanner?.severity === 'Severe'  ? '#f97316' : '#eab308';

  const alertBg =
    alertBanner?.severity === 'Extreme' ? 'rgba(185,28,28,0.22)' :
    alertBanner?.severity === 'Severe'  ? 'rgba(234,88,12,0.22)' : 'rgba(202,138,4,0.22)';

  const topBarH   = 56;
  const alertH    = alertBanner ? 40 : 0;
  const topOffset = topBarH + alertH;
  const bottomH   = 44;

  return (
    <div
      ref={setMapContainerRef}
      style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: '#08080e' }}
    >

      {/* ── Floating Top Bar ── */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, height: topBarH,
        background: 'rgba(8,8,14,0.9)', backdropFilter: 'blur(18px)',
        borderBottom: '1px solid rgba(255,140,0,0.1)',
        display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px',
      }}>
        <Link href="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
          <button style={{
            background: 'none', border: '1px solid rgba(255,140,0,0.3)', color: '#e2e8f0',
            borderRadius: 8, padding: '5px 11px', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 4,
          }}>
            ← Back
          </button>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <CaliforniaLogo size={20} />
          <span style={{
            fontWeight: 800, fontSize: 16,
            background: 'linear-gradient(90deg, #FFD700 0%, #FF8C00 55%, #FF4500 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            CalSpots
          </span>
        </div>

        <div style={{ width: 1, height: 22, background: 'rgba(255,255,255,0.08)', flexShrink: 0 }} />

        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search California cities…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '6px 12px 6px 28px', borderRadius: 9,
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,140,0,0.18)',
              color: '#e2e8f0', fontSize: 12, outline: 'none', boxSizing: 'border-box',
            }}
          />
          {searchQuery && filteredOptions.length > 0 && (
            <div style={{
              position: 'absolute', top: '110%', left: 0, right: 0, zIndex: 2000,
              background: '#12121c', border: '1px solid #2a2a3a', borderRadius: 10,
              overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
            }}>
              {filteredOptions.slice(0, 8).map(opt => (
                <button
                  key={opt.name}
                  onClick={() => handleSearch(opt)}
                  style={{
                    width: '100%', padding: '9px 14px', background: 'none', border: 'none',
                    color: '#e2e8f0', fontSize: 12, textAlign: 'left', cursor: 'pointer',
                    borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'block',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,140,0,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  📍 {opt.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ flex: 1 }} />

        <div style={{
          display: 'flex', gap: 3, background: 'rgba(255,255,255,0.04)',
          borderRadius: 9, padding: 3, flexShrink: 0,
        }}>
          {(['circle', 'gradient'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '4px 12px', borderRadius: 7, border: 'none', cursor: 'pointer',
                fontSize: 11, fontWeight: 700,
                background: mode === m ? '#FF8C00' : 'transparent',
                color: mode === m ? '#08080e' : '#64748b',
                transition: 'all 0.18s',
                whiteSpace: 'nowrap',
              }}
            >
              {m === 'circle' ? '● Points' : '◉ Heatmap'}
            </button>
          ))}
        </div>

        <button
          onClick={() => setSidebarOpen(p => !p)}
          style={{
            background: sidebarOpen ? 'rgba(255,140,0,0.15)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${sidebarOpen ? 'rgba(255,140,0,0.5)' : 'rgba(255,255,255,0.1)'}`,
            color: sidebarOpen ? '#FF8C00' : '#94a3b8',
            borderRadius: 8, padding: '5px 11px', cursor: 'pointer',
            fontSize: 12, fontWeight: 700, transition: 'all 0.2s', flexShrink: 0,
          }}
        >
          {sidebarOpen ? '✕ Close' : '⚙ Tools'}
        </button>

        <button
          onClick={toggleFullscreen}
          style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b', borderRadius: 8, padding: '5px 8px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', flexShrink: 0,
          }}
        >
          {isFullscreen ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          )}
        </button>
      </div>

      {/* ── Alert Ribbon ── */}
      {alertBanner && (
        <div style={{
          position: 'fixed', top: topBarH, left: 0, right: 0, zIndex: 999, height: alertH,
          background: alertBg, backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${alertColor}44`,
          display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px',
        }}>
          <AlertTriangle size={13} color={alertColor} />
          <span style={{ fontWeight: 700, color: alertColor, fontSize: 12 }}>{alertBanner.event}</span>
          <span style={{ color: '#94a3b8', fontSize: 11, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {alertBanner.areaDesc}
          </span>
          <button
            onClick={() => setAlertBanner(null)}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4, display: 'flex', flexShrink: 0 }}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* ── Full-Screen Map ── */}
      <DeckGL
        initialViewState={searchViewState}
        onViewStateChange={({ viewState: vs }: any) => {
          weatherCenterRef.current = { lat: vs.latitude, lon: vs.longitude };
          if (weatherDebounceRef.current) clearTimeout(weatherDebounceRef.current);
          weatherDebounceRef.current = setTimeout(() => setWeatherCenter({ ...weatherCenterRef.current }), 800);
        }}
        controller
        layers={[
          mode === 'gradient' ? heatmapLayer : scatterLayer,
          ...(showSVI ? [sviLayer] : []),
          ...(showAQI ? [aqiLayer] : []),
          ...(showTreeLayer ? [treePriorityLayer, plantedTreeLayer] : []),
        ]}
        style={{ position: 'absolute', inset: '0' }}
      >
        <StaticMap
          mapboxAccessToken={MAPBOX_TOKEN}
          mapStyle="mapbox://styles/mapbox/dark-v11"
          onLoad={(event: any) => {
            const map = event.target;
            map.once('style.load', () => {
              const layers = map.getStyle().layers || [];
              const labelLayerId = layers.find(
                (layer: any) => layer.type === 'symbol' && layer.layout?.['text-field']
              )?.id;
              if (map.getLayer('3d-buildings')) map.removeLayer('3d-buildings');
              map.addLayer(
                {
                  id: '3d-buildings',
                  source: 'composite',
                  'source-layer': 'building',
                  filter: ['==', 'extrude', 'true'],
                  type: 'fill-extrusion',
                  minzoom: 14,
                  paint: {
                    'fill-extrusion-color': '#1a1a2e',
                    'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.05, ['get', 'height']],
                    'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.05, ['get', 'min_height']],
                    'fill-extrusion-opacity': 0.85,
                  },
                },
                labelLayerId
              );
            });
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <NavigationControl
            position="bottom-left"
            style={{ marginBottom: bottomH + 14, marginLeft: 14 }}
          />
        </StaticMap>

        {/* Main hover tooltip */}
        {mode === 'circle' && tooltip && (
          <div style={{
            position: 'absolute', pointerEvents: 'auto',
            left: tooltip.x + 14, top: tooltip.y - 10,
            background: 'rgba(8,8,14,0.97)', color: '#fff',
            padding: '11px 15px', borderRadius: 12, fontSize: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)', zIndex: 30,
            minWidth: 210, lineHeight: 1.6,
            border: '1px solid rgba(255,140,0,0.22)', backdropFilter: 'blur(14px)',
          }}>
            <div style={{ marginBottom: 7, fontWeight: 700, color: '#FF8C00', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              📍 Vulnerability Point
            </div>
            {[
              { label: 'Score', value: tooltip.vulnerability.toFixed(3) },
              { label: 'NDVI', value: realNdvi ? `${realNdvi.value.toFixed(3)} ✓` : tooltip.ndvi.toFixed(3) },
              { label: 'Bldg Density', value: tooltip.bldDensity.toFixed(3) },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 2 }}>
                <span style={{ color: '#9ca3af' }}>{label}</span>
                <span style={{ fontWeight: 700 }}>{value}</span>
              </div>
            ))}
            {realNdvi && (
              <div style={{ fontSize: 9, color: '#22c55e', marginTop: 3 }}>
                NDVI: {realNdvi.source}
              </div>
            )}
            {climateMultiplier > 1 && (
              <div style={{ marginTop: 6, fontSize: 10, color: '#f97316', borderTop: '1px solid rgba(255,140,0,0.15)', paddingTop: 5 }}>
                ×{climateMultiplier.toFixed(2)} climate projection applied
              </div>
            )}
            <div style={{ marginTop: 8, borderTop: '1px solid rgba(255,140,0,0.15)', paddingTop: 7 }}>
              {aiLoading ? (
                <div style={{ fontSize: 10, color: '#f97316' }}>✦ Analyzing location...</div>
              ) : aiExplanation ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#f97316' }}>✦ AI Analysis</div>
                    <button
                      onClick={() => setAiExplanation(null)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 0, fontSize: 11, lineHeight: 1 }}
                    >×</button>
                  </div>
                  <div style={{ fontSize: 11, color: '#d1d5db', lineHeight: 1.5 }}>{aiExplanation}</div>
                </div>
              ) : (
                <button
                  onClick={() => explainPoint(tooltip.point)}
                  style={{ fontSize: 10, color: '#FF8C00', background: 'none', border: '1px solid rgba(255,140,0,0.3)', borderRadius: 6, padding: '3px 8px', cursor: 'pointer', width: '100%' }}
                >
                  ✦ Explain this area
                </button>
              )}
            </div>
          </div>
        )}

        {/* AQI tooltip */}
        {aqiTooltip && (
          <div style={{
            position: 'absolute', pointerEvents: 'none',
            left: aqiTooltip.x + 14, top: aqiTooltip.y - 10,
            background: 'rgba(8,8,14,0.97)', color: '#fff',
            padding: '11px 15px', borderRadius: 12, fontSize: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)', zIndex: 30,
            minWidth: 190, lineHeight: 1.6,
            border: '1px solid rgba(34,211,238,0.25)', backdropFilter: 'blur(14px)',
          }}>
            <div style={{ marginBottom: 7, fontWeight: 700, color: '#22d3ee', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              💨 Air Quality Station
            </div>
            {[
              { label: 'PM2.5', value: `${aqiTooltip.pm25.toFixed(1)} µg/m³` },
              { label: 'Category', value: aqiCategory(aqiTooltip.pm25) },
              { label: 'Station', value: aqiTooltip.name || '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 2 }}>
                <span style={{ color: '#9ca3af' }}>{label}</span>
                <span style={{ fontWeight: 700, maxWidth: 120, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* SVI tooltip */}
        {sviTooltip && (
          <div style={{
            position: 'absolute', pointerEvents: 'none',
            left: sviTooltip.x + 14, top: sviTooltip.y - 10,
            background: 'rgba(8,8,14,0.97)', color: '#fff',
            padding: '11px 15px', borderRadius: 12, fontSize: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)', zIndex: 30,
            minWidth: 200, lineHeight: 1.6,
            border: '1px solid rgba(139,92,246,0.3)', backdropFilter: 'blur(14px)',
          }}>
            <div style={{ marginBottom: 7, fontWeight: 700, color: '#a78bfa', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              🏘 Social Vulnerability
            </div>
            {[
              { label: 'SVI Score', value: sviTooltip.svi.toFixed(3) },
              { label: 'Level', value: sviTooltip.svi >= 0.75 ? 'High' : sviTooltip.svi >= 0.5 ? 'Medium' : 'Low' },
              { label: 'Population', value: sviTooltip.pop.toLocaleString() },
              { label: 'Location', value: sviTooltip.loc || '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 2 }}>
                <span style={{ color: '#9ca3af' }}>{label}</span>
                <span style={{ fontWeight: 700, maxWidth: 130, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
              </div>
            ))}
          </div>
        )}
        {/* Tree tooltip */}
        {treeTooltip && (
          <div style={{
            position: 'absolute', pointerEvents: 'none',
            left: treeTooltip.x + 14, top: treeTooltip.y - 10,
            background: 'rgba(8,8,14,0.97)', color: '#fff',
            padding: '10px 13px', borderRadius: 10, fontSize: 11,
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)', zIndex: 30,
            border: '1px solid rgba(34,197,94,0.3)', backdropFilter: 'blur(14px)',
            minWidth: 160,
          }}>
            <div style={{ fontWeight: 700, color: '#22c55e', marginBottom: 5, fontSize: 10, textTransform: 'uppercase' }}>🌳 Tree Priority Zone</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: '#9ca3af' }}>Priority</span>
              <span style={{ fontWeight: 700 }}>{(treeTooltip.priority * 100).toFixed(0)}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: '#9ca3af' }}>Vuln Score</span>
              <span style={{ fontWeight: 700 }}>{treeTooltip.vuln.toFixed(3)}</span>
            </div>
            <div style={{ marginTop: 5, fontSize: 10, color: '#22c55e' }}>Click to plant a tree here</div>
          </div>
        )}
      </DeckGL>

      {/* ── Floating Weather Card ── */}
      <div style={{
        position: 'fixed',
        right: sidebarOpen ? 354 : 18,
        top: topOffset + 14,
        zIndex: 600,
        transition: 'right 0.3s cubic-bezier(0.4,0,0.2,1)',
        width: 240,
      }}>
        {weatherOpen ? (
          <div style={{ position: 'relative' }}>
            <WeatherWidget lat={weatherCenter.lat} lon={weatherCenter.lon} />
            <button
              onClick={() => setWeatherOpen(false)}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                color: '#64748b', borderRadius: 6, padding: '3px 5px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', lineHeight: 1,
              }}
            >
              <X size={11} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setWeatherOpen(true)}
            style={{
              background: 'rgba(8,8,14,0.9)', backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,140,0,0.3)', borderRadius: 12,
              padding: '8px 14px', cursor: 'pointer', color: '#e2e8f0',
              display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700,
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            }}
          >
            <span>⛅</span>
            <span>Live Weather</span>
          </button>
        )}
      </div>

      {/* ── Floating Legend (bottom-left) ── */}
      <div style={{
        position: 'fixed', left: 18, bottom: bottomH + 14, zIndex: 600,
        background: 'rgba(8,8,14,0.9)', backdropFilter: 'blur(16px)',
        borderRadius: 12, border: '1px solid rgba(255,255,255,0.07)',
        padding: '10px 14px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
        minWidth: 148,
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: '#FF8C00', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
          {mode === 'gradient' ? 'Heatmap Scale' : 'Risk Level'}
        </div>
        {mode === 'gradient' ? (
          <>
            <div style={{ height: 6, background: 'linear-gradient(90deg, #00ffff, #64ff00, #ffff00, #ff8c00, #ff0000)', borderRadius: 4 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#64748b', marginTop: 4 }}>
              <span>Low</span><span>High</span>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { color: 'rgba(255,220,50,0.9)', label: 'Low Risk' },
              { color: 'rgba(255,140,0,0.9)', label: 'Medium Risk' },
              { color: 'rgba(255,60,0,0.95)', label: 'High Risk' },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: '#9ca3af' }}>{label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Bottom Stats Bar ── */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0,
        right: sidebarOpen ? 340 : 0,
        zIndex: 600, height: bottomH,
        background: 'rgba(8,8,14,0.94)', backdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center',
        transition: 'right 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}>
        {[
          { label: 'Points', value: data.length.toLocaleString() },
          { label: 'Max Score', value: data.length > 0 ? (Math.max(...data.map(d => d.weight)) * climateMultiplier).toFixed(3) : '—' },
          { label: 'Avg Score', value: data.length > 0 ? ((data.reduce((s, d) => s + d.weight, 0) / data.length) * climateMultiplier).toFixed(3) : '—' },
        ].map(({ label, value }) => (
          <div key={label} style={{
            padding: '0 18px', display: 'flex', alignItems: 'center', gap: 7, height: '100%',
            borderRight: '1px solid rgba(255,255,255,0.06)',
          }}>
            <span style={{ fontSize: 10, color: '#4b5563', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#e2e8f0' }}>{value}</span>
          </div>
        ))}

        <div style={{ flex: 1 }} />

        {climateMultiplier > 1 && (
          <div style={{
            padding: '0 16px', display: 'flex', alignItems: 'center', gap: 5,
            borderLeft: '1px solid rgba(255,255,255,0.06)',
          }}>
            <TrendingUp size={11} color="#f97316" />
            <span style={{ fontSize: 11, color: '#f97316', fontWeight: 700 }}>
              ×{climateMultiplier.toFixed(2)} projection
            </span>
          </div>
        )}

        <div style={{ padding: '0 18px', display: 'flex', alignItems: 'center', gap: 6, borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
          <span style={{ fontSize: 10, color: '#4b5563' }}>Live · {formatTime(lastUpdated)}</span>
        </div>
      </div>

      {/* ── Right Slide-in Panel ── */}
      <div style={{
        position: 'fixed', top: topBarH, right: 0, bottom: 0, width: 340, zIndex: 700,
        background: 'rgba(8,8,14,0.98)', backdropFilter: 'blur(20px)',
        borderLeft: '1px solid rgba(255,255,255,0.07)',
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex', flexDirection: 'column',
        boxShadow: '-12px 0 40px rgba(0,0,0,0.7)',
      }}>
        {/* Tab bar */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '8px 8px 0', flexShrink: 0 }}>
          {([
            { id: 'climate' as SidebarTab, label: 'Climate', emoji: '📈' },
            { id: 'history' as SidebarTab, label: 'History', emoji: '📅' },
            { id: 'layers'  as SidebarTab, label: 'Layers',  emoji: '🗂' },
            { id: 'export'  as SidebarTab, label: 'Export',  emoji: '📤' },
          ]).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1, padding: '6px 2px', background: 'none',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid #FF8C00' : '2px solid transparent',
                color: activeTab === tab.id ? '#FF8C00' : '#64748b',
                fontSize: 10, fontWeight: 700, cursor: 'pointer',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                transition: 'all 0.18s',
              }}
            >
              <span style={{ fontSize: 13 }}>{tab.emoji}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Panel content */}
        <div
          className="sidebar-scroll-hide"
          style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          {activeTab === 'climate' && (
            <>
              <ClimateSlider
                onScenarioChange={(_year, _scenario, multiplier) => setClimateMultiplier(multiplier)}
              />
              {climateMultiplier > 1 && (
                <div style={{
                  background: 'rgba(255,100,0,0.08)', border: '1px solid rgba(255,100,0,0.3)',
                  borderRadius: 10, padding: '10px 12px', fontSize: 11, color: '#f97316', lineHeight: 1.5,
                }}>
                  ⚠️ Vulnerability scores scaled ×{climateMultiplier.toFixed(2)} on the map.
                </div>
              )}
              <ForecastPanel lat={weatherCenter.lat} lon={weatherCenter.lon} />
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AlertTriangle size={11} /> Heat Alerts
                </div>
                <HeatAlertsPanel />
              </div>
            </>
          )}

          {activeTab === 'history' && <HistoricalHeatPanel />}

          {activeTab === 'layers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: 'rgba(17,17,24,0.95)', borderRadius: 14, padding: 14, border: '1px solid rgba(139,92,246,0.25)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa' }}>Social Vulnerability Index</span>
                  <button
                    onClick={() => setShowSVI(p => !p)}
                    style={showSVI ? toggleOnStyle('139,92,246') : toggleOffStyle}
                  >
                    {sviLoading ? '…' : showSVI ? 'ON' : 'OFF'}
                  </button>
                </div>
                <p style={{ fontSize: 11, color: '#64748b', margin: 0, lineHeight: 1.5 }}>CDC SVI 2022 — census tract equity overlay. Purple = high social vulnerability.</p>
                {showSVI && sviData.length > 0 && (
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 6 }}>{sviData.length} tracts loaded</div>
                )}
              </div>

              <div style={{ background: 'rgba(17,17,24,0.95)', borderRadius: 14, padding: 14, border: '1px solid rgba(34,211,238,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#22d3ee' }}>Wildfire Smoke / AQI</span>
                  <button
                    onClick={() => setShowAQI(p => !p)}
                    style={showAQI ? toggleOnStyle('34,211,238') : toggleOffStyle}
                  >
                    {aqiLoading ? '…' : showAQI ? 'ON' : 'OFF'}
                  </button>
                </div>
                <p style={{ fontSize: 11, color: '#64748b', margin: 0, lineHeight: 1.5 }}>Live PM2.5 monitoring stations via OpenAQ. Color = air quality level.</p>
                {showAQI && aqiData.length > 0 && (
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 6 }}>{aqiData.length} stations loaded</div>
                )}
              </div>

              {showAQI && (
                <div style={{ background: 'rgba(17,17,24,0.95)', borderRadius: 14, padding: 14, border: '1px solid rgba(34,211,238,0.15)' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#22d3ee', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>PM2.5 Air Quality</div>
                  {[
                    { color: '#00e400', label: 'Good (0–12 µg/m³)' },
                    { color: '#ffff00', label: 'Moderate (12–35 µg/m³)' },
                    { color: '#ff7e00', label: 'Unhealthy for Sensitive (35–55 µg/m³)' },
                    { color: '#ff0000', label: 'Unhealthy (55–150 µg/m³)' },
                    { color: '#8f3f97', label: 'Very Unhealthy (>150 µg/m³)' },
                  ].map(({ color, label }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                      <span style={{ fontSize: 10, color: '#9ca3af' }}>{label}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Tree Simulator section */}
              <TreeSimulatorPanel
                treePriorityData={treePriorityData}
                plantedTrees={plantedTrees}
                onPlant={handlePlantTree}
                onReset={() => setPlantedTrees([])}
                showTreeLayer={showTreeLayer}
                onToggleTreeLayer={setShowTreeLayer}
              />
            </div>
          )}

          {activeTab === 'export' && (
            <ExportTools data={data} viewState={searchViewState} />
          )}
        </div>
      </div>

      {/* Mobile fallback */}
      <div className="mobile-overlay" style={{
        display: 'none', position: 'fixed', inset: 0, zIndex: 2000,
        background: '#08080e', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
      }}>
        <CaliforniaLogo size={48} />
        <span style={{
          fontSize: 28, fontWeight: 800,
          background: 'linear-gradient(90deg, #FFD700, #FF8C00, #FF4500)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>CalSpots</span>
        <p style={{ color: '#64748b', fontSize: 14, textAlign: 'center', maxWidth: 280, margin: 0 }}>
          The 3D map visualization is best experienced on a larger screen.
        </p>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button style={{ background: 'linear-gradient(90deg,#FF8C00,#FF4500)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, cursor: 'pointer' }}>
            ← Back to Home
          </button>
        </Link>
      </div>

      <style jsx global>{`
        @font-face {
          font-family: 'NeueHaasDisplay';
          src: url('/fonts/NeueHaasDisplayMediu.woff') format('woff');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }
        html, body, #__next, body > div:first-child {
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden;
        }
        .sidebar-scroll-hide::-webkit-scrollbar { width: 3px; }
        .sidebar-scroll-hide::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll-hide::-webkit-scrollbar-thumb { background: rgba(255,140,0,0.18); border-radius: 4px; }
        .mapboxgl-ctrl-logo, .mapboxgl-ctrl-attrib { display: none !important; }
        @media (max-width: 768px) {
          .mobile-overlay { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
