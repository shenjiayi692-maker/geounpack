// Optional email box after an export (EMAIL_CAPTURE in scripts/build.mjs). Builds the site twice by itself:
// flag ON (box appears after a successful export, payload to /api/subscribe, thank-you line, never again after
// success or dismissal, Indonesian text, ?notrack sends nothing, keyboard use, no horizontal scroll at 320px,
// privacy section) and flag OFF (box never appears, nothing is posted, no privacy section).
// /api/subscribe is intercepted with page.route: no real network. Leaves dist/ as a normal flag-OFF build.
// Usage: NODE_PATH=$(npm root -g) node scripts/smoke-email.cjs   (PORT=… if 8833 is busy)
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const { execFileSync } = require('child_process');
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..'); const dist = path.join(root, 'dist');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const PORT = +process.env.PORT || 8833;
const BASE = `http://localhost:${PORT}`;
const build = (on) => execFileSync(process.execPath, [path.join(root, 'scripts/build.mjs')], { cwd: root, env: { ...process.env, LOCAL_GDAL: '1', EMAIL_CAPTURE: on ? '1' : '0' }, stdio: 'inherit' });
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dist, p); if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });

let fails = 0;
const check = (ok, what, extra) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}${extra ? ' ' + extra : ''}`); if (!ok) fails++; };

// open the page's own sample file and export it; returns the page
async function exportSample(ctx, url, viewport) {
  const pg = await ctx.newPage();
  if (viewport) await pg.setViewportSize(viewport);
  pg.on('pageerror', (e) => { console.log('  pageerror', e.message); fails++; });
  await pg.goto(BASE + url);
  await pg.click('.sample .btn-sample, #try-survey');
  await pg.waitForFunction(() => document.querySelectorAll('#layers input').length > 0 || /error/.test(document.querySelector('#status').className), null, { timeout: 120000 });
  await pg.waitForFunction(() => !/busy/.test(document.querySelector('#status').className));
  if (await pg.$('.email-capture')) check(false, 'box is not there before an export');
  await pg.selectOption('#format', 'geojson');
  await Promise.all([pg.waitForEvent('download', { timeout: 120000 }), pg.click('#export')]);
  await pg.waitForFunction(() => !document.querySelector('#export').disabled);
  return pg;
}
const noOverflow = (pg) => pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

(async () => {
  const browser = await chromium.launch();
  server.listen(PORT);

  console.log('\n== flag ON');
  build(true);
  {
    // 1. English page, keyboard: Tab from the export button to the email field, invalid address, then a real one
    const ctx = await browser.newContext({ acceptDownloads: true });
    const posts = [];
    await ctx.route('**/api/subscribe', async (route) => { posts.push(route.request().postDataJSON()); await route.fulfill({ status: 204 }); });
    const pg = await exportSample(ctx, '/kml-to-shapefile/');
    check(!!(await pg.$('.email-capture form, form.email-capture')), 'box appears after a successful export');
    const label = await pg.textContent('.ec-label');
    check(label === 'Get one email when batch conversion or new formats launch (optional)', 'English label', JSON.stringify(label));
    check((await pg.getAttribute('.ec-privacy', 'href')) === '/privacy/#email', 'privacy link');
    await pg.focus('#export'); await pg.keyboard.press('Tab');
    check((await pg.evaluate(() => document.activeElement.id)) === 'ec-email', 'Tab from the export button reaches the email field');
    await pg.keyboard.type('not-an-email'); await pg.keyboard.press('Enter');
    await pg.waitForTimeout(300);
    check(posts.length === 0 && /check the email/.test(await pg.textContent('.ec-msg')), 'invalid address: message, nothing sent');
    await pg.fill('#ec-email', '  Someone@Example.COM ');
    await pg.keyboard.press('Enter');
    await pg.waitForSelector('.ec-thanks');
    const sent = posts[0] || {};
    check(posts.length === 1 && sent.email === 'someone@example.com' && sent.p === '/kml-to-shapefile/' && sent.lang === 'en' && sent.website === '' && Object.keys(sent).length === 4, 'payload', JSON.stringify(sent));
    check((await pg.textContent('.ec-thanks')) === "Thanks! We'll email you when it launches.", 'thank-you line');
    check(!(await pg.$('#ec-email')), 'form replaced by the thank-you line');
    check((await pg.evaluate(() => localStorage.getItem('gu_email_capture'))) === 'done', 'success remembered');
    await pg.close();
    const again = await exportSample(ctx, '/kml-to-shapefile/');
    await again.waitForTimeout(500);
    check(!(await again.$('.email-capture')), 'not shown again after success');
    await ctx.close();
  }
  {
    // 2. dismiss with the × button; server error keeps the form with a message
    const ctx = await browser.newContext({ acceptDownloads: true });
    let calls = 0;
    await ctx.route('**/api/subscribe', (route) => { calls++; return route.fulfill({ status: 500 }); });
    const pg = await exportSample(ctx, '/gdb-to-kml/');
    await pg.fill('#ec-email', 'a@b.co'); await pg.click('.ec-send');
    await pg.waitForFunction(() => document.querySelector('.ec-msg').textContent.length > 0);
    check(calls === 1 && /try again later/.test(await pg.textContent('.ec-msg')) && !(await pg.isDisabled('.ec-send')), 'server error: message, button usable again');
    // a second export does not add a second box
    await pg.waitForTimeout(1500);
    await Promise.all([pg.waitForEvent('download', { timeout: 120000 }), pg.click('#export')]);
    await pg.waitForFunction(() => !document.querySelector('#export').disabled);
    check((await pg.$$('.email-capture')).length === 1, 'one box after two exports');
    await pg.click('.ec-close');
    check(!(await pg.$('.email-capture')), 'dismissed with ×');
    check((await pg.evaluate(() => localStorage.getItem('gu_email_capture'))) === 'dismissed', 'dismissal remembered');
    await pg.close();
    const again = await exportSample(ctx, '/gdb-to-kml/');
    await again.waitForTimeout(500);
    check(!(await again.$('.email-capture')), 'not shown again after dismissal');
    await ctx.close();
  }
  {
    // 3. Indonesian page at 320px: Indonesian words, lang id, no horizontal scroll
    const ctx = await browser.newContext({ acceptDownloads: true });
    const posts = [];
    await ctx.route('**/api/subscribe', async (route) => { posts.push(route.request().postDataJSON()); await route.fulfill({ status: 204 }); });
    const pg = await exportSample(ctx, '/id/kmz-ke-shp/', { width: 320, height: 760 });
    check(/opsional/.test(await pg.textContent('.ec-label')) && (await pg.textContent('.ec-send')) === 'Beri tahu saya' && (await pg.textContent('.ec-privacy')) === 'Privasi', 'Indonesian words');
    check(await noOverflow(pg), 'no horizontal scroll at 320px (Indonesian)');
    const box = await pg.$eval('.email-capture', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: window.innerWidth }; });
    check(box.l >= 0 && box.r <= box.w, 'box inside the screen at 320px', JSON.stringify(box));
    await pg.fill('#ec-email', 'pengguna@contoh.id'); await pg.click('.ec-send');
    await pg.waitForSelector('.ec-thanks');
    check(posts[0] && posts[0].lang === 'id' && posts[0].p === '/id/kmz-ke-shp/', 'Indonesian payload', JSON.stringify(posts[0]));
    check(/^Terima kasih/.test(await pg.textContent('.ec-thanks')), 'Indonesian thank-you line');
    await ctx.close();
  }
  {
    // 4. English at 320px, and ?notrack: whole flow, nothing sent
    const ctx = await browser.newContext({ acceptDownloads: true });
    let calls = 0;
    await ctx.route('**/api/subscribe', (route) => { calls++; return route.fulfill({ status: 204 }); });
    const pg = await exportSample(ctx, '/lpk-to-shapefile/?notrack=1', { width: 320, height: 760 });
    check(await noOverflow(pg), 'no horizontal scroll at 320px (English)');
    await pg.fill('#ec-email', 'test@example.com'); await pg.click('.ec-send');
    await pg.waitForSelector('.ec-thanks');
    check(calls === 0, '?notrack: thank-you shown, nothing sent');
    await ctx.close();
  }
  {
    const ctx = await browser.newContext(); const pg = await ctx.newPage();
    await pg.goto(BASE + '/privacy/');
    const t = await pg.evaluate(() => document.getElementById('email')?.textContent);
    check(t === 'Email (optional)', 'privacy page has the Email (optional) section');
    await ctx.close();
  }

  console.log('\n== flag OFF');
  build(false);
  {
    const ctx = await browser.newContext({ acceptDownloads: true });
    let calls = 0;
    await ctx.route('**/api/subscribe', (route) => { calls++; return route.fulfill({ status: 204 }); });
    for (const u of ['/kml-to-shapefile/', '/id/kmz-ke-shp/']) {
      const pg = await exportSample(ctx, u);
      await pg.waitForTimeout(1000);
      check(!(await pg.$('.email-capture')) && !(await pg.evaluate(() => typeof showEmailCapture)).includes('function'), `no box after export on ${u}`);
      await pg.close();
    }
    check(calls === 0, 'nothing posted');
    const pg = await ctx.newPage(); await pg.goto(BASE + '/privacy/');
    check(!(await pg.$('#email')), 'privacy page has no email section');
    check(!fs.readFileSync(path.join(dist, 'app.js'), 'utf8').includes('subscribe') && !fs.readFileSync(path.join(dist, 'styles.css'), 'utf8').includes('email-capture'), 'built app.js / styles.css contain no email code');
    await ctx.close();
  }

  await browser.close(); server.close();
  console.log(`\nfailures: ${fails}`); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); try { build(false); } catch (_) { /* ignore */ } process.exit(1); });
