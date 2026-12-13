"""Check the built landing page. Pass its base URL and optionally a Chrome executable.

The example has three layers (since 2026-12-13): stations (2 points), routes (1 line), parks (Bryant Park polygon).
    python3 -m http.server 18940 -d dist &   # after LOCAL_GDAL=1 npm run build
    python3 scripts/check-lpk-example.py http://localhost:18940 /opt/pw-browsers/chromium-1243/chrome-linux64/chrome
"""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import fiona
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip("/")
with sync_playwright() as pw, TemporaryDirectory(dir=Path.cwd()) as tmp:
    browser = pw.chromium.launch(executable_path=sys.argv[2] if len(sys.argv) > 2 else None)
    page = browser.new_page()
    page.goto(base + "/lpkx-to-shapefile/")
    page.get_by_role("link", name="See how two fields with the same prefix appear in a Shapefile.").click()
    expect(page).to_have_url(base + "/lpk-to-shapefile/#survey-example")
    with page.expect_download() as sample:
        page.get_by_text("Download the three-layer survey example").click()
    pkg = Path(tmp) / "survey.lpk"
    sample.value.save_as(pkg)
    page.evaluate("() => { L.Map.addInitHook(function () { window.surveyMap = this }) }")
    page.locator("#file").set_input_files(pkg)
    rows = page.locator("#layers tr")
    expect(rows).to_have_count(3, timeout=90000)
    expect(page.locator("#status")).to_contain_text("Showing", timeout=30000)
    page.reload()
    page.evaluate("() => { L.Map.addInitHook(function () { window.surveyMap = this }) }")
    page.get_by_role("button", name="Try the three-layer example").click()
    expect(rows).to_have_count(3, timeout=90000)
    expect(page.locator("#status")).to_contain_text("Showing", timeout=30000)
    # layer, label field, expected labels, point to click on the map, expected Shapefile field names
    cases = [
        ("stations", "inspection", ["Alpha", "Beta"], [40.75402, -73.98443], ["inspection", "inspecti_1"]),
        ("routes", "inspection", ["Connector"], [40.753635, -73.983905], ["inspection", "inspecti_1"]),
        ("parks", "name", ["Bryant Park"], [40.75361, -73.98377], ["name", "kind"]),
    ]
    for layer, label, values, latlng, fields in cases:
        row = rows.filter(has_text=layer)
        for checkbox in rows.get_by_role("checkbox").all():
            checkbox.uncheck()
        row.get_by_role("checkbox").check()
        row.get_by_text("Preview").click()
        expect(page.locator("#status")).to_contain_text("Showing " + layer)
        point = page.evaluate("(ll) => surveyMap.latLngToContainerPoint(ll)", latlng)
        page.locator("#map").click(position={"x": point["x"], "y": point["y"]})
        popup = page.locator(".leaflet-popup").filter(has_text=values[0])
        popup_fields = ["inspection_label", "inspection_status"] if label == "inspection" else fields
        for field in popup_fields + [values[0]]:
            expect(popup).to_contain_text(field)
        with page.expect_download() as result:
            page.locator("#export").click()
        zip_path = Path(tmp) / result.value.suggested_filename
        result.value.save_as(zip_path)
        with ZipFile(zip_path) as archive:
            parts = archive.namelist()
            assert {".shp", ".shx", ".dbf", ".prj"} <= {Path(p).suffix for p in parts}
            assert [Path(p).stem for p in parts if p.endswith(".shp")] == [layer]
            shp = next(p for p in parts if p.endswith(".shp"))
        with fiona.open("zip://" + str(zip_path) + "!" + shp) as data:
            names = list(data.schema["properties"])
            records = [dict(r.properties) for r in data]
            print(layer, names, records, flush=True)
            assert names == fields
            assert [r[label] for r in records] == values
            if label == "inspection":
                assert all(r["inspecti_1"] == "demo" for r in records)
            else:
                assert all(r["kind"] == "park" for r in records)
    browser.close()
