import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY is not set. Add it to your .env.local file to enable AI explanations.' },
      { status: 501 }
    );
  }

  let body: { lat: number; lon: number; vulnerability: number; ndvi: number; bldDensity: number; cityName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { lat, lon, vulnerability, ndvi, bldDensity, cityName } = body;
  const locationLabel = cityName ?? `${lat.toFixed(4)}°N, ${Math.abs(lon).toFixed(4)}°W`;

  const userMessage =
    `Location: ${locationLabel}\n` +
    `Heat Vulnerability Score: ${vulnerability.toFixed(3)} (0=safe, 1=extreme risk)\n` +
    `Vegetation Index (NDVI): ${ndvi.toFixed(3)} (0=barren/urban, 1=dense vegetation)\n` +
    `Building Density: ${bldDensity.toFixed(3)} (0=rural, 1=dense urban)\n\n` +
    `In 3-4 sentences: Why does this area have this vulnerability level? What are the 2 main risk drivers? What 1-2 specific interventions would most reduce risk here?`;

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: 'You are a concise climate science explainer for CalSpots, a California heat vulnerability mapping platform. Give clear, actionable insights.',
      messages: [{ role: 'user', content: userMessage }],
    });

    const explanation = (message.content[0] as { type: string; text: string }).text ?? '';
    return NextResponse.json({ explanation });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'AI request failed' }, { status: 500 });
  }
}
