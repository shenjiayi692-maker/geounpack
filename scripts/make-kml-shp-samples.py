"""Make the KML/KMZ/Shapefile test samples used by scripts/smoke-kml-shp.cjs.
Usage: python3 scripts/make-kml-shp-samples.py samples/kmlshp   (needs geopandas + pyogrio)"""
import os, sys, shutil, zipfile
import geopandas as gpd
from shapely.geometry import LineString, Point

out = sys.argv[1] if len(sys.argv) > 1 else 'samples/kmlshp'
os.makedirs(out, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
shutil.copy(os.path.join(here, 'fixtures', 'trails.kml'), os.path.join(out, 'trails.kml'))
shutil.copy(os.path.join(here, 'fixtures', 'hike.gpx'), os.path.join(out, 'hike.gpx'))
with zipfile.ZipFile(os.path.join(out, 'trails.kmz'), 'w', zipfile.ZIP_DEFLATED) as z:  # KMZ = doc.kml + images
    z.write(os.path.join(out, 'trails.kml'), 'doc.kml')
    z.writestr('files/icon.png', b'\x89PNG\r\n\x1a\n' + b'\x00' * 20)
os.makedirs(os.path.join(out, 'shp'), exist_ok=True)  # projected (UTM 18N) shapefile with non-ASCII text
gpd.GeoDataFrame({'name': ['Rue Saint-Denis', 'Boul. René-Lévesque'], 'lanes': [2, 4]},
                 geometry=[LineString([(611000, 5040000), (611500, 5040800)]), LineString([(610000, 5039000), (612000, 5039200)])],
                 crs='EPSG:32618').to_file(os.path.join(out, 'shp', 'roads.shp'), engine='pyogrio', encoding='UTF-8')
with zipfile.ZipFile(os.path.join(out, 'roads_shp.zip'), 'w') as z:
    for f in os.listdir(os.path.join(out, 'shp')):
        z.write(os.path.join(out, 'shp', f), f)
os.makedirs(os.path.join(out, 'noprj'), exist_ok=True)  # lon/lat shapefile without a .prj
gpd.GeoDataFrame({'id': [1, 2, 3]}, geometry=[Point(-73.5, 45.5), Point(-73.6, 45.51), Point(-73.55, 45.49)]).to_file(
    os.path.join(out, 'noprj', 'stops.shp'), engine='pyogrio')
prj = os.path.join(out, 'noprj', 'stops.prj')
if os.path.exists(prj):
    os.remove(prj)
# tables with coordinate columns (Excel to KML), an old .xls (must give a clear error)
import pandas as pd
pd.DataFrame({'nama': ['Kantor Pusat', 'Gudang Cikarang', 'Toko Bandung'], 'bujur': [106.8272, 107.1520, 107.6191],
              'lintang': [-6.1754, -6.2615, -6.9175], 'kapasitas': [120, 800, 45]}).to_excel(os.path.join(out, 'lokasi.xlsx'), index=False, sheet_name='Lokasi')
pd.DataFrame({'name': ['A', 'B'], 'latitude': [45.5, 45.51], 'longitude': [-73.56, -73.57]}).to_csv(os.path.join(out, 'points.csv'), index=False)
pd.DataFrame({'name': ['nocoords'], 'value': [1]}).to_csv(os.path.join(out, 'nocoords.csv'), index=False)
open(os.path.join(out, 'old.xls'), 'wb').write(b'\xd0\xcf\x11\xe0' + b'\0' * 100)
print('samples in', out)

# GeoJSON samples (2026-12-11), written next to the KML/SHP folder as ../gj/
import json as _json
gj = os.path.join(os.path.dirname(os.path.abspath(out)), 'gj')
os.makedirs(gj, exist_ok=True)
_json.dump({"type": "FeatureCollection", "features": [
    {"type": "Feature", "properties": {"name": "A", "description": "long attribute name test"}, "geometry": {"type": "Point", "coordinates": [106.8, -6.2]}},
    {"type": "Feature", "properties": {"name": "B"}, "geometry": {"type": "LineString", "coordinates": [[106.8, -6.2], [106.9, -6.1]]}},
    {"type": "Feature", "properties": {"name": "C"}, "geometry": {"type": "Polygon", "coordinates": [[[106.8, -6.2], [106.9, -6.2], [106.9, -6.1], [106.8, -6.2]]]}}]},
    open(os.path.join(gj, 'mixed.geojson'), 'w'))
_json.dump({"type": "FeatureCollection", "crs": {"type": "name", "properties": {"name": "urn:ogc:def:crs:EPSG::3857"}},
            "features": [{"type": "Feature", "properties": {"id": 1}, "geometry": {"type": "Point", "coordinates": [11871885.0, -691664.0]}}]},
           open(os.path.join(gj, 'merc.json'), 'w'))
open(os.path.join(gj, 'bad.geojson'), 'w').write('{not json')
print('GeoJSON samples in', gj)

# Not-quite-valid KML that Google Earth still opens (2026-12-17): text before the XML, an undeclared gx: prefix,
# a bare "&" in a name and a control character. GeoUnpack repairs and retries once; real garbage still fails.
open(os.path.join(out, 'messy.kml'), 'w', encoding='utf-8').write(
    'exported by tool\n<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document>'
    '<Placemark><name>Fish & Chips\x01</name><gx:balloonVisibility>1</gx:balloonVisibility><Point><coordinates>-0.12,51.5,0</coordinates></Point></Placemark>'
    '<Placemark><name>Route</name><LineString><gx:altitudeMode>clampToGround</gx:altitudeMode><coordinates>-0.12,51.5 -0.13,51.51</coordinates></LineString></Placemark>'
    '</Document></kml>\n')
with zipfile.ZipFile(os.path.join(out, 'messy.kmz'), 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(out, 'messy.kml'), 'doc.kml')
open(os.path.join(out, 'garbage.kml'), 'w').write('<kml><Placemark><name>broken</Placemark>')
print('messy KML samples in', out)
