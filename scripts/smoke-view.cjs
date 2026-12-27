// Checks the anonymous "view" count: what each kind of visit sends to /api/e, and that ?notrack sends nothing.
// Run after a build: node scripts/smoke-view.cjs   (PORT=… to change the port)
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const http = require('http'); const fs = require('fs'); const path = require('path'); const dist = path.resolve('dist');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const PORT = +process.env.PORT || 8861;
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dist, p); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(PORT);
(async () => {
  const b = await chromium.launch(); let fails = 0; const base = 'http://localhost:' + PORT;
  const visit = async (url, referer) => {
    const pg = await b.newPage(); const sent = [];
    await pg.route('**/api/e', (r) => { try { sent.push(JSON.parse(r.request().postData())); } catch (_) { sent.push(null); } r.fulfill({ status: 204, body: '' }); });
    await pg.goto(base + url, referer ? { referer } : {}); await pg.waitForTimeout(700);
    if (referer === 'internal') { await pg.click('a[href="/lpk-viewer/"]'); await pg.waitForTimeout(700); }
    await pg.close(); return sent.filter((x) => x && x.e === 'view');
  };
  const check = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); console.log(ok ? 'ok  ' : 'FAIL', name, JSON.stringify(got)); if (!ok) fails++; };
  check('direct', (await visit('/lpk-to-shapefile/')).map((x) => [x.d, x.p]), [['direct', '/lpk-to-shapefile/']]);
  check('referrer host only', (await visit('/', 'https://www.google.com/search?q=secret+words')).map((x) => x.d), ['google.com']);
  check('utm', (await visit('/?utm_source=newsletter')).map((x) => x.d), ['utm:newsletter']);
  check('notrack', await visit('/?notrack=1'), []);
  check('prose pages are not counted (no app.js there)', await visit('/about/'), []);
  console.log('failures:', fails); await b.close(); server.close(); process.exit(fails ? 1 : 0);
})();
