"""
Generate California heat vulnerability GeoJSON for CalSpots.

Uses known California geography to produce realistic:
  - Land Surface Temperature proxies (LST) — high in desert/valley, low at coast
  - NDVI (vegetation) — low in urban/desert, higher near parks/farmland
  - Building density — high in dense urban cores

Vulnerability formula (matching ML model weights):
  V = 0.6 * norm(temp) - 0.2 * norm(ndvi) + 0.2 * norm(bld_density)

No external dependencies beyond Python stdlib.
"""

import json, math, random, os

random.seed(42)

# ---------------------------------------------------------------------------
# Seed locations: (name, lat, lon, base_temp [0-1], base_ndvi [0-1], base_bld [0-1], n_points, spread_deg)
# Higher temp = hotter. Higher ndvi = more vegetation (lowers vulnerability).
# Higher bld = more urbanised.
# ---------------------------------------------------------------------------
SEEDS = [
    # ── Extreme heat / desert / Central Valley ──────────────────────────────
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

    # ── Inland Empire / High Desert ─────────────────────────────────────────
    ("San Bernardino",      34.1083, -117.2898, 0.88, 0.15, 0.72, 80, 0.09),
    ("Riverside",           33.9806, -117.3755, 0.87, 0.16, 0.68, 80, 0.09),
    ("Fontana",             34.0922, -117.4350, 0.87, 0.13, 0.70, 60, 0.08),
    ("Ontario",             34.0633, -117.6509, 0.85, 0.14, 0.72, 60, 0.08),
    ("Victorville",         34.5362, -117.2928, 0.91, 0.07, 0.38, 50, 0.09),
    ("Hesperia",            34.4264, -117.3009, 0.90, 0.07, 0.32, 40, 0.08),

    # ── Sacramento Metro ────────────────────────────────────────────────────
    ("Sacramento Downtown", 38.5816, -121.4944, 0.85, 0.12, 0.80, 80, 0.07),
    ("Sacramento Suburbs",  38.6205, -121.3965, 0.82, 0.22, 0.55, 60, 0.09),

    # ── Los Angeles Basin ───────────────────────────────────────────────────
    ("Downtown LA",         34.0522, -118.2437, 0.74, 0.11, 0.92, 80, 0.06),
    ("South Central LA",    33.9731, -118.2479, 0.78, 0.14, 0.88, 80, 0.06),
    ("Compton",             33.8958, -118.2201, 0.80, 0.13, 0.82, 60, 0.06),
    ("East Los Angeles",    34.0239, -118.1717, 0.76, 0.16, 0.85, 70, 0.06),
    ("Van Nuys",            34.1898, -118.4495, 0.81, 0.15, 0.74, 70, 0.07),
    ("Reseda",              34.2011, -118.5347, 0.80, 0.17, 0.68, 50, 0.06),
    ("Pomona",              34.0552, -117.7500, 0.82, 0.16, 0.70, 60, 0.07),
    ("Pasadena",            34.1478, -118.1445, 0.77, 0.25, 0.70, 60, 0.06),
    ("Inglewood",           33.9617, -118.3531, 0.76, 0.14, 0.82, 50, 0.05),

    # ── San Diego (inland) ──────────────────────────────────────────────────
    ("El Cajon",            32.7948, -116.9625, 0.76, 0.20, 0.65, 60, 0.07),
    ("Santee",              32.8384, -116.9739, 0.74, 0.22, 0.58, 40, 0.06),
    ("Chula Vista (east)",  32.6401, -117.0842, 0.70, 0.24, 0.62, 50, 0.06),

    # ── Bay Area (hot inland spots) ─────────────────────────────────────────
    ("Oakland / East Bay",  37.8044, -122.2712, 0.64, 0.26, 0.78, 60, 0.07),
    ("San Jose",            37.3382, -121.8863, 0.68, 0.28, 0.72, 70, 0.08),
    ("Fremont",             37.5485, -121.9886, 0.66, 0.27, 0.68, 50, 0.07),
    ("Concord",             37.9779, -122.0311, 0.70, 0.24, 0.62, 50, 0.07),
    ("Antioch",             38.0049, -121.8058, 0.76, 0.20, 0.55, 40, 0.07),

    # ── Cooler coastal / park areas (anchor low end) ────────────────────────
    ("Santa Monica",        34.0195, -118.4912, 0.30, 0.48, 0.52, 40, 0.05),
    ("Venice Beach",        33.9850, -118.4695, 0.28, 0.50, 0.48, 30, 0.04),
    ("Malibu",              34.0259, -118.7798, 0.25, 0.60, 0.22, 25, 0.06),
    ("SF Mission District", 37.7599, -122.4148, 0.28, 0.38, 0.80, 40, 0.04),
    ("SF Downtown",         37.7749, -122.4194, 0.24, 0.30, 0.85, 40, 0.04),
    ("Santa Barbara",       34.4208, -119.6982, 0.32, 0.52, 0.42, 30, 0.06),
    ("Monterey",            36.6002, -121.8947, 0.18, 0.58, 0.35, 25, 0.05),
    ("Santa Cruz",          36.9741, -122.0308, 0.20, 0.62, 0.40, 25, 0.05),
]

# ---------------------------------------------------------------------------
# Generate raw points with noise
# ---------------------------------------------------------------------------
raw = []  # list of (lon, lat, temp, ndvi, bld)

for (name, lat, lon, base_t, base_n, base_b, n, spread) in SEEDS:
    for _ in range(n):
        # Gaussian scatter around seed
        dlat = random.gauss(0, spread * 0.5)
        dlon = random.gauss(0, spread * 0.5)
        # Add per-point noise to each feature
        t  = max(0.0, min(1.0, base_t + random.gauss(0, 0.04)))
        nv = max(0.0, min(1.0, base_n + random.gauss(0, 0.04)))
        bd = max(0.0, min(1.0, base_b + random.gauss(0, 0.05)))
        raw.append((lon + dlon, lat + dlat, t, nv, bd))

print(f"Generated {len(raw)} raw points.")

# ---------------------------------------------------------------------------
# Normalise across dataset and compute vulnerability
# ---------------------------------------------------------------------------
temps = [r[2] for r in raw]
ndvis = [r[3] for r in raw]
blds  = [r[4] for r in raw]

def norm_list(arr):
    lo, hi = min(arr), max(arr)
    return [(v - lo) / (hi - lo) for v in arr]

nT = norm_list(temps)
nN = norm_list(ndvis)
nB = norm_list(blds)

W1, W2, W3 = 0.6, 0.2, 0.2

features = []
for i, (lon, lat, t, nv, bd) in enumerate(raw):
    vuln = max(0.0, W1 * nT[i] - W2 * nN[i] + W3 * nB[i])
    features.append({
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [lon, lat]},
        "properties": {
            "vulnerability": round(vuln, 6),
            "ndvi":          round(nv,   6),
            "bldDensity":    round(bd,   6),
            "temp":          round(t * 330 + 273, 2),   # approx Kelvin LST
        }
    })

geojson = {"type": "FeatureCollection", "features": features}

out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public", "vulnerability_points.geojson")
with open(out_path, "w") as f:
    json.dump(geojson, f)

vulns = [feat["properties"]["vulnerability"] for feat in features]
vulns.sort()
n = len(vulns)
print(f"Wrote {n} points to {out_path}")
print(f"  min={vulns[0]:.4f}  p25={vulns[n//4]:.4f}  median={vulns[n//2]:.4f}  p75={vulns[3*n//4]:.4f}  max={vulns[-1]:.4f}")
