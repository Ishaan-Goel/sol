// Forecast API route — fetches 7-day daily forecast from Open-Meteo
// and computes heat vulnerability multipliers per day.
// GET /api/forecast?lat={lat}&lon={lon}
// Caches 2 hours per rounded coordinate (2 decimal places).

import { NextRequest, NextResponse } from "next/server";

interface ForecastCache {
  data: ForecastResponse;
  ts: number;
}

interface ForecastDay {
  date: string;
  dayName: string;
  maxTempF: number;
  vulnMultiplier: number;
  riskLevel: "Normal" | "Elevated" | "High" | "Extreme";
  precipProbability: number;
}

interface ForecastResponse {
  forecast: ForecastDay[];
  peakDay: ForecastDay;
  location: { lat: number; lon: number };
}

const CACHE_TTL = 2 * 60 * 60 * 1000; // 2 hours
const cache = new Map<string, ForecastCache>();

const DAY_ABBREVS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function computeRiskLevel(mult: number): "Normal" | "Elevated" | "High" | "Extreme" {
  if (mult < 1.1) return "Normal";
  if (mult < 1.2) return "Elevated";
  if (mult < 1.35) return "High";
  return "Extreme";
}

function getDayName(dateStr: string, index: number): string {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  // dateStr is "YYYY-MM-DD"
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return DAY_ABBREVS[d.getDay()];
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const lat = parseFloat(searchParams.get("lat") ?? "34.05");
  const lon = parseFloat(searchParams.get("lon") ?? "-118.24");

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return NextResponse.json({ ...cached.data, cached: true });
  }

  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&daily=temperature_2m_max,precipitation_probability_mean` +
    `&temperature_unit=fahrenheit&timezone=America/Los_Angeles&forecast_days=7`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);
    const json = await res.json();

    const dates: string[] = json.daily.time;
    const maxTemps: number[] = json.daily.temperature_2m_max;
    const precipProbs: number[] = json.daily.precipitation_probability_mean;

    const forecast: ForecastDay[] = dates.map((date, i) => {
      const maxTempF = Math.round(maxTemps[i] * 10) / 10;
      const vulnMultiplier = Math.round((1.0 + Math.max(0, (maxTempF - 90) / 40) * 0.6) * 1000) / 1000;
      return {
        date,
        dayName: getDayName(date, i),
        maxTempF,
        vulnMultiplier,
        riskLevel: computeRiskLevel(vulnMultiplier),
        precipProbability: Math.round(precipProbs[i] ?? 0),
      };
    });

    const peakDay = forecast.reduce((best, day) =>
      day.vulnMultiplier > best.vulnMultiplier ? day : best
    );

    const data: ForecastResponse = {
      forecast,
      peakDay,
      location: { lat, lon },
    };

    cache.set(key, { data, ts: Date.now() });
    return NextResponse.json({ ...data, cached: false });
  } catch {
    return NextResponse.json({ error: "Failed to fetch forecast data" }, { status: 502 });
  }
}
