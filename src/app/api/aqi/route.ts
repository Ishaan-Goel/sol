import { NextResponse } from 'next/server';

let cache: { data: unknown; expires: number } | null = null;

export async function GET() {
  if (cache && Date.now() < cache.expires) {
    return NextResponse.json(cache.data);
  }

  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (process.env.OPENAQ_API_KEY) {
      headers['X-API-Key'] = process.env.OPENAQ_API_KEY;
    }

    const url =
      'https://api.openaq.org/v3/locations' +
      '?bbox=-124.5,32.5,-114.1,42.1' +
      '&parameters_name=pm25' +
      '&limit=200' +
      '&order_by=lastUpdated' +
      '&sort_order=desc';

    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`OpenAQ responded ${res.status}`);

    const json = await res.json();
    const locations: any[] = json.results ?? [];

    const stations = locations
      .map(loc => {
        const sensor = loc.sensors?.find((s: any) => s.parameter?.name === 'pm25');
        const pm25: number = sensor?.latest?.value ?? -1;
        return {
          position: [loc.coordinates?.longitude, loc.coordinates?.latitude] as [number, number],
          pm25,
          stationName: loc.name ?? '',
          lastUpdated: loc.datetimeLast?.utc ?? '',
          city: loc.locality ?? '',
        };
      })
      .filter(s => s.pm25 >= 0 && s.position[0] != null && s.position[1] != null);

    const data = { stations, fetchedAt: new Date().toISOString() };
    cache = { data, expires: Date.now() + 30 * 60 * 1000 };
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Failed to fetch AQI data', stations: [] }, { status: 500 });
  }
}
