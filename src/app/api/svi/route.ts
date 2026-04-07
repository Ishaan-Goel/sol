import { NextResponse } from 'next/server';

let cache: { data: unknown; expires: number } | null = null;

export async function GET() {
  if (cache && Date.now() < cache.expires) {
    return NextResponse.json(cache.data);
  }

  try {
    const params = new URLSearchParams({
      where: "STATE_ABBR='CA'",
      outFields: 'RPL_THEMES,LOCATION,E_TOTPOP',
      returnGeometry: 'false',
      returnCentroid: 'true',
      outSR: '4326',
      f: 'json',
      resultRecordCount: '2000',
    });

    const url =
      `https://services3.arcgis.com/ZvidGQkLaDJxRSJ2/arcgis/rest/services/` +
      `CDC_Social_Vulnerability_Index_2022_overall/FeatureServer/2/query?${params}`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`ArcGIS responded ${res.status}`);

    const json = await res.json();
    const features: unknown[] = json.features ?? [];

    const points = features
      .filter((f: any) => {
        const svi = f.attributes?.RPL_THEMES;
        return svi !== undefined && svi !== -999 && f.centroid;
      })
      .map((f: any) => ({
        position: [f.centroid.x, f.centroid.y] as [number, number],
        svi: f.attributes.RPL_THEMES as number,
        population: f.attributes.E_TOTPOP as number,
        location: f.attributes.LOCATION as string,
      }));

    const data = { points };
    cache = { data, expires: Date.now() + 3600 * 1000 };
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Failed to fetch SVI data', points: [] }, { status: 500 });
  }
}
