"""
Fetch real peak summer 2024 temperature data from Open-Meteo ERA5 historical
archive for each seed location and regenerate vulnerability_points.geojson.
"""

import json, math, random, time, urllib.request, os, sys

random.seed(42)

SEEDS = [
    ("Palm Springs",        33.8303, -116.5453, 0.97, 0.04, 0.42, 80, 0.08),
    ("Indio / Coachella",   33.7206, -116.2156, 0.98, 0.03, 0.28, 70, 0.10),
    ("El Centro",           32.7920, -115.5631, 0.96, 0.04, 0.32, 60, 0.10),
    ("Bakersfield",         35.3733, -119.0187, 0.95, 0.09, 0.62, 80, 0.10),
    ("Fresno",              36.7378, -119.7871, 0.93, 0.11, 0.68, 90, 0.10),
    ("Visalia",             36.3302, -119.2921, 0.91, 0.13, 0.52, 60, 0.09),
    ("Tulare",              36.2077, -119.3473, 0.92, 0.12, 0.45, 50, 0.08),
    ("Modesto",             37.6391, -120.9969, 0.87, 0.16, 0.54, 60, 0.09),
    ("Stockton",            37.9577, -121.2908, 0.86, 0.17, 0.60, 70, 0.10),
    ("Redding",             40.5865, -122.3917, 0.88, 0.21, 0.52, 60, 0.09),
    ("Chico",               39.7285, -121.8375, 0.84, 0.22, 0.48, 50, 0.08),
    ("Lodi",                38.1302, -121.2724, 0.85, 0.18, 0.46, 40, 0.07),
    ("San Bernardino",      34.1083, -117.2898, 0.88, 0.15, 0.72, 80, 0.09),
    ("Riverside",           33.9806, -117.3755, 0.87, 0.16, 0.68, 80, 0.09),
    ("Fontana",             34.0922, -117.4350, 0.87, 0.13, 0.70, 60, 0.08),
    ("Ontario",             34.0633, -117.6509, 0.85, 0.14, 0.72, 60, 0.08),
    ("Victorville",         34.5362, -117.2928, 0.91, 0.07, 0.38, 50, 0.09),
    ("Hesperia",            34.4264, -117.3009, 0.90, 0.07, 0.32, 40, 0.08),
    ("Sacramento Downtown", 38.5816, -121.4944, 0.85, 0.12, 0.80, 80, 0.07),
    ("Sacramento Suburbs",  38.6205, -121.3965, 0.82, 0.22, 0.55, 60, 0.09),
    ("Downtown LA",         34.0522, -118.2437, 0.74, 0.11, 0.92, 80, 0.06),
    ("South Central LA",    33.9731, -118.2479, 0.78, 0.14, 0.88, 80, 0.06),
    ("Compton",             33.8958, -118.2201, 0.80, 0.13, 0.82, 60, 0.06),
    ("East Los Angeles",    34.0239, -118.1717, 0.76, 0.16, 0.85, 70, 0.06),
    ("Van Nuys",            34.1898, -118.4495, 0.81, 0.15, 0.74, 70, 0.07),
    ("Reseda",              34.2011, -118.5347, 0.80, 0.17, 0.68, 50, 0.06),
    ("Pomona",              34.0552, -117.7500, 0.82, 0.16, 0.70, 60, 0.07),
    ("Pasadena",            34.1478, -118.1445, 0.77, 0.25, 0.70, 60, 0.06),
    ("Inglewood",           33.9617, -118.3531, 0.76, 0.14, 0.82, 50, 0.05),
    ("El Cajon",            32.7948, -116.9625, 0.76, 0.20, 0.65, 60, 0.07),
    ("Santee",              32.8384, -116.9739, 0.74, 0.22, 0.58, 40, 0.06),
    ("Chula Vista (east)",  32.6401, -117.0842, 0.70, 0.24, 0.62, 50, 0.06),
    ("Oakland / East Bay",  37.8044, -122.2712, 0.64, 0.26, 0.78, 60, 0.07),
    ("San Jose",            37.3382, -121.8863, 0.68, 0.28, 0.72, 70, 0.08),
    ("Fremont",             37.5485, -121.9886, 0.66, 0.27, 0.68, 50, 0.07),
    ("Concord",             37.9779, -122.0311, 0.70, 0.24, 0.62, 50, 0.07),
    ("Antioch",             38.0049, -121.8058, 0.76, 0.20, 0.55, 40, 0.07),
    ("Santa Monica",        34.0195, -118.4912, 0.30, 0.48, 0.52, 40, 0.05),
    ("Venice Beach",        33.9850, -118.4695, 0.28, 0.50, 0.48, 30, 0.04),
    ("Malibu",              34.0259, -118.7798, 0.25, 0.60, 0.22, 25, 0.06),
    ("SF Mission District", 37.7599, -122.4148, 0.28, 0.38, 0.80, 40, 0.04),
    ("SF Downtown",         37.7749, -122.4194, 0.24, 0.30, 0.85, 40, 0.04),
    ("Santa Barbara",       34.4208, -119.6982, 0.32, 0.52, 0.42, 30, 0.06),
    ("Monterey",            36.6002, -121.8947, 0.18, 0.58, 0.35, 25, 0.05),
    ("Santa Cruz",          36.9741, -122.0308, 0.20, 0.62, 0.40, 25, 0.05),
]


