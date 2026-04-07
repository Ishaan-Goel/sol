'use client';

import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
} from 'recharts';

export interface HistoricalHeatPanelProps {}

type EventMeta = {
  id: string;
  name: string;
  dateRange: string;
  deaths: number;
  summary: string;
  color: string;
};

const EVENT_META: EventMeta[] = [
  { id: 'jul-2006', name: 'July 2006 Heat Wave',       dateRange: 'Jul 15–25, 2006',  deaths: 650, summary: '650+ deaths — Central Valley reached 116°F, power grid failure',         color: '#f97316' },
  { id: 'aug-2020', name: 'August 2020 Heat Wave',     dateRange: 'Aug 14–22, 2020',  deaths: 39,  summary: 'Death Valley hit 130°F (world record) — 8,000+ lightning strikes',        color: '#ef4444' },
  { id: 'jun-2021', name: 'June 2021 Heat Dome',       dateRange: 'Jun 14–18, 2021',  deaths: 45,  summary: 'Pacific Northwest heat dome — Sacramento tied record 116°F',              color: '#a78bfa' },
  { id: 'sep-2022', name: 'September 2022 Heat Wave',  dateRange: 'Sep 4–11, 2022',   deaths: 395, summary: 'Sacramento 116°F record, downtown LA 113°F — CA power grid emergency',   color: '#22d3ee' },
];

const CITY_COLORS = ['#f97316', '#a78bfa', '#22d3ee', '#10b981', '#fbbf24', '#f43f5e'];

type CityData = { name: string; data: { date: string; maxTemp: number | null }[] };
type EventResult = {
  event: { name: string; start: string; end: string; deaths: number; summary: string };
  cities: CityData[];
};

function formatDateLabel(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function mergeChartData(cities: CityData[]) {
  if (!cities.length) return [];
  const allDates = cities[0].data.map(d => d.date);
  return allDates.map(date => {
    const row: Record<string, string | number> = { date, label: formatDateLabel(date) };
    cities.forEach(city => {
      const pt = city.data.find(d => d.date === date);
      if (pt?.maxTemp != null) row[city.name] = pt.maxTemp;
    });
    return row;
  });
}

function EventCard({ meta }: { meta: EventMeta }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EventResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (result) { setResult(null); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/historical?eventId=${meta.id}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const chartData = result ? mergeChartData(result.cities) : [];

  return (
    <div style={{
      background: 'rgba(17,17,24,0.97)', borderRadius: 14,
      border: `1px solid ${meta.color}33`, padding: 14,
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>{meta.name}</div>
          <div style={{ fontSize: 10, color: '#64748b', marginBottom: 4 }}>{meta.dateRange}</div>
          <div style={{ fontSize: 11, color: '#ef4444', fontWeight: 700, marginBottom: 4 }}>
            {meta.deaths.toLocaleString()} deaths
          </div>
          <div style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.5 }}>{meta.summary}</div>
        </div>
        <button
          onClick={load}
          disabled={loading}
          style={{
            flexShrink: 0,
            background: result ? 'rgba(255,255,255,0.06)' : `${meta.color}22`,
            border: `1px solid ${meta.color}66`,
            color: meta.color,
            borderRadius: 8, padding: '5px 12px',
            fontSize: 11, fontWeight: 700, cursor: loading ? 'default' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {loading ? 'Loading…' : result ? 'Hide' : 'Load Data'}
        </button>
      </div>

      {error && (
        <div style={{ fontSize: 11, color: '#ef4444', padding: '6px 10px', background: 'rgba(239,68,68,0.1)', borderRadius: 7 }}>
          {error}
        </div>
      )}

      {result && chartData.length > 0 && (
        <div style={{ marginTop: 4 }}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 9, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 9, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                domain={['auto', 'auto']}
                unit="°F"
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(8,8,14,0.97)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8, fontSize: 11, color: '#e2e8f0',
                }}
                labelStyle={{ color: '#FF8C00', fontWeight: 700, marginBottom: 4 }}
                formatter={(val: number, name: string) => [`${val.toFixed(1)}°F`, name]}
              />
              <Legend
                wrapperStyle={{ fontSize: 10, color: '#9ca3af', paddingTop: 4 }}
                iconType="circle"
                iconSize={8}
              />
              {result.cities.map((city, i) => (
                <Line
                  key={city.name}
                  type="monotone"
                  dataKey={city.name}
                  stroke={CITY_COLORS[i % CITY_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function HistoricalHeatPanel(_props: HistoricalHeatPanelProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5, marginBottom: 2 }}>
        Real temperature data from Open-Meteo ERA5 archive. Click Load Data to fetch daily max temps.
      </div>
      {EVENT_META.map(meta => (
        <EventCard key={meta.id} meta={meta} />
      ))}
    </div>
  );
}
