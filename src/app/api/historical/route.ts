import { NextRequest, NextResponse } from 'next/server';

type City = { name: string; lat: number; lon: number };
type Event = {
  name: string;
  start: string;
  end: string;
  deaths: number;
  summary: string;
  cities: City[];
};

const EVENTS: Record<string, Event> = {
  'jul-2006': {
    name: 'July 2006 Heat Wave',
    start: '2006-07-15',
    end: '2006-07-25',
    deaths: 650,
    summary: '650+ deaths — Central Valley reached 116°F, power grid failure',
    cities: [
      { name: 'Sacramento', lat: 38.5816, lon: -121.4944 },
      { name: 'Fresno',     lat: 36.7378, lon: -119.7871 },
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
    ],
  },
  'aug-2020': {
    name: 'August 2020 Heat Wave',
    start: '2020-08-14',
    end: '2020-08-22',
    deaths: 39,
    summary: 'Death Valley hit 130°F (world record) — 8,000+ lightning strikes',
    cities: [
      { name: 'Death Valley', lat: 36.4614, lon: -116.8669 },
      { name: 'Sacramento',   lat: 38.5816, lon: -121.4944 },
      { name: 'Bakersfield',  lat: 35.3733, lon: -119.0187 },
    ],
  },
  'jun-2021': {
    name: 'June 2021 Heat Dome',
    start: '2021-06-14',
    end: '2021-06-18',
    deaths: 45,
    summary: 'Pacific Northwest heat dome — Sacramento tied record 116°F',
    cities: [
      { name: 'Sacramento', lat: 38.5816, lon: -121.4944 },
      { name: 'Redding',    lat: 40.5865, lon: -122.3917 },
      { name: 'Chico',      lat: 39.7285, lon: -121.8375 },
    ],
  },
  'sep-2022': {
    name: 'September 2022 Heat Wave',
    start: '2022-09-04',
    end: '2022-09-11',
    deaths: 395,
    summary: 'Sacramento 116°F record, downtown LA 113°F — CA power grid emergency',
    cities: [
      { name: 'Sacramento',  lat: 38.5816, lon: -121.4944 },
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
      { name: 'Palm Springs', lat: 33.8303, lon: -116.5453 },
    ],
  },
};

const eventCache: Map<string, { data: unknown; expires: number }> = new Map();

async function fetchCityTemps(city: City, start: string, end: string) {
  const url =
    `https://archive.open-meteo.com/v1/archive` +
    `?latitude=${city.lat}&longitude=${city.lon}` +
    `&start_date=${start}&end_date=${end}` +
    `&daily=temperature_2m_max&temperature_unit=fahrenheit` +
    `&timezone=America%2FLos_Angeles`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo ${res.status} for ${city.name}`);
  const json = await res.json();

  const dates: string[] = json.daily?.time ?? [];
  const temps: (number | null)[] = json.daily?.temperature_2m_max ?? [];

  return dates.map((date, i) => ({ date, maxTemp: temps[i] ?? null }));
}

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get('eventId') ?? '';
  const event = EVENTS[eventId];

  if (!event) {
    return NextResponse.json(
      { error: `Unknown eventId "${eventId}". Valid: ${Object.keys(EVENTS).join(', ')}` },
      { status: 400 }
    );
  }

  const cached = eventCache.get(eventId);
  if (cached && Date.now() < cached.expires) {
    return NextResponse.json(cached.data);
  }

  try {
    const cityResults = await Promise.all(
      event.cities.map(async city => ({
        name: city.name,
        data: await fetchCityTemps(city, event.start, event.end),
      }))
    );

    const data = {
      event: {
        name: event.name,
        start: event.start,
        end: event.end,
        deaths: event.deaths,
        summary: event.summary,
      },
      cities: cityResults,
    };

    eventCache.set(eventId, { data, expires: Date.now() + 24 * 3600 * 1000 });
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Failed to fetch historical data' }, { status: 500 });
  }
}
