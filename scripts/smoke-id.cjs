// Indonesian pages (/id/): UI text, status messages, KMZ->SHP export, translated errors, no horizontal scroll at 390px.
// Usage: LOCAL_GDAL=1 npm run build && node scripts/smoke-id.cjs samples/kmlshp
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const http = require('http'); const fs = require('fs'); const path = require('path'); const dist = path.resolve('dist');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' };
const PORT = +process.env.PORT || 8855; // PORT=… when another copy is already running
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dist, p); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(PORT);
const S = path.resolve(process.argv[2] || 'samples/kmlshp');
(async () => { const b = await chromium.launch(); let fails = 0;
  const pg = await b.newPage({ viewport: { width: 390, height: 800 }, acceptDownloads: true }); pg.on('pageerror', (e) => { console.log('pageerror', e.message); fails++; });
  for (const u of ['/id/', '/id/kmz-ke-shp/', '/id/shp-ke-kml/']) { await pg.goto('http://localhost:' + PORT + u); const r = await pg.evaluate(() => ({ over: document.documentElement.scrollWidth > window.innerWidth, t: document.title, btn: document.querySelector('.btn-choose').innerText, fmt: document.querySelector('#format').value })); console.log(u, JSON.stringify(r)); if (r.over) fails++; }
  await pg.goto('http://localhost:' + PORT + '/id/kmz-ke-shp/'); await pg.setInputFiles('#file', S + '/trails.kmz');
  await pg.waitForFunction(() => document.querySelectorAll('#layers input').length > 0, null, { timeout: 120000 }); await pg.waitForTimeout(2500);
  console.log('status:', await pg.textContent('#status')); console.log('extra:', await pg.textContent('.status.extra'));
  console.log('layers:', (await pg.$$eval('#layers tr', (t) => t.map((x) => x.innerText.replace(/\s+/g, ' ')))).join(' | '));
  await pg.$$eval('#layers input[type=checkbox]', (cs) => cs.forEach((c) => { c.checked = true; }));
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 120000 }), pg.click('#export')]); await dl.saveAs(path.join(require('os').tmpdir(), 'id_out.zip'));
  await pg.waitForFunction(() => !/busy/.test(document.querySelector('#status').className)); console.log('done:', await pg.textContent('#status'));
  await pg.goto('http://localhost:' + PORT + '/id/shp-ke-kml/'); await pg.setInputFiles('#file', S + '/shp/roads.shp');
  // a lone .shp opens since 2026-12-05 (.shx/.dbf rebuilt, with a note)
  await pg.waitForFunction(() => document.querySelectorAll('#layers input').length > 0 || /error/.test(document.querySelector('#status').className), null, { timeout: 60000 }); await pg.waitForTimeout(1500);
  const loneErr = /error/.test(await pg.getAttribute('#status', 'class')); if (loneErr) fails++;
  console.log('lone .shp:', loneErr ? 'FAIL' : 'OK', await pg.textContent('#status'), '|', (await pg.$$eval('.status.extra', (ps) => ps.map((p) => p.textContent))).join(' '));
  await b.close(); server.close(); console.log('failures:', fails); })();
