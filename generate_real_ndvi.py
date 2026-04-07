#!/usr/bin/env python3
"""
Fetch real NDVI values from NASA MODIS via OpenLandMap API and update
vulnerability_points.geojson with the real values.

- Deduplicates by rounding coords to 1 decimal place (seed clusters)
- Fetches NDVI for each unique cluster
- Applies value to all matching points
- Adds ndvi_source property to updated features
- Keeps existing NDVI if request fails
- 0.3s delay between requests
"""

import json
import time
import urllib.request
import urllib.error
import os

INPUT_PATH  = os.path.join(os.path.dirname(__file__), "public", "vulnerability_points.geojson")
OUTPUT_PATH = INPUT_PATH  # overwrite in-place

COLLECTION = "clm_ndvi.sd_terra.modis.mcd43a4_m_250m_s_20180101_20181231_go_epsg.4326_v20220728"

def fetch_ndvi(lat: float, lon: float):
    """Fetch NDVI from OpenLandMap. Returns float or None."""
    url = (
        f"https://api.openlandmap.org/query/point"
        f"?lat={lat:.4f}&lon={lon:.4f}&collection={COLLECTION}"
    )
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "CalSpots/1.0"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read())
        props = data.get("properties", {})
        ndvi_val = next((v for v in props.values() if isinstance(v, (int, float))), None)
        return ndvi_val
    except Exception as e:
        print(f"  Error fetching NDVI for ({lat:.4f},{lon:.4f}): {e}")
        return None

def cluster_key(lon: float, lat: float) -> tuple:
    return (round(lat, 1), round(lon, 1))

def main():
    print(f"Reading {INPUT_PATH} ...")
    with open(INPUT_PATH, "r") as f:
        gj = json.load(f)

    features = gj["features"]
    print(f"  {len(features)} features loaded.")

    # Deduplicate by rounding to 1 decimal
    cluster_coords: dict = {}
    for ft in features:
        lon, lat = ft["geometry"]["coordinates"]
        key = cluster_key(lon, lat)
        if key not in cluster_coords:
            cluster_coords[key] = (lat, lon)

    print(f"  {len(cluster_coords)} unique seed clusters.")

    # Fetch NDVI for each cluster
    cluster_ndvi: dict = {}
    total = len(cluster_coords)
    for i, (key, (lat, lon)) in enumerate(cluster_coords.items()):
        print(f"  [{i+1}/{total}] Fetching NDVI for cluster {key} ({lat:.2f},{lon:.2f}) ...", end=" ")
        val = fetch_ndvi(lat, lon)
        if val is not None:
            print(f"NDVI={val:.4f}")
            cluster_ndvi[key] = val
        else:
            print("no data, keeping existing")
        time.sleep(0.3)

    # Update features
    updated_count = 0
    for ft in features:
        lon, lat = ft["geometry"]["coordinates"]
        key = cluster_key(lon, lat)
        if key in cluster_ndvi:
            ft["properties"]["ndvi"] = round(cluster_ndvi[key], 6)
            ft["properties"]["ndvi_source"] = "NASA MODIS via OpenLandMap"
            updated_count += 1

    print(f"\nUpdated {updated_count} features with real NDVI.")

    with open(OUTPUT_PATH, "w") as f:
        json.dump(gj, f)
    print(f"Wrote updated GeoJSON to {OUTPUT_PATH}")

if __name__ == "__main__":
    main()
