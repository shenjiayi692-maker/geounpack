// Several files converted in one go. Needs samples/kmlshp (scripts/make-kml-shp-samples.py) and samples/gj.
// Usage: LOCAL_GDAL=1 npm run build && node scripts/smoke-batch.cjs dist samples
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os');
const fflate = require(path.resolve(__dirname, '../node_modules/fflate'));
const dist = path.resolve(process.argv[2] || 'dist'); const samples = path.resolve(process.argv[3] || 'samples');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' };
let failures = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} ${info}`); if (!ok) failures++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'batch-'));
const kml = (i) => `<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>d</name><Placemark><name>plot ${i}</name><Polygon><outerBoundaryIs><LinearRing><coordinates>${i / 10},0 ${i / 10},1 ${i / 10 + 0.05},1 ${i / 10},0</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>`;
const many = [];
for (let i = 1; i <= 60; i++) { const f = path.join(tmp, `Plot (${i}).kml`); fs.writeFileSync(f, i === 7 ? 'this is not kml' : kml(i)); many.push(f); }
const S = (p) => path.join(samples, p);
const mixed = [S('kmlshp/trails.kml'), S('kmlshp/hike.gpx'), S('gj/mixed.geojson'), S('kmlshp/shp/roads.shp'), S('kmlshp/shp/roads.shx'), S('kmlshp/shp/roads.dbf'), S('kmlshp/shp/roads.prj'), path.resolve(__dirname, '../public/examples/survey.lpk'), path.resolve(__dirname, '../public/examples/sample-points.csv')];
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const open = async (url, files) => {
    const page = await ctx.newPage();
    page.on('pageerror', (e) => check('page error', false, e.message));
    await page.route(/openstreetmap/, (r) => r.abort());
    await page.goto(base + url);
    if (files) await page.setInputFiles('#file', files);
    return page;
  };
  const idle = (page) => page.waitForFunction(() => { const s = document.querySelector('#status'); return s.textContent && !s.className.includes('busy'); }, null, { timeout: 240000 });
  const status = (page) => page.textContent('#status');
  const run = async (page, fmt) => {
    if (fmt) await page.selectOption('#format', fmt);
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 240000 }), page.click('#batch-convert')]);
    await idle(page);
    return { name: d.suggestedFilename(), zip: fflate.unzipSync(new Uint8Array(fs.readFileSync(await d.path()))) };
  };

  // 1. sixty KMLs, one of them damaged
  let page = await open('/kml-to-shapefile/?notrack=1', many);
  check('lists 60 files', await page.$$eval('.batch-list li', (l) => l.length) === 60, await status(page));
  check('layer table hidden', await page.$eval('#result', (e) => e.hidden));
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-ready.png` });
  let r = await run(page);
  const shps = Object.keys(r.zip).filter((k) => k.endsWith('.shp'));
  check('59 shapefiles', shps.length === 59 && r.name === 'geounpack_shp_59_files.zip', `${shps.length} ${r.name} ${shps[0]}`);
  check('each has .shx .dbf .prj', shps.every((s) => ['shx', 'dbf', 'prj'].every((e) => r.zip[s.replace(/shp$/, e)])));
  check('named after the file', shps.includes('Plot_12/Plot_12.shp'));
  check('list shows the failed file', await page.$eval('.batch-list .failed', (li) => { const u = li.parentElement.getBoundingClientRect(), r = li.getBoundingClientRect(); return r.top >= u.top && r.bottom <= u.bottom; }));
  check('damaged file named', /Files with results: 59\/60/.test(await status(page)) && /valid KML/.test(await page.textContent('.batch-list .failed')), await status(page));
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-done.png` });
  // same files again in another format
  r = await run(page, 'geojson');
  // since 2026-12-29 a partly converted batch also holds conversion-report.txt
  check('report in the ZIP', !!r.zip['conversion-report.txt']);
  const gj = Object.keys(r.zip).filter((k) => k !== 'conversion-report.txt');
  check('GeoJSON: flat files', gj.length === 59 && gj.includes('Plot (12).geojson') && JSON.parse(new TextDecoder().decode(r.zip['Plot (12).geojson'])).features[0].properties.name === 'plot 12', gj[0]);
  // a single file afterwards goes back to the normal view
  await page.setInputFiles('#file', S('kmlshp/trails.kml'));
  await page.waitForSelector('#layers input'); await idle(page);
  check('single file view is back', !(await page.$('.batch')) && !(await page.$eval('#result', (e) => e.hidden)));
  check('tip about several files', /all at once/.test(await page.textContent('.pro-line')));
  await page.close();

  // 2. different kinds of files together
  page = await open('/?notrack=1', mixed);
  check('mixed: 6 items (shapefile parts are one)', await page.$$eval('.batch-list li', (l) => l.length) === 6);
  r = await run(page, 'gpkg');
  const g = Object.keys(r.zip);
  check('mixed to GeoPackage', /all 6 files converted/.test(await status(page)) && g.includes('roads.gpkg') && g.includes('sample-points.gpkg') && g.some((k) => k.startsWith('survey/')), `${await status(page)} ${g.join(' ')}`);
  r = await run(page, 'gpx');
  check('GPX: polygons skipped and said so', /polygons skipped/.test(await page.textContent('.batch-list')), Object.keys(r.zip).join(' '));
  r = await run(page, 'xlsx');
  check('Excel', Object.keys(r.zip).filter((k) => k.endsWith('.xlsx')).length >= 6);
  r = await run(page, 'kmz');
  check('KMZ holds doc.kml', !!fflate.unzipSync(r.zip['roads.kmz'])['doc.kml']);
  await page.close();

  // 3. stop half way keeps what is done
  page = await open('/kml-to-shapefile/?notrack=1', many);
  const dl = page.waitForEvent('download', { timeout: 240000 });
  await page.click('#batch-convert');
  await page.waitForFunction(() => document.querySelectorAll('.batch-list .done').length >= 5, null, { timeout: 120000 });
  await page.click('#batch-convert');
  const d = await dl; await idle(page);
  const part = Object.keys(fflate.unzipSync(new Uint8Array(fs.readFileSync(await d.path())))).filter((k) => k.endsWith('.shp')).length;
  check('stop keeps finished files', part >= 5 && part < 59 && /stopped before the end/.test(await status(page)), `${part} ${await status(page)}`);
  await page.close();

  // 4. opening another file while a batch runs
  page = await open('/kml-to-shapefile/?notrack=1', many);
  await page.click('#batch-convert');
  await page.waitForFunction(() => document.querySelectorAll('.batch-list .done').length >= 2, null, { timeout: 120000 });
  await page.setInputFiles('#file', S('kmlshp/trails.kml'));
  await page.waitForSelector('#layers input', { timeout: 60000 }); await page.waitForTimeout(1500); await idle(page);
  check('new file replaces a running batch', !(await page.$('.batch')) && /trails\.kml|Showing/.test(await status(page)) && await page.$eval('#format', (e) => !e.disabled), await status(page));
  await page.close();

  // 5. loose shapefile parts alone behave as before; a stray .prj next to one KML does not make a batch
  page = await open('/shapefile-to-kml/?notrack=1', mixed.slice(3, 7));
  await page.waitForSelector('#layers input'); check('shapefile parts: normal view', !(await page.$('.batch'))); await page.close();
  page = await open('/kml-to-shapefile/?notrack=1', [mixed[0], mixed[6]]);
  await page.waitForSelector('#layers input'); check('KML + stray .prj: normal view', !(await page.$('.batch'))); await page.close();

  // 5b. a folder of KMLs dropped on the page is a batch; a dropped .gdb folder is still one source
  const dropFolder = (p, name, files) => p.evaluate(({ name: n, files: fs_ }) => {
    const mk = (fn, txt) => ({ isFile: true, isDirectory: false, name: fn, file: (ok) => ok(new File([txt], fn)) });
    let sent = false;
    const dir = { isFile: false, isDirectory: true, name: n, createReader: () => ({ readEntries: (ok) => { const out = sent ? [] : fs_.map(([a, b]) => mk(a, b)); sent = true; ok(out); } }) };
    const e = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'dataTransfer', { value: { types: ['Files'], files: [], items: [{ kind: 'file', webkitGetAsEntry: () => dir }] } });
    document.querySelector('#drop').dispatchEvent(e);
  }, { name, files });
  page = await open('/kml-to-shapefile/?notrack=1');
  await dropFolder(page, 'plots', [['a.kml', kml(1)], ['b.kml', kml(2)], ['notes.txt', 'x'], ['.DS_Store', 'x']]);
  await page.waitForSelector('.batch-list li'); check('folder of KMLs is a batch of 2', await page.$$eval('.batch-list li', (l) => l.length) === 2);
  check('folder batch converts', Object.keys((await run(page)).zip).filter((k) => k.endsWith('.shp')).length === 2); await page.close();
  page = await open('/kml-to-shapefile/?notrack=1');
  await dropFolder(page, 'x.gdb', [['a00000001.gdbtable', 'x'], ['a00000001.gdbtablx', 'x']]);
  await idle(page); await page.waitForTimeout(500); await idle(page); check('.gdb folder is not a batch', !(await page.$('.batch')), (await status(page)).slice(0, 80)); await page.close();

  // 6. too much at once
  const big = [1, 2, 3].map((i) => { const f = path.join(tmp, `big${i}.kml`); fs.closeSync(fs.openSync(f, 'w')); fs.truncateSync(f, 110e6); return f; });
  page = await open('/kml-to-shapefile/?notrack=1', big); await idle(page);
  check('over the batch limit', /limit for one batch is 300 MB/.test(await status(page)) && !(await page.$('.batch')), await status(page)); await page.close();

  // 7. Indonesian
  page = await open('/id/?notrack=1', many.slice(0, 8));
  const before = await page.$eval('.tool', (e) => e.innerText);
  r = await run(page);
  const after = `${before}\n${await page.$eval('.tool', (e) => e.innerText)}`;
  check('Indonesian: no English left', !/files selected|Convert all|One \.zip|Done|Not converted|converted\.|Converting/.test(after), await status(page));
  await page.close();

  console.log('failures:', failures);
  await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(failures ? 1 : 0);
});
