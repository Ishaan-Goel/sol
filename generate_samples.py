import json
import rasterio
import geopandas as gpd
from shapely.geometry import Point

print("Starting sample generation...")

lst = rasterio.open('data/california_lst.tif')
ndvi = rasterio.open('data/california_ndvi.tif')
print("Loaded LST and NDVI rasters.")

buildings = (
    gpd.read_file('data/buildings/Building Outlines - 4326.shp')
       .to_crs(epsg=3857)
)
print(f"Loaded {len(buildings)} building footprints.")

points = [
    {"id":"downtown_la",     "lon":-118.2437, "lat":34.0522},
    {"id":"san_francisco",   "lon":-122.4194, "lat":37.7749},
    {"id":"san_diego",       "lon":-117.1611, "lat":32.7157},
    {"id":"sacramento",      "lon":-121.4944, "lat":38.5816},
    {"id":"fresno",          "lon":-119.7871, "lat":36.7378},
    {"id":"san_jose",        "lon":-121.8863, "lat":37.3382},
    {"id":"long_beach",      "lon":-118.1937, "lat":33.7701},
    {"id":"oakland",         "lon":-122.2712, "lat":37.8044},
    {"id":"bakersfield",     "lon":-119.0187, "lat":35.3733},
    {"id":"riverside",       "lon":-117.3961, "lat":33.9806},
]
print(f"Defined {len(points)} sample points.")

samples = []
temps, ndvis, blds = [], [], []

for pt in points:
    lon, lat = pt['lon'], pt['lat']
    print(f"Sampling point '{pt['id']}' at ({lon}, {lat})...")

    temp = next(lst.sample([(lon, lat)]))[0]

    ndvi_val = next(ndvi.sample([(lon, lat)]))[0]

    pt_geo = gpd.GeoSeries([Point(lon, lat)], crs='EPSG:4326') \
               .to_crs(epsg=3857)
    buf = pt_geo.buffer(100).iloc[0]
    nearby = buildings[buildings.intersects(buf)]
    area = nearby.geometry.intersection(buf).area.sum()
    bld_density = area / buf.area

    print(f"  temp: {temp:.2f}, ndvi: {ndvi_val:.4f}, bldDensity: {bld_density:.4f}")

    temps.append(float(temp))
    ndvis.append(float(ndvi_val))
    blds.append(bld_density)

    samples.append({
        "id": pt["id"],
        "lon": lon, "lat": lat,
        "temp": float(temp),
        "ndvi": float(ndvi_val),
        "bldDensity": float(bld_density)
    })

print("Normalizing metrics and computing initial vulnerability scores...")
def normalize(arr):
    mn, mx = min(arr), max(arr)
    return [(v - mn) / (mx - mn) for v in arr]

nT, nN, nB = normalize(temps), normalize(ndvis), normalize(blds)
for i, s in enumerate(samples):
    s["currentV"] = nT[i] - nN[i] + nB[i]

print("Vulnerability scores computed.")

with open('samples.json', 'w') as f:
    json.dump(samples, f, indent=2)

print(f"samples.json generated with {len(samples)} samples.")
