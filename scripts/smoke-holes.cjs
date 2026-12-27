// Polygons keep their holes and 3D arcs keep their shapes in every text format.
// Usage: node scripts/make-holes-sample.mjs samples/holes && LOCAL_GDAL=1 npm run build && node scripts/smoke-holes.cjs dist samples/holes_gdb.zip
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const fflate = require(path.resolve(__dirname, '../node_modules/fflate'));
const dist = path.resolve(process.argv[2] || 'dist'); const sample = path.resolve(process.argv[3] || 'samples/holes_gdb.zip');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' };
let failures = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} ${info}`); if (!ok) failures++; };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ acceptDownloads: true })).newPage();
  page.on('pageerror', (e) => check('page error', false, e.message));
  await page.route(/openstreetmap/, (r) => r.abort());
  await page.goto(`${base}/gdb-to-shapefile/?notrack=1`);
  await page.setInputFiles('#file', sample);
  const idle = () => page.waitForFunction(() => { const s = document.querySelector('#status'); return s.textContent && !s.className.includes('busy'); }, null, { timeout: 120000 });
  await page.waitForSelector('#layers input'); await idle();
  check('two layers', await page.$$eval('#layers tr', (r) => r.length) === 2);
  await page.$$eval('#layers input', (b) => b.forEach((c) => { c.checked = true; }));
  const get = async (fmt) => {
    await page.selectOption('#format', fmt);
    const [d] = await Promise.all([page.waitForEvent('download'), page.click('#export')]);
    await idle();
    return { zip: fflate.unzipSync(new Uint8Array(fs.readFileSync(await d.path()))), status: await page.textContent('#status') };
  };
  const text = (z, re) => new TextDecoder().decode(z[Object.keys(z).find((k) => re.test(k))]);
  const gj = await get('geojson');
  const lakes = JSON.parse(text(gj.zip, /Lakes.*geojson$/)); const arcs = JSON.parse(text(gj.zip, /ArcParcels.*geojson$/));
  const holes = lakes.features.map((f) => f.geometry.coordinates.reduce((n, p) => n + p.length - 1, 0));
  const parts = lakes.features.map((f) => f.geometry.coordinates.length);
  check('GeoJSON holes', holes.join() === '1,1,0', holes.join()); check('GeoJSON parts', parts.join() === '1,2,1', parts.join());
  check('GeoJSON 3D arcs not empty', arcs.features.length === 2 && arcs.features.every((f) => f.geometry), JSON.stringify(arcs.features.map((f) => f.geometry && f.geometry.type)));
  check('arc became many points', arcs.features[0].geometry?.coordinates[0][0].length > 20, String(arcs.features[0].geometry?.coordinates[0][0].length));
  check('note about arcs', /arcs were converted to line segments/.test(gj.status));
  const kml = await get('kml');
  check('KML holes', (text(kml.zip, /Lakes.*kml$/).match(/<innerBoundaryIs>/g) || []).length === 2);
  check('KML 3D arcs not empty', (text(kml.zip, /ArcParcels.*kml$/).match(/<outerBoundaryIs>/g) || []).length === 2);
  const csv = await get('csv');
  check('CSV holes', (text(csv.zip, /Lakes.*csv$/).match(/\),\s*\(\d/g) || []).length >= 2);
  const shp = await get('shp');
  const recs = (() => { const b = shp.zip[Object.keys(shp.zip).find((k) => /Lakes.*shp$/.test(k))]; const v = new DataView(b.buffer, b.byteOffset, b.byteLength); const out = []; let o = 100; while (o + 8 < b.length) { out.push(v.getInt32(o + 8 + 36, true)); o += 8 + v.getInt32(o + 4, false) * 2; } return out; })();
  check('SHP ring counts', recs.join() === '2,3,1', recs.join());
  // first record = square with one hole: in a shapefile the outer ring runs clockwise and the hole counter-clockwise
  const ringDirs = (() => { const b = shp.zip[Object.keys(shp.zip).find((k) => /Lakes.*shp$/.test(k))]; const v = new DataView(b.buffer, b.byteOffset, b.byteLength); const c = 108; const nr = v.getInt32(c + 36, true), np = v.getInt32(c + 40, true); const st = Array.from({ length: nr }, (_, i) => v.getInt32(c + 44 + 4 * i, true)).concat(np); const p0 = c + 44 + 4 * nr; const xy = (i) => [v.getFloat64(p0 + 16 * i, true), v.getFloat64(p0 + 16 * i + 8, true)]; return st.slice(0, -1).map((s, r) => { let a = 0; for (let i = s; i < st[r + 1] - 1; i++) { const [x0, y0] = xy(i), [x1, y1] = xy(i + 1); a += x0 * y1 - x1 * y0; } return a < 0 ? 'outer' : 'hole'; }).sort().join(); })();
  check('SHP hole is written as a hole', ringDirs === 'hole,outer', ringDirs);
  console.log('failures:', failures);
  await browser.close(); server.close(); process.exit(failures ? 1 : 0);
});