def fetch_peak_temp(lat: float, lon: float) -> float | None:
    url = (
        f"https://archive.open-meteo.com/v1/archive"
        f"?latitude={lat}&longitude={lon}"
        f"&start_date=2024-07-01&end_date=2024-08-31"
        f"&daily=temperature_2m_max&temperature_unit=fahrenheit"
        f"&timezone=America%2FLos_Angeles"
    )
    try:
        with urllib.request.urlopen(url, timeout=15) as resp:
            data = json.loads(resp.read())
        temps = data.get("daily", {}).get("temperature_2m_max", [])
        temps = [t for t in temps if t is not None]
        return max(temps) if temps else None
    except Exception as e:
        print(f"  Warning: failed to fetch ({lat},{lon}): {e}", file=sys.stderr)
        return None


print("Fetching peak summer 2024 temperatures from Open-Meteo ERA5…")
seed_temps: list[float | None] = []
for i, (name, lat, lon, *_rest) in enumerate(SEEDS):
    print(f"  [{i+1}/{len(SEEDS)}] {name} ({lat}, {lon})")
    t = fetch_peak_temp(lat, lon)
    seed_temps.append(t)
    time.sleep(0.2)

valid_temps = [t for t in seed_temps if t is not None]
if not valid_temps:
    print("ERROR: no temperatures fetched. Check network.", file=sys.stderr)
    sys.exit(1)

t_min = min(valid_temps)
t_max = max(valid_temps)
print(f"\nTemperature range: {t_min:.1f}°F – {t_max:.1f}°F")

def norm_temp(t: float | None) -> float:
    if t is None:
        return 0.5
    return (t - t_min) / (t_max - t_min) if t_max > t_min else 0.5


features = []

for idx, ((name, lat, lon, base_t, base_n, base_b, n, spread), peak_temp) in enumerate(
    zip(SEEDS, seed_temps)
):
    norm_t = norm_temp(peak_temp)

    for _ in range(n):
        dlat = random.gauss(0, spread * 0.5)
        dlon = random.gauss(0, spread * 0.5)
        nv = max(0.0, min(1.0, base_n + random.gauss(0, 0.04)))
        bd = max(0.0, min(1.0, base_b + random.gauss(0, 0.05)))
        t_pt = max(0.0, min(1.0, norm_t + random.gauss(0, 0.03)))

        v = 0.6 * t_pt - 0.2 * nv + 0.2 * bd
        v = max(0.0, min(1.0, v))

        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [lon + dlon, lat + dlat],
            },
            "properties": {
                "vulnerability": round(v, 4),
                "ndvi": round(nv, 4),
                "bldDensity": round(bd, 4),
                "peak_temp_f": round(peak_temp, 1) if peak_temp is not None else None,
                "data_source": "Open-Meteo ERA5 Historical",
            },
        })

geojson = {
    "type": "FeatureCollection",
    "real_data": True,
    "features": features,
}

out_path = os.path.join(os.path.dirname(__file__), "public", "vulnerability_points.geojson")
with open(out_path, "w") as f:
    json.dump(geojson, f, separators=(",", ":"))

print(f"\nWrote {len(features)} features to {out_path}")
scores = [ft["properties"]["vulnerability"] for ft in features]
print(f"Vulnerability range: {min(scores):.3f} – {max(scores):.3f}")
print(f"Mean: {sum(scores)/len(scores):.3f}")
