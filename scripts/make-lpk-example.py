"""Build the original CC0 GeoUnpack data-extraction example. Requires Fiona with OpenFileGDB.

The made-up features sit in Bryant Park, New York (since 2026-12-12; before that they were at
longitude 10, latitude 40, which is open sea west of Italy and made the preview map look broken).
Three layers: two stations (points), one route (line) and, since 2026-12-13, the outline of
Bryant Park itself (polygon, the same shape as the "Survey area" in make-samples.py).
Run scripts/make-samples.py afterwards: it re-zips this geodatabase as survey-gdb.zip.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

import fiona

target = Path(__file__).resolve().parents[1] / "public/examples/survey.lpk"
with TemporaryDirectory(dir=target.parent) as tmp:
    gdb = Path(tmp) / "survey.gdb"
    survey = {"inspection_label": "str", "inspection_status": "str"}
    park_outline = [  # closed ring along the street grid, about 200 m x 150 m
        (-73.98530, 40.75345), (-73.98440, 40.75468), (-73.98225, 40.75375),
        (-73.98312, 40.75255), (-73.98530, 40.75345),
    ]
    for layer, kind, fields, features in [
        ("stations", "Point", survey, [
            ((-73.98443, 40.75402), {"inspection_label": "Alpha", "inspection_status": "demo"}),
            ((-73.98338, 40.75325), {"inspection_label": "Beta", "inspection_status": "demo"}),
        ]),
        ("routes", "LineString", survey, [
            ([(-73.98443, 40.75402), (-73.98338, 40.75325)],
             {"inspection_label": "Connector", "inspection_status": "demo"}),
        ]),
        ("parks", "Polygon", {"name": "str", "kind": "str"}, [
            ([park_outline], {"name": "Bryant Park", "kind": "park"}),
        ]),
    ]:
        with fiona.open(gdb, "w", driver="OpenFileGDB", layer=layer,
                        schema={"geometry": kind, "properties": fields}, crs="EPSG:4326") as dst:
            for shape, props in features:
                dst.write({"geometry": {"type": kind, "coordinates": shape}, "properties": props})
    with ZipFile(target, "w", ZIP_DEFLATED) as archive:
        for file in sorted(gdb.iterdir()):
            archive.write(file, "v10/survey.gdb/" + file.name)
        archive.writestr("README.txt", "Original fictional survey data dedicated to the public domain under CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Synthetic extraction fixture for GeoUnpack. Contains no ArcMap layer document.")
