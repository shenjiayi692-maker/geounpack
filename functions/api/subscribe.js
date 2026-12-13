// Optional "notify me" email list (Cloudflare Pages Function + D1, same binding "DB" as e.js).
// The form is only on the pages when EMAIL_CAPTURE is true in scripts/build.mjs.
// Stores the email address, the site, the page it was given on, the page language and the date, in the
// table "subscribers". Nothing else (no name, IP address or cookie). The address is never logged, echoed
// back or written anywhere else; the anonymous count "subscribe_ok" holds only the page and its language.
const SITES = ['geounpack.com'];
// local test servers (wrangler pages dev) may only post to themselves
const LOCAL = ['localhost', '127.0.0.1'];
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/;
const clean = (s, max) => String(s || '').toLowerCase().replace(/[^a-z0-9_.:/-]+/g, '').slice(0, max);
const noContent = () => new Response(null, { status: 204 });

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).hostname.replace(/^www\./, '');
  // only requests made by our own pages
  const origin = request.headers.get('origin') || request.headers.get('referer') || '';
  let fromHost = '';
  try { fromHost = new URL(origin).hostname.replace(/^www\./, ''); } catch (_) { /* ignore */ }
  if (!(SITES.includes(host) || LOCAL.includes(host)) || fromHost !== host || !env.DB) return noContent();
  let body;
  try { body = JSON.parse(await request.text()); } catch (_) { return new Response(null, { status: 400 }); }
  if (!body || typeof body !== 'object') return new Response(null, { status: 400 });
  // honeypot: a field people never see; bots that fill every field are ignored without saying so
  if (body.website) return noContent();
  const email = String(body.email || '').trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return new Response(null, { status: 400 });
  const page = clean(body.p, 60) || '/';
  const lang = body.lang === 'id' ? 'id' : 'en';
  const site = SITES.includes(host) ? host : 'local';
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, site TEXT, page TEXT, lang TEXT, created TEXT)').run();
  const r = await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email, site, page, lang, created) VALUES (?, ?, ?, ?, ?)')
    .bind(email, site, page, lang, new Date().toISOString().slice(0, 10)).run();
  // count new sign-ups only (the same address again changes nothing)
  if (r && r.meta && r.meta.changes) {
    const day = new Date().toISOString().slice(0, 10);
    await env.DB.prepare(
      'INSERT INTO counts (day, site, page, event, detail, n) VALUES (?, ?, ?, ?, ?, 1) ' +
      'ON CONFLICT (day, site, page, event, detail) DO UPDATE SET n = n + 1'
    ).bind(day, site, page, 'subscribe_ok', lang).run();
  }
  return noContent();
}
