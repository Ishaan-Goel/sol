// NDVI API route — fetches real NDVI from NASA MODIS via OpenLandMap
// GET /api/ndvi?lat={lat}&lon={lon}
// Caches 24 hours per rounded coordinate (2 decimal places).

import { NextRequest, NextResponse } from "next/server";

interface NdviCache {
  data: NdviResponse;
  ts: number;
}

interface NdviResponse {
  ndvi: number | null;
  source: string;
  date?: string;
}

const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
const cache = new Map<string, NdviCache>();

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

  const collection =
    "clm_ndvi.sd_terra.modis.mcd43a4_m_250m_s_20180101_20181231_go_epsg.4326_v20220728";
  const url =
    `https://api.openlandmap.org/query/point` +
    `?lat=${lat}&lon=${lon}&collection=${collection}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`OpenLandMap error: ${res.status}`);
    const json = await res.json();

    const props = json?.properties ?? {};
    const ndvi_val: number | null =
      Object.values(props).find((v): v is number => typeof v === "number") ?? null;

    if (ndvi_val === null) {
      const data: NdviResponse = { ndvi: null, source: "unavailable" };
      cache.set(key, { data, ts: Date.now() });
      return NextResponse.json(data);
    }

    const data: NdviResponse = {
      ndvi: Math.round(ndvi_val * 10000) / 10000,
      source: "NASA MODIS via OpenLandMap",
      date: "2018",
    };
    cache.set(key, { data, ts: Date.now() });
    return NextResponse.json(data);
  } catch {
    const data: NdviResponse = { ndvi: null, source: "unavailable" };
    return NextResponse.json(data);
  }
}
