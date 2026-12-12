#!/usr/bin/env python3
"""Write the small sample files behind the "Try a sample file" button (public/examples/).

Standard library only. The features are made-up demo data (CC0) around Bryant Park in New York,
so the preview map lands on a place people recognise: three points, one line, one polygon.
survey-gdb.zip is the geodatabase from survey.lpk, zipped the way the tool expects a .gdb.

    python3 scripts/make-samples.py
"""
import io
import struct
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).resolve().parent.parent / "public" / "examples"

POINTS = [  # name, note, lon, lat
    ("Fountain", "Demo point 1", -73.98443, 40.75402),
    ("Carousel", "Demo point 2", -73.98338, 40.75325),
    ("Reading room", "Demo point 3", -73.98322, 40.75412),
]
LINE = ("Walking route", "Demo line", [
    (-73.98496, 40.75358), (-73.98443, 40.75402), (-73.98380, 40.75372),
    (-73.98338, 40.75325), (-73.98282, 40.75352),
])
AREA = ("Survey area", "Demo polygon", [  # clockwise, closed
    (-73.98530, 40.75345), (-73.98440, 40.75468), (-73.98225, 40.75375),
    (-73.98312, 40.75255), (-73.98530, 40.75345),
])
NOTE = "Made-up demo data for trying GeoUnpack. CC0, no rights reserved."


def kml():
    def pm(name, note, geom):
        return (f"    <Placemark><name>{escape(name)}</name><description>{escape(note)}</description>"
                f"<ExtendedData><Data name=\"kind\"><value>{escape(note.split()[1])}</value></Data></ExtendedData>{geom}</Placemark>")
    co = lambda pts: " ".join(f"{x},{y},0" for x, y in pts)
    rows = [pm(n, d, f"<Point><coordinates>{x},{y},0</coordinates></Point>") for n, d, x, y in POINTS]
    rows.append(pm(LINE[0], LINE[1], f"<LineString><coordinates>{co(LINE[2])}</coordinates></LineString>"))
    rows.append(pm(AREA[0], AREA[1], f"<Polygon><outerBoundaryIs><LinearRing><coordinates>{co(AREA[2])}</coordinates></LinearRing></outerBoundaryIs></Polygon>"))
    return ("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<kml xmlns=\"http://www.opengis.net/kml/2.2\">\n  <Document>\n"
            f"    <name>GeoUnpack sample</name>\n    <description>{NOTE}</description>\n" + "\n".join(rows) + "\n  </Document>\n</kml>\n")


def gpx():
    wpts = "\n".join(f"  <wpt lat=\"{y}\" lon=\"{x}\"><name>{escape(n)}</name><desc>{escape(d)}</desc></wpt>" for n, d, x, y in POINTS)
    trk = "\n".join(f"      <trkpt lat=\"{y}\" lon=\"{x}\"></trkpt>" for x, y in LINE[2])
    return ("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<gpx version=\"1.1\" creator=\"GeoUnpack sample\" xmlns=\"http://www.topografix.com/GPX/1/1\">\n"
            f"  <metadata><name>GeoUnpack sample</name><desc>{NOTE}</desc></metadata>\n{wpts}\n"
            f"  <trk><name>{escape(LINE[0])}</name><desc>{escape(LINE[1])}</desc>\n    <trkseg>\n{trk}\n    </trkseg>\n  </trk>\n</gpx>\n")


def csv():
    return "name,note,latitude,longitude\r\n" + "".join(f"{n},{d},{y},{x}\r\n" for n, d, x, y in POINTS)


# ---- minimal Shapefile writer (points and single-ring polygons, WGS 84) ----
PRJ = 'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]'


def shp_header(shape_type, length_words, box):
    return (struct.pack(">i5ii", 9994, 0, 0, 0, 0, 0, length_words) + struct.pack("<ii", 1000, shape_type)
            + struct.pack("<8d", box[0], box[1], box[2], box[3], 0, 0, 0, 0))


def shapefile(shape_type, shapes, rows):
    """shapes: list of (x, y) for points, list of rings (list of xy) for polygons. rows: list of (name, note)."""
    recs = []
    xs, ys = [], []
    for s in shapes:
        if shape_type == 1:
            xs.append(s[0]); ys.append(s[1])
            recs.append(struct.pack("<i2d", 1, s[0], s[1]))
        else:
            px = [p[0] for p in s]; py = [p[1] for p in s]
            xs += px; ys += py
            recs.append(struct.pack("<i4dii", 5, min(px), min(py), max(px), max(py), 1, len(s)) + struct.pack("<i", 0)
                        + b"".join(struct.pack("<2d", x, y) for x, y in s))
    box = (min(xs), min(ys), max(xs), max(ys))
    shp, shx, offset = io.BytesIO(), io.BytesIO(), 50
    for i, r in enumerate(recs):
        words = len(r) // 2
        shp.write(struct.pack(">ii", i + 1, words) + r)
        shx.write(struct.pack(">ii", offset, words))
        offset += 4 + words
    shp_bytes = shp_header(shape_type, offset, box) + shp.getvalue()
    shx_bytes = shp_header(shape_type, 50 + 4 * len(recs), box) + shx.getvalue()
    fields = [("name", 40), ("note", 40)]
    reclen = 1 + sum(n for _, n in fields)
    dbf = struct.pack("<B3BIHH20x", 3, 126, 12, 12, len(rows), 32 + 32 * len(fields) + 1, reclen)
    for fname, flen in fields:
        dbf += fname.encode().ljust(11, b"\0") + b"C" + b"\0" * 4 + bytes([flen, 0]) + b"\0" * 14
    dbf += b"\r"
    for row in rows:
        dbf += b" " + b"".join(str(v).encode("utf-8")[:n].ljust(n) for v, (_, n) in zip(row, fields))
    dbf += b"\x1a"
    return {".shp": shp_bytes, ".shx": shx_bytes, ".dbf": dbf, ".prj": PRJ.encode(), ".cpg": b"UTF-8"}


def zip_bytes(entries):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in entries:
            info = zipfile.ZipInfo(name, date_time=(2026, 12, 12, 0, 0, 0))  # fixed date: same bytes every run
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, data)
    return buf.getvalue()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    k = kml()
    (OUT / "sample.kml").write_text(k, encoding="utf-8")
    (OUT / "sample.kmz").write_bytes(zip_bytes([("doc.kml", k)]))
    (OUT / "sample.gpx").write_text(gpx(), encoding="utf-8")
    (OUT / "sample-points.csv").write_text(csv(), encoding="utf-8", newline="")
    entries = [("README.txt", NOTE + "\n")]
    for stem, parts in (
        ("sample_points", shapefile(1, [(x, y) for _, _, x, y in POINTS], [(n, d) for n, d, _, _ in POINTS])),
        ("sample_area", shapefile(5, [AREA[2]], [(AREA[0], AREA[1])])),
    ):
        entries += [(stem + ext, data) for ext, data in parts.items()]
    (OUT / "sample-shapefile.zip").write_bytes(zip_bytes(entries))
    # the geodatabase inside survey.lpk, as a zipped .gdb
    with zipfile.ZipFile(OUT / "survey.lpk") as z:
        gdb = sorted(n for n in z.namelist() if ".gdb/" in n and not n.endswith("/"))
        (OUT / "survey-gdb.zip").write_bytes(zip_bytes([(n[n.index("survey.gdb/"):], z.read(n)) for n in gdb]))
    for f in sorted(OUT.iterdir()):
        print(f"{f.stat().st_size:>7}  {f.name}")


if __name__ == "__main__":
    main()
