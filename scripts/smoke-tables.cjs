// Excel/CSV input and XLSX output (incl. Indonesian pages). Needs samples from make-kml-shp-samples.py plus lokasi.xlsx/points.csv made below.
// Usage: LOCAL_GDAL=1 npm run build && node scripts/smoke-tables.cjs
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const http = require('http'); const fs = require('fs'); const path = require('path'); const dist = path.resolve('dist');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dist, p); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(8899);
const cases = [
 ['/id/excel-ke-kml/', 'lokasi.xlsx', ['kml', 'shp', 'xlsx']],
 ['/excel-to-kml/', 'points.csv', ['kmz']],
 ['/excel-to-kml/', 'nocoords.csv', null, /No longitude/],
 ['/id/excel-ke-kml/', 'old.xls', null, /\.xls/],
 ['/kml-to-excel/', 'trails.kml', ['xlsx']],
 ['/id/kml-ke-kmz/', 'trails.kmz', ['kmz']],
 ['/gdb-to-csv/', path.join(__dirname, '../public/examples/survey.lpk'), ['xlsx']],
];
(async () => { const b = await chromium.launch(); let fails = 0; fs.mkdirSync(require('os').tmpdir() + '/xl_out', { recursive: true });
 for (const [i, [u, f, fmts, err]] of cases.entries()) {
  const ctx = await b.newContext({ acceptDownloads: true }); const pg = await ctx.newPage(); pg.on('pageerror', (e) => { console.log('pageerror', e.message); fails++; });
  await pg.goto('http://localhost:8899' + u); await pg.setInputFiles('#file', path.isAbsolute(f) ? f : path.join(process.argv[2] || 'samples/kmlshp', f));
  await pg.waitForFunction(() => document.querySelectorAll('#layers input').length > 0 || /error/.test(document.querySelector('#status').className), null, { timeout: 120000 });
  await pg.waitForFunction(() => !/busy/.test(document.querySelector('#status').className)); await pg.waitForTimeout(1500);
  const st = await pg.textContent('#status');
  if (err) { const ok = err.test(st) || /xls/.test(st); console.log(i, f, 'expected error', ok ? 'OK' : 'FAIL', st.slice(0, 140)); if (!ok) fails++; await ctx.close(); continue; }
  console.log(i, u, f, '|', (await pg.$$eval('#layers tr', (t) => t.map((x) => x.innerText.replace(/\s+/g, ' ')))).join(' | '));
  await pg.$$eval('#layers input[type=checkbox]', (cs) => cs.forEach((c) => { c.checked = true; }));
  for (const fmt of fmts) { await pg.selectOption('#format', fmt);
   const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 120000 }), pg.click('#export')]); const dest = `${require('os').tmpdir()}/xl_out/${i}_${fmt}_${dl.suggestedFilename()}`; await dl.saveAs(dest);
   await pg.waitForFunction(() => !/busy/.test(document.querySelector('#status').className)); const s2 = await pg.textContent('#status'); const bad = /error/.test(await pg.getAttribute('#status', 'class'));
   console.log('   ', fmt, path.basename(dest), bad ? 'FAIL ' + s2 : s2.slice(0, 90)); if (bad) fails++; await pg.waitForTimeout(1000); }
  await ctx.close(); }
 await b.close(); server.close(); console.log('failures:', fails); })();
