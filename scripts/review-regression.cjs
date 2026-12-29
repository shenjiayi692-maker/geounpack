// Run from the repository root after a production build (GeoUnpack: LOCAL_GDAL=1).
// Use a local Chrome install with CHROME_CHANNEL=chrome, or Playwright Chromium.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const site = path.basename(process.cwd());
const before = !!process.env.BASELINE;
const root = path.resolve(process.env.BASELINE || 'dist');
const snapshots = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
    const events = [];
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => console.error(e.message));
    await page.route('**/*', async route => {
      const req = route.request(), url = new URL(req.url());
      if (url.hostname !== 'test.invalid') return route.abort();
      if (url.pathname === '/api/e') {
        events.push(JSON.parse(req.postData()));
        return route.fulfill({ status: 204 });
      }
      const file = path.resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({ path: file });
    });
    const shot = async selector => {
      if (!snapshots) return;
      await page.locator(selector).evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.screenshot({ path: path.join(snapshots, site + (before ? '-before.png' : '-after.png')) });
    };
    const fixture = (name, text) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text) });
    await page.goto('https://test.invalid/');
    const mixed = '<kml xmlns="http://www.opengis.net/kml/2.2"><Document><Folder><name>point</name><Placemark><name>p</name><Point><coordinates>0,0</coordinates></Point></Placemark></Folder><Folder><name>poly</name><Placemark><name>a</name><Polygon><outerBoundaryIs><LinearRing><coordinates>0,0 0,1 1,1 0,0</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Folder></Document></kml>';
    const gdb = fixture('survey-gdb.zip', fs.readFileSync('public/examples/survey-gdb.zip'));
    await page.selectOption('#format', 'gpx');
    const run = async files => {
      await page.setInputFiles('#file', files);
      const download = page.waitForEvent('download');
      await page.getByText('Convert all & download', { exact: true }).click();
      return await download;
    };
    const zip = await run([fixture('mixed.kml', mixed), gdb]);
    await shot('#status');
    if (!before) {
      assert.match(await page.innerText('#status'), /Partial conversion.*3\/4.*Skipped: 1/);
      const report = require('fflate').unzipSync(fs.readFileSync(await zip.path()))['conversion-report.txt'];
      assert.match(new TextDecoder().decode(report), /poly: polygons skipped/);
      assert.ok(events.findIndex(e => e.e === 'batch_selected') < events.findIndex(e => e.e === 'open_ok'));
      assert.ok(events.some(e => e.e === 'export_ok' && e.d.endsWith(':partial')));
      await run([fixture('survey.lpk', fs.readFileSync('public/examples/survey.lpk')), gdb]);
      assert.match(await page.innerText('#status'), /all 2 files converted/);
      await page.setInputFiles('#file', [fixture('survey.lpk', fs.readFileSync('public/examples/survey.lpk')), gdb]);
      const stopped = page.waitForEvent('download');
      await page.getByText('Convert all & download', { exact: true }).evaluate(button => {
        button.click();
        button.click(); // stop after the file already being processed
      });
      const stoppedZip = require('fflate').unzipSync(fs.readFileSync(await (await stopped).path()));
      assert.match(new TextDecoder().decode(stoppedZip['conversion-report.txt']), /Not processed:\nsurvey-gdb.zip/);
      assert.match(await page.innerText('#status'), /stopped before the end/);
      const polygon = mixed.replace(/<Folder>.*?<\/Folder>/, '');
      await page.setInputFiles('#file', [fixture('a.kml', polygon), fixture('b.kml', polygon)]);
      await page.getByText('Convert all & download', { exact: true }).click();
      await page.waitForSelector('#status.error');
      assert.match(await page.innerText('#status'), /KML or GeoJSON/);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    console.log(site, before ? 'baseline' : 'regression passed', events.map(e => e.e + '/' + e.d));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
