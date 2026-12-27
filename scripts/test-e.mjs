// Unit test for functions/api/e.js with a fake D1 database (no network). Usage: node scripts/test-e.mjs
import { onRequestPost } from '../functions/api/e.js';
const log = [];
const DB = { prepare() { return { _b: [], bind(...a) { this._b = a; return this; }, async run() { log.push(this._b); return {}; } }; } };
const UA = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  googlebot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/131.0.6778.204 Safari/537.36',
  bingbot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36',
  inspect: 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0;)',
  headless: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
};
const r = async (body, ua, origin = 'https://geounpack.com') => { log.length = 0; await onRequestPost({ request: new Request('https://geounpack.com/api/e', { method: 'POST', headers: { origin, 'user-agent': ua }, body: JSON.stringify(body) }), env: { DB } }); return log.map((b) => b.slice(2).join(',')); };
let f = 0; const ok = (got, want, m) => { const c = JSON.stringify(got) === JSON.stringify(want); console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : JSON.stringify(got)); if (!c) f++; };
ok(await r({ e: 'view', d: 'google.com', p: '/kml-to-shapefile/' }, UA.chrome), ['/kml-to-shapefile/,view,google.com'], 'person on Chrome: view with source');
ok(await r({ e: 'view', d: 'direct', p: '/' }, UA.safari), ['/,view,direct'], 'person on iPhone Safari');
ok(await r({ e: 'open_ok', d: 'mpk:1-10mb', p: '/mpk-viewer/' }, UA.chrome), ['/mpk-viewer/,open_ok,mpk:1-10mb'], 'person: other events still counted');
ok(await r({ e: 'view', d: 'direct', p: '/gdb-to-kml/' }, UA.googlebot), ['/gdb-to-kml/,view,bot'], 'Googlebot: view counted as bot');
ok(await r({ e: 'view', d: 'direct', p: '/' }, UA.bingbot), ['/,view,bot'], 'Bingbot: view counted as bot');
ok(await r({ e: 'view', d: 'direct', p: '/' }, UA.inspect), ['/,view,bot'], 'Search Console live test: bot');
ok(await r({ e: 'view', d: 'direct', p: '/' }, UA.headless), ['/,view,bot'], 'headless browser: bot');
ok(await r({ e: 'open_ok', d: 'sample', p: '/' }, UA.googlebot), [], 'bot: other events dropped');
ok(await r({ e: 'view', d: 'direct', p: '/' }, ''), ['/,view,bot'], 'no user agent: bot');
ok(await r({ e: 'view', d: 'direct', p: '/' }, UA.chrome, 'https://evil.com'), [], 'foreign origin ignored');
console.log('failures:', f); process.exit(f ? 1 : 0);
