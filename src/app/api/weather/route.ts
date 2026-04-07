// Weather API route — proxies Open-Meteo (free, no API key required)
// Caches results for 10 minutes to avoid hammering the API.
// GET /api/weather?lat=34.05&lon=-118.24

import { NextRequest, NextResponse } from "next/server";

interface WeatherCache {
  data: WeatherData;
  ts: number; // unix ms
}

interface WeatherData {
  temperature: number;       // °F
  feelsLike: number;         // °F (apparent temperature)
  humidity: number;          // %
  uvIndex: number;
  windSpeed: number;         // mph
  weatherCode: number;       // WMO code
  description: string;
  heatIndex: number;         // calculated heat index °F
  lat: number;
  lon: number;
}

const CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const cache = new Map<string, WeatherCache>();

function wmoDescription(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 9) return "Overcast";
  if (code <= 19) return "Foggy";
  if (code <= 29) return "Light drizzle";
  if (code <= 39) return "Drizzle";
  if (code <= 49) return "Rain";
  if (code <= 59) return "Freezing rain";
  if (code <= 69) return "Snow";
  if (code <= 79) return "Snow grains";
  if (code <= 84) return "Rain showers";
  if (code <= 94) return "Thunderstorm";
  return "Thunderstorm with hail";
}

// Steadman heat index formula (returns °F)
function calcHeatIndex(tempF: number, rh: number): number {
  if (tempF < 80) return tempF;
  const hi =
    -42.379 +
    2.04901523 * tempF +
    10.14333127 * rh -
    0.22475541 * tempF * rh -
    0.00683783 * tempF ** 2 -
    0.05481717 * rh ** 2 +
    0.00122874 * tempF ** 2 * rh +
    0.00085282 * tempF * rh ** 2 -
    0.00000199 * tempF ** 2 * rh ** 2;
  return Math.round(hi * 10) / 10;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const lat = parseFloat(searchParams.get("lat") ?? "34.05");
  const lon = parseFloat(searchParams.get("lon") ?? "-118.24");

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  // Round to 2 decimal places for cache key to reuse nearby requests
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return NextResponse.json({ ...cached.data, cached: true });
  }

  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,` +
    `wind_speed_10m,uv_index,weather_code` +
    `&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;

  try {
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);
    const json = await res.json();
    const c = json.current;

    const data: WeatherData = {
      temperature: Math.round(c.temperature_2m * 10) / 10,
      feelsLike: Math.round(c.apparent_temperature * 10) / 10,
      humidity: c.relative_humidity_2m,
      uvIndex: Math.round(c.uv_index * 10) / 10,
      windSpeed: Math.round(c.wind_speed_10m * 10) / 10,
      weatherCode: c.weather_code,
      description: wmoDescription(c.weather_code),
      heatIndex: calcHeatIndex(c.temperature_2m, c.relative_humidity_2m),
      lat,
      lon,
    };

    cache.set(key, { data, ts: Date.now() });
    return NextResponse.json({ ...data, cached: false });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch weather data" },
      { status: 502 }
    );
  }
}
