// E2E for KML/KMZ/Shapefile inputs (and one Esri package as regression) in headless Chromium.
// Usage: python3 scripts/make-kml-shp-samples.py samples/kmlshp && LOCAL_GDAL=1 npm run build && node scripts/smoke-kml-shp.cjs dist samples/kmlshp samples/_out_kmlshp
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const [dist, samples, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const PORT = +process.env.PORT || 8811; // PORT=… when another copy is already running
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p);
  if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
const cases = [
  { page: '/kml-to-shapefile/', files: ['trails.kml'], formats: ['shp', 'kmz', 'gpkg', 'csv'] },
  { page: '/kmz-to-shapefile/', files: ['trails.kmz'], formats: ['shp', 'kml'] },
  { page: '/kmz-to-kml/', files: ['trails.kmz'], formats: ['kml'], original: 'trails.kml' },
  { page: '/shapefile-to-kml/', files: ['shp/roads.shp', 'shp/roads.shx', 'shp/roads.dbf', 'shp/roads.prj', 'shp/roads.cpg'], formats: ['kml', 'kmz', 'geojson'] },
  { page: '/shapefile-to-kmz/', files: ['roads_shp.zip'], formats: ['kmz'] },
  { page: '/shapefile-to-kml/', files: ['noprj/stops.shp', 'noprj/stops.shx', 'noprj/stops.dbf'], formats: ['kml'] },
  // a lone .shp opens since 2026-12-05: the .shx and .dbf are rebuilt and a note says so
  { page: '/shapefile-to-kml/', files: ['shp/roads.shp'], formats: ['kml'], expectNote: /\.dbf file was missing/ },
  { page: '/', files: [path.join(__dirname, '../public/examples/survey.lpk')], formats: ['shp', 'kmz'] },
  { page: '/kml-to-gpx/', files: ['trails.kml'], formats: ['gpx'], only: /points|Trailheads|lines/ },
  { page: '/kml-to-gpx/', files: ['trails.kml'], formats: ['gpx'], expectPartial: true },
  { page: '/gpx-to-kml/', files: ['hike.gpx'], formats: ['kml', 'kmz', 'csv', 'gpx'], expectStats: /^Length: 661 m \(2,167 ft\) · Elevation: 30 m to 210 m · Total climb: 110 m · Total descent: 0 m\.$/ },
  // length/elevation summary (2026-12-24): shapefile lines get a length but no elevation
  { page: '/shapefile-viewer/', files: ['roads_shp.zip'], formats: [], expectStats: /^Length: 2\.95 km \(1\.83 mi\)\.$/ },
  { page: '/kml-to-csv/', files: ['trails.kmz'], formats: ['csv'] },
  { page: '/open-kml-file/', files: ['trails.kml'], formats: [] },
  { page: '/shapefile-viewer/', files: ['roads_shp.zip'], formats: ['csv'] },
  // GeoJSON input (2026-12-11): mixed geometries split into layers; a legacy "crs" member is kept
  { page: '/', files: ['../gj/mixed.geojson'], formats: ['shp', 'kml'] },
  { page: '/', files: ['../gj/merc.json'], formats: ['kml', 'shp'] },
  { page: '/', files: ['../gj/bad.geojson'], formats: [], expectError: /not a valid GeoJSON/ },
  // not strictly valid KML that Google Earth opens (2026-12-17): repaired and retried; real garbage still fails
  { page: '/kml-to-shapefile/', files: ['messy.kml'], formats: ['shp', 'kml'] },
  { page: '/kmz-to-shapefile/', files: ['messy.kmz'], formats: ['shp'] },
  { page: '/kml-to-shapefile/', files: ['garbage.kml'], formats: [], expectError: /valid KML/ },
];
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  let failures = 0;
  for (const [ci, c] of cases.entries()) {
    const ctx = await browser.newContext({ acceptDownloads: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { console.log('  pageerror', e.message); failures++; });
    await page.goto(`http://localhost:${PORT}${c.page}`);
    await page.setInputFiles('#file', c.files.map((f) => (path.isAbsolute(f) ? f : path.join(samples, f))));
    await page.waitForFunction(() => document.querySelectorAll('#layers input').length > 0 || document.querySelector('#status').className.includes('error'), null, { timeout: 120000 });
    await page.waitForFunction(() => !/busy/.test(document.querySelector('#status').className), null, { timeout: 120000 });
    const status = await page.textContent('#status');
    if (c.expectError) {
      const ok = c.expectError.test(status);
      console.log(`${ci} ${c.files[0]} expected error: ${ok ? 'OK' : 'FAIL'} — ${status.slice(0, 120)}`);
      if (!ok) failures++;
      await ctx.close(); continue;
    }
    const names = await page.$$eval('#layers tr', (trs) => trs.map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()));
    console.log(`${ci} ${c.page} ${c.files[0]}: ${status.slice(0, 160)}\n   layers: ${names.join(' | ')}`);
    if (/error/.test(await page.getAttribute('#status', 'class'))) { failures++; await ctx.close(); continue; }
    if (c.expectStats) {
      let txt = '';
      try { await page.waitForSelector('#line-stats', { timeout: 60000 }); txt = await page.textContent('#line-stats'); } catch (_) { /* missing */ }
      const ok = c.expectStats.test(txt);
      console.log(`${ok ? 'ok  ' : 'FAIL'} stats ${c.page} ${c.files.join('+')}: ${txt || '(none)'}`);
      if (!ok) failures++;
    }
    if (c.expectNote) {
      const notes = (await page.$$eval('.status.extra', (ps) => ps.map((p) => p.textContent))).join(' ');
      const ok = c.expectNote.test(notes);
      console.log(`   expected note: ${ok ? 'OK' : 'FAIL'} — ${notes.slice(0, 400)}`); if (!ok) failures++;
    }
    if (c.original) {
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.status.extra button.link')]);
      const dest = path.join(outDir, `${ci}_original_${dl.suggestedFilename()}`); await dl.saveAs(dest);
      const same = fs.readFileSync(dest).equals(fs.readFileSync(path.join(samples, c.original)));
      console.log(`   original KML: ${path.basename(dest)} identical=${same}`); if (!same) failures++;
      await page.waitForTimeout(1500);
    }
    // tick all layers
    await page.$$eval('#layers tr', (trs, only) => trs.forEach((tr) => { const c = tr.querySelector('input[type=checkbox]'); if (c) c.checked = only ? new RegExp(only).test(tr.innerText) : true; }), c.only ? c.only.source : null);
    for (const fmt of c.formats) {
      await page.selectOption('#format', fmt);
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 120000 }), page.click('#export')]);
      const dest = path.join(outDir, `${ci}_${fmt}_${dl.suggestedFilename()}`);
      await dl.saveAs(dest);
      await page.waitForFunction(() => !/busy/.test(document.querySelector('#status').className));
      const st = await page.textContent('#status');
      let bad = /error/.test(await page.getAttribute('#status', 'class'));
      // GPX cannot hold polygons: since 2026-12-12 the other layers still report success (green) and the
      // skipped polygon layers are named on their own line (.export-note); only polygons selected = an error.
      if (c.expectPartial) { const note = await page.$$eval('.export-note', (ps) => ps.map((p) => p.textContent).join(' ')); const ok = bad ? /not polygons/.test(st) : /cannot hold polygons/.test(note); console.log(`   expected skipped polygons: ${ok ? 'OK' : 'FAIL'}`); bad = !ok; }
      console.log(`   ${fmt}: ${path.basename(dest)} ${bad ? 'FAIL ' + st : ''}`);
      if (bad) failures++;
      await page.waitForTimeout(1500);
    }
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log('failures:', failures);
})();
