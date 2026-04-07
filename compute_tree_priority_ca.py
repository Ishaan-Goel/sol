#!/usr/bin/env python3
"""
Compute tree planting priority scores from vulnerability_points.geojson
and write a new tree_priority.geojson with proper California coordinates.

Priority formula:
  plantPriority = 0.5 * norm_temp + 0.3 * (1 - norm_ndvi) + 0.2 * norm_bldDensity

Then filter to top 40% of points (highest priority).
"""

import json
import os

INPUT_PATH  = os.path.join(os.path.dirname(__file__), "public", "vulnerability_points.geojson")
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "public", "tree_priority.geojson")

def norm(values, v):
    mn, mx = min(values), max(values)
    if mx == mn:
        return 0.5
    return (v - mn) / (mx - mn)

def main():
    print(f"Reading {INPUT_PATH} ...")
    with open(INPUT_PATH, "r") as f:
        gj = json.load(f)

    features = gj["features"]
    print(f"  {len(features)} features loaded.")

    # Extract raw values
    temps    = [ft["properties"].get("temp", 0) for ft in features]
    ndvis    = [ft["properties"].get("ndvi", 0) for ft in features]
    blds     = [ft["properties"].get("bldDensity", 0) for ft in features]
    vulns    = [ft["properties"].get("vulnerability", 0) for ft in features]

    temp_min, temp_max = min(temps), max(temps)
    ndvi_min, ndvi_max = min(ndvis), max(ndvis)
    bld_min,  bld_max  = min(blds),  max(blds)

    def norm_val(v, mn, mx):
        if mx == mn:
            return 0.5
        return (v - mn) / (mx - mn)

    # Compute plant priority for every feature
    scored = []
    for ft in features:
        p = ft["properties"]
        nt  = norm_val(p.get("temp", 0),        temp_min, temp_max)
        nn  = norm_val(p.get("ndvi", 0),        ndvi_min, ndvi_max)
        nb  = norm_val(p.get("bldDensity", 0),  bld_min,  bld_max)
        priority = 0.5 * nt + 0.3 * (1 - nn) + 0.2 * nb
        scored.append((priority, ft))

    # Sort descending, take top 40%
    scored.sort(key=lambda x: x[0], reverse=True)
    cutoff = int(len(scored) * 0.40)
    top_features = scored[:cutoff]
    print(f"  Keeping top 40%: {cutoff} features.")

    # Build output GeoJSON
    out_features = []
    for priority, ft in top_features:
        p = ft["properties"]
        out_features.append({
            "type": "Feature",
            "geometry": ft["geometry"],
            "properties": {
                "plantPriority":  round(priority, 6),
                "vulnerability":  p.get("vulnerability", 0),
                "ndvi":           p.get("ndvi", 0),
                "bldDensity":     p.get("bldDensity", 0),
            },
        })

    out_gj = {"type": "FeatureCollection", "features": out_features}

    with open(OUTPUT_PATH, "w") as f:
        json.dump(out_gj, f)

    print(f"Wrote {len(out_features)} priority zones to {OUTPUT_PATH}")

    # Quick sanity check — print first feature coordinate
    if out_features:
        coords = out_features[0]["geometry"]["coordinates"]
        print(f"  First feature coords: {coords}")

if __name__ == "__main__":
    main()
