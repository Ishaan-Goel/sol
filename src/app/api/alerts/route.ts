// Heat alerts API route — fetches active NWS advisories for California
// Uses the public weather.gov API (no key required).
// Caches for 5 minutes.
// GET /api/alerts

import { NextResponse } from "next/server";

interface AlertFeature {
  id: string;
  properties: {
    event: string;
    headline: string;
    description: string;
    severity: string;
    urgency: string;
    areaDesc: string;
    effective: string;
    expires: string;
    instruction?: string;
  };
}

interface AlertData {
  id: string;
  event: string;
  headline: string;
  severity: string;
  areaDesc: string;
  effective: string;
  expires: string;
  instruction?: string;
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
let cache: { data: AlertData[]; ts: number } | null = null;

// Events we care about — heat-related only
const HEAT_KEYWORDS = [
  "heat",
  "hot",
  "excessive",
  "high temperature",
  "extreme",
];

function isHeatRelated(event: string): boolean {
  const lower = event.toLowerCase();
  return HEAT_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function GET() {
  if (cache && Date.now() - cache.ts < CACHE_TTL) {
    return NextResponse.json({ alerts: cache.data, cached: true });
  }

  try {
    const res = await fetch(
      "https://api.weather.gov/alerts/active?area=CA&status=actual",
      {
        headers: { "User-Agent": "CalSpots/1.0 (calspots@example.com)" },
        next: { revalidate: 300 },
      }
    );
    if (!res.ok) throw new Error(`NWS error: ${res.status}`);
    const json = await res.json();

    const features: AlertFeature[] = json.features ?? [];
    const alerts: AlertData[] = features
      .filter((f) => isHeatRelated(f.properties.event))
      .map((f) => ({
        id: f.id,
        event: f.properties.event,
        headline: f.properties.headline,
        severity: f.properties.severity,
        areaDesc: f.properties.areaDesc,
        effective: f.properties.effective,
        expires: f.properties.expires,
        instruction: f.properties.instruction,
      }));

    cache = { data: alerts, ts: Date.now() };
    return NextResponse.json({ alerts, cached: false });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch alerts", alerts: [] },
      { status: 502 }
    );
  }
}
