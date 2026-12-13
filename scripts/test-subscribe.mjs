// Unit test for functions/api/subscribe.js with a fake D1 database (no network). Usage: node scripts/test-subscribe.mjs
import { onRequestPost } from '../functions/api/subscribe.js';
const log = [];
const DB = { prepare(sql) { return { _b: [], bind(...a) { this._b = a; return this; }, async run() { log.push([sql.split(' ').slice(0,3).join(' '), this._b]); return { meta: { changes: /INSERT OR IGNORE/.test(sql) ? (globalThis.dup ? 0 : 1) : 0 } }; } }; } };
const req = (body, origin='https://geounpack.com', url='https://geounpack.com/api/subscribe') => new Request(url, { method: 'POST', headers: { origin }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const r = async (...a) => (await onRequestPost({ request: req(...a), env: { DB } })).status;
let f = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) f++; };
log.length=0; ok(await r({ email: ' A@B.Co ', p: '/kml-to-shapefile/', lang: 'en', website: '' }) === 204 && log.length === 3 && log[1][1][0] === 'a@b.co' && log[2][1].join() === `${new Date().toISOString().slice(0,10)},geounpack.com,/kml-to-shapefile/,subscribe_ok,en`, 'valid -> stored + counted (no email in count)');
log.length=0; ok(await r({ email: 'bad', p: '/' }) === 400 && log.length === 0, 'invalid -> 400');
log.length=0; ok(await r({ email: 'x'.repeat(250) + '@b.co' }) === 400, 'too long -> 400');
log.length=0; ok(await r({ email: 'a@b.co', website: 'spam' }) === 204 && log.length === 0, 'honeypot ignored');
log.length=0; ok(await r({ email: 'a@b.co' }, 'https://evil.com') === 204 && log.length === 0, 'foreign origin ignored');
log.length=0; ok(await r({ email: 'a@b.co' }, 'http://localhost:8788', 'http://localhost:8788/api/subscribe') === 204 && log.length === 3 && log[1][1][1] === 'local', 'localhost to itself ok');
log.length=0; ok(await r({ email: 'a@b.co' }, 'http://localhost:8788') === 204 && log.length === 0, 'localhost origin to live site ignored');
log.length=0; ok(await r('{bad json') === 400, 'bad json -> 400');
globalThis.dup = true; log.length=0; ok(await r({ email: 'a@b.co' }) === 204 && log.length === 2, 'duplicate not counted');
console.log('failures:', f); process.exit(f ? 1 : 0);
