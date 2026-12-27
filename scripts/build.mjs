// Static site generator for GeoUnpack: renders every converter page from src/pages.json
// and copies the WebAssembly libraries into dist/vendor.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOINDEX = process.env.NOINDEX === '1'; // preview deployments: keep out of search engines
const SITE = (process.env.SITE_URL || 'https://geounpack.com').replace(/\/$/, '');
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pages = JSON.parse(fs.readFileSync(path.join(src, 'pages.json'), 'utf8'));
const tpl = fs.readFileSync(path.join(src, 'template.html'), 'utf8');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'vendor'), { recursive: true });

// vendor files
const nm = path.join(root, 'node_modules');
const vendor = [
  ['7z-wasm/7zz.umd.js', '7zz.umd.js'],
  ['7z-wasm/7zz.wasm', '7zz.wasm'],
  ['leaflet/dist/leaflet.js', 'leaflet.js'],
  ['leaflet/dist/leaflet.css', 'leaflet.css'],
  ['fflate/umd/index.js', 'fflate.js'],
  ['@tmcw/togeojson/dist/togeojson.umd.js', 'togeojson.js'],
];
const LOCAL_GDAL = process.env.LOCAL_GDAL === '1';
if (LOCAL_GDAL) {
  // for offline testing only; these files are too big for Cloudflare Pages
  for (const f of ['gdal3.js', 'gdal3WebAssembly.wasm', 'gdal3WebAssembly.data']) vendor.push([`gdal3.js/dist/package/${f}`, f]);
}
for (const [from, to] of vendor) fs.copyFileSync(path.join(nm, from), path.join(dist, 'vendor', to));
fs.cpSync(path.join(nm, 'leaflet/dist/images'), path.join(dist, 'vendor/images'), { recursive: true });
for (const f of ['app.js', 'worker.js', 'styles.css']) fs.copyFileSync(path.join(src, f), path.join(dist, f));
// worker.js is cached for an hour (_headers): give its URL a content hash so a new app.js never talks to an old worker
const workerHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(src, 'worker.js'))).digest('hex').slice(0, 10);
const appJs = fs.readFileSync(path.join(dist, 'app.js'), 'utf8');
if (!appJs.includes("new Worker('/worker.js'")) throw new Error('build: worker URL not found in app.js');
let appOut = appJs.replace("new Worker('/worker.js'", `new Worker('/worker.js?v=${workerHash}'`);
// Optional "leave your email" line after a successful export (decided by Jiayi; launched 2026-12-13 at her
// request, before the 2027-01-09 page freeze ends). Off: the site is built exactly as without this feature.
// On since 2026-12-13. EMAIL_CAPTURE=1 / EMAIL_CAPTURE=0 in the environment force it on / off (tests).
// On: src/email-capture.js is pasted into app.js, src/email-capture.css is added to styles.css, and the
// privacy page gets its "Email (optional)" section. Addresses go to functions/api/subscribe.js (D1).
const EMAIL_CAPTURE = true;
const EMAIL_ON = process.env.EMAIL_CAPTURE === '0' ? false : (EMAIL_CAPTURE || process.env.EMAIL_CAPTURE === '1');
if (EMAIL_ON) {
  const ecAnchor = '  async function doExport() {';
  const ecHook = "      if (broken.length) addReportLink('layer', reportDetail, exportNote(failNote, 'error'));\n";
  if (!appOut.includes(ecAnchor) || !appOut.includes(ecHook)) throw new Error('build: email capture anchors not found in app.js');
  appOut = appOut.replace(ecAnchor, fs.readFileSync(path.join(src, 'email-capture.js'), 'utf8') + ecAnchor)
    .replace(ecHook, `${ecHook}      showEmailCapture();\n`);
  fs.appendFileSync(path.join(dist, 'styles.css'), fs.readFileSync(path.join(src, 'email-capture.css'), 'utf8'));
}
fs.writeFileSync(path.join(dist, 'app.js'), appOut);
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });

// Date the page content last really changed (per page: "updated" in pages.json / prose.json).
// Do not use the build date: a sitemap whose lastmod changes on every deploy gets ignored.
const CONTENT_UPDATED = '2026-11-13';
// Search results cut titles at about 60 characters: drop the brand suffix when it would not fit anyway.
const fitTitle = (t) => (t.length > 60 ? t.replace(/ \| GeoUnpack$/, '') : t);
// plain text with `code` spans
const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
function listItem(item) {
  if (typeof item === 'string') return rich(item);
  return `${rich(item.text)} <a href="${esc(item.href)}">${esc(item.label)}</a>`;
}
const OG_IMAGE = `${SITE}/og.png`;
const url = (slug) => `${SITE}/${slug ? slug + '/' : ''}`;
const nav = `<a href="/lpk-to-shapefile/">LPK</a><a href="/mpk-to-shapefile/">MPK</a><a href="/gdb-to-shapefile/">GDB</a><a href="/kml-to-shapefile/">KML</a><a href="/shapefile-to-kml/">SHP</a><a href="/#converters">All<span class="nav-wide"> converters</span></a>`;
const FROM_LABEL = { ANY: 'Esri file', LPK: 'LPK', LPKX: 'LPKX', MPK: 'MPK', MPKX: 'MPKX', GDB: 'GDB (.zip)', KML: 'KML / KMZ', KMZ: 'KMZ', SHP: 'Shapefile', GPX: 'GPX', XLSX: 'Excel / CSV' };
// what the drop box says it accepts (every page accepts every format; this just matches the page)
const DROP_META = { KML: '.kml .kmz', KMZ: '.kmz .kml', GPX: '.gpx', XLSX: '.xlsx .csv', SHP: '.shp + .shx + .dbf + .prj, or a .zip of them' };
const DROP_DEFAULT = '.lpk .lpkx .mpk .mpkx .gdb.zip';
// the home page takes every format, so its hint names the others too (the other "ANY" pages are about Esri packages)
const DROP_HOME = '.lpk .lpkx .mpk .mpkx .gdb.zip · also .kml .kmz .gpx .shp .csv .xlsx';
// Fazier "Launched on Fazier" footer badge. Off since 2026-12-12 (site review: a link and an image from a
// third party on every page, while the Fazier listing is not live yet). Fazier's free listing checks for
// the badge when "Verify Badge" is clicked: set this to true (and put the Fazier sentence back on the
// privacy page, see docs/TODO.md item 6) before doing that.
const FAZIER_BADGE = false;
const BADGE_HTML = FAZIER_BADGE
  ? '      <a class="badge-link" href="https://fazier.com" target="_blank" rel="noopener"><img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&amp;theme=light" width="120" alt="Launched on Fazier" loading="lazy"></a>\n'
  : '';
// The "Try a sample file" button (added by app.js, so its words are not indexed): the sample that fits
// what the page converts from. Files in public/examples/, written by scripts/make-samples.py
// (survey.lpk by scripts/make-lpk-example.py).
const SAMPLE_LPK = { url: '/examples/survey.lpk', name: 'survey.lpk' };
const SAMPLE = {
  ANY: SAMPLE_LPK, LPK: SAMPLE_LPK, LPKX: SAMPLE_LPK, MPK: SAMPLE_LPK, MPKX: SAMPLE_LPK,
  GDB: { url: '/examples/survey-gdb.zip', name: 'survey.gdb.zip' },
  KML: { url: '/examples/sample.kml', name: 'sample.kml' },
  KMZ: { url: '/examples/sample.kmz', name: 'sample.kmz' },
  SHP: { url: '/examples/sample-shapefile.zip', name: 'sample-shapefile.zip' },
  GPX: { url: '/examples/sample.gpx', name: 'sample.gpx' },
  XLSX: { url: '/examples/sample-points.csv', name: 'sample-points.csv' },
};

// ---- Indonesian pages (lang: "id"): template text in Indonesian. Page content comes from pages.json. ----
const ID_UI = [
  ['<html lang="en">', '<html lang="id">'],
  ['aria-label="Converters"', 'aria-label="Konverter"'],
  ['<label class="sr-only" for="format">Output format</label>', '<label class="sr-only" for="format">Format hasil</label>'],
  ['aria-label="Choose a file"', 'aria-label="Pilih file"'],
  ['<span class="btn-choose">Choose file</span>', '<span class="btn-choose">Pilih file</span>'],
  ['<span class="drop-hint">or drop it here</span>', '<span class="drop-hint">atau seret ke sini</span>'],
  [' · max 150 MB"></span>', ' · maks. 150 MB"></span>'],
  ['<span class="sr-only">Export</span>', '<span class="sr-only">Ekspor</span>'],
  ['<th>Layer</th><th>Type</th><th class="num">Features</th><th>CRS</th>', '<th>Layer</th><th>Jenis</th><th class="num">Objek</th><th>CRS</th>'],
  ['>Convert &amp; download</button>', '>Konversi &amp; unduh</button>'],
  ['<span class="actions-note">Selected layers are converted on this device.</span>', '<span class="actions-note">Layer yang Anda pilih akan dikonversi di perangkat ini.</span>'],
  ["A file that won't open? <a href=\"mailto:hello@geounpack.com?subject=%5BGeoUnpack%20feedback%5D%20File%20that%20does%20not%20open\">Tell us</a> and we'll look into it.", 'File tidak bisa dibuka? <a href="mailto:hello@geounpack.com?subject=%5BGeoUnpack%20feedback%5D%20File%20that%20does%20not%20open">Beri tahu kami</a> dan kami akan memeriksanya.'],
  ['<li data-t="Files stay on your device"></li>', '<li data-t="File tetap di perangkat Anda"></li>'],
  ['<li data-t="No sign-up"></li>', '<li data-t="Tanpa perlu mendaftar"></li>'],
  ['<li data-t="Free"></li>', '<li data-t="Gratis"></li>'],
  ['<h2>How to use it</h2>', '<h2>Cara menggunakan GeoUnpack</h2>'],
  ['<h2>Supported formats</h2>', '<h2>Format yang didukung</h2>'],
  ['<th>Format</th><th>What it is</th>', '<th>Format</th><th>Keterangan</th>'],
  ['<h2>FAQ</h2>', '<h2>Pertanyaan umum</h2>'],
  ['<h2>Other converters</h2>', '<h2>Konverter lain</h2>'],
  ['<p class="muted small" data-t="Open and convert Esri, KML and Shapefile data in your browser."></p>', '<p class="muted small" data-t="Buka dan konversi data Esri, KML, dan Shapefile di browser Anda."></p>'],
  ['<a href="/about/">About</a>', '<a href="/about/" hreflang="en">Tentang GeoUnpack (bahasa Inggris)</a>'],
  ['<a href="/privacy/">Privacy</a>', '<a href="/privacy/" hreflang="en">Privasi (bahasa Inggris)</a>'],
  ['<a href="/changelog/">Changelog</a>', '<a href="/changelog/" hreflang="en">Catatan pembaruan (bahasa Inggris)</a>'],
  ['<a href="/licenses/">Open-source licenses</a>', '<a href="/licenses/" hreflang="en">Lisensi sumber terbuka (bahasa Inggris)</a>'],
  ['GeoUnpack is an independent tool, not affiliated with or endorsed by Esri. ArcGIS, ArcMap and ArcGIS Pro are trademarks of Esri. <span data-t="Keep a copy of your original file and check converted data before relying on it."></span>', 'GeoUnpack dikembangkan secara independen, tanpa afiliasi atau dukungan dari Esri. ArcGIS, ArcMap, dan ArcGIS Pro adalah merek dagang Esri. <span data-t="Simpan salinan file asli Anda dan periksa data hasil konversi sebelum digunakan."></span>'],
];
// pages held back with noindex get no links from other pages' navigation or "Other converters" blocks
const NOINDEX_SLUGS = new Set(pages.filter((p) => p.noindex).map((p) => p.slug));
const indexable = (slug) => !NOINDEX_SLUGS.has(slug);
const ID_NAV = [['id', 'KML ke SHP'], ['id/kmz-ke-shp', 'KMZ ke SHP'], ['id/shp-ke-kml', 'SHP ke KML'], ['id/kml-ke-kmz', 'KML ke KMZ'], ['id/kml-ke-excel', 'KML ke Excel'], ['id/excel-ke-kml', 'Excel ke KML'], ['id/shp-polygon-oss', 'SHP untuk OSS']]
  .filter(([slug]) => indexable(slug)).map(([slug, label]) => `<a href="/${slug}/">${label}</a>`).join('');
// English page -> its Indonesian version (from "alt" in pages.json)
const ID_OF = Object.fromEntries(pages.filter((p) => p.lang === 'id' && p.alt).map((p) => [p.alt, p.slug]));
const FROM_LABEL_ID = { KML: 'KML / KMZ', KMZ: 'KMZ', SHP: 'Shapefile' };
const DROP_META_ID = { XLSX: '.xlsx .csv (kolom bujur & lintang)', SHP: '.shp + .shx + .dbf + .prj, atau .zip berisi semuanya' };

// "Other converters": every page, grouped by category (PLAYBOOK 5: list all entries by category)
const CATEGORIES = [
  ['Esri layer and map packages (LPK, MPK)', (o) => /^(LPKX?|MPKX?)$/.test(o.from) || /^open-lpk/.test(o.slug)],
  ['File geodatabase (GDB)', (o) => o.from === 'GDB' && !/not-a-valid/.test(o.slug)],
  ['KML and KMZ', (o) => (o.from === 'KML' || o.from === 'KMZ') && !/excel/.test(o.slug)],
  ['Shapefile', (o) => o.from === 'SHP'],
  ['GPX', (o) => o.from === 'GPX'],
  ['Excel and CSV', (o) => o.from === 'XLSX' || /excel/.test(o.slug)],
  ['Fix an error message', (o) => /error|not-a-valid|invalid/.test(o.slug)],
  ['More', () => true],
];
// Each English page links only to its own group (plus a group with too few pages of its own borrows the
// nearest one) and at most 3 hub pages; the full grouped list is only on the home page (哥飞 SEO tips 10-11:
// less sitewide boilerplate). No links to noindex pages, and no Indonesian labels on English pages
// (the top bar has an "ID" link where an Indonesian version exists).
const FALLBACK_GROUP = { GPX: 'KML and KMZ', 'Shapefile': 'KML and KMZ', 'Excel and CSV': 'KML and KMZ', More: 'Esri layer and map packages (LPK, MPK)' };
const HUBS = [['', 'All converters'], ['lpk-to-shapefile'], ['kml-to-shapefile']];
const linkLabel = (o) => o.h1.replace(/ Converter$/, '');
function groupsOf() {
  const left = pages.filter((o) => o.slug && o.lang !== 'id' && indexable(o.slug));
  const groups = [];
  for (const [title, test] of CATEGORIES) {
    const items = left.filter((o) => !o._grouped && test(o));
    items.forEach((o) => { o._grouped = true; });
    if (items.length) groups.push([title, items]);
  }
  left.forEach((o) => { delete o._grouped; });
  return groups;
}
const GROUPS = groupsOf();
// a page belongs to the first category whose test it passes (same rule as groupsOf)
const groupOfPage = (page) => CATEGORIES.find(([, test]) => test(page))[0];
function relatedGroups(current) {
  if (!current) {
    return GROUPS.map(([title, items]) => `<h3 class="linkgroup">${esc(title)}</h3><div class="linkgrid">${items.map((o) => `<a href="/${o.slug}/">${esc(linkLabel(o))}</a>`).join('')}</div>`).join('\n');
  }
  const page = pages.find((o) => o.slug === current);
  const own = groupOfPage(page);
  let items = (GROUPS.find(([t]) => t === own)?.[1] || []).filter((o) => o.slug !== current);
  if (items.length < 2 && FALLBACK_GROUP[own]) items = items.concat(GROUPS.find(([t]) => t === FALLBACK_GROUP[own])[1].filter((o) => o.slug !== current));
  const links = items.map((o) => [o.slug, linkLabel(o)]);
  for (const [slug, label] of HUBS) {
    if (slug === current || links.some(([s]) => s === slug)) continue;
    links.push([slug, label || linkLabel(pages.find((o) => o.slug === slug))]);
  }
  const grid = (ls) => `<div class="linkgrid">${ls.map(([slug, label]) => `<a href="/${slug ? slug + '/' : ''}">${esc(label)}</a>`).join('')}</div>`;
  // second direction (2027-01 UI batch): other source formats that convert to the same target
  const target = (current.match(/-to-([a-z]+)$/) || [])[1];
  const toSame = target ? GROUPS.flatMap(([, its]) => its).filter((o) => o.slug !== current && o.slug.endsWith(`-to-${target}`) && !links.some(([s]) => s === o.slug)) : [];
  if (!toSame.length) return grid(links);
  return `<h3 class="linkgroup">${esc(RELATED_SHORT[own] || own)}</h3>${grid(links)}
<h3 class="linkgroup">Other formats to ${esc(TARGET_NAME[target] || target.toUpperCase())}</h3>${grid(toSame.map((o) => [o.slug, linkLabel(o)]))}`;
}
const TARGET_NAME = { shapefile: 'Shapefile', geojson: 'GeoJSON' };
const RELATED_SHORT = { 'Esri layer and map packages (LPK, MPK)': 'More LPK and MPK tools', 'File geodatabase (GDB)': 'More GDB conversions', 'KML and KMZ': 'More KML and KMZ conversions', Shapefile: 'More Shapefile tools', GPX: 'More GPX and KML conversions' };

// "Supported formats": the full table only on the home page; other pages show the rows for their own
// input and output (哥飞 SEO tip 10). Each page writes its own limits in its text.
const FORMAT_ROWS = {
  lpk: ['<code>.lpk</code> / <code>.lpkx</code>', 'ArcGIS layer package (ArcMap / ArcGIS Pro)', 'Paket layer ArcGIS (ArcMap / ArcGIS Pro)'],
  mpk: ['<code>.mpk</code> / <code>.mpkx</code>', 'ArcGIS map package (ArcMap / ArcGIS Pro)', 'Paket peta ArcGIS (ArcMap / ArcGIS Pro)'],
  gdb: ['<code>.gdb</code> (zipped)', 'File geodatabase folder, compressed to .zip', 'Folder file geodatabase (.gdb) yang dikemas dalam file .zip'],
  kml: ['<code>.kml</code> / <code>.kmz</code>', 'Google Earth / Google My Maps file (KMZ is zipped KML)', 'File KML atau KMZ dari Google Earth atau Google My Maps. KMZ adalah arsip ZIP yang berisi KML.'],
  gpx: ['<code>.gpx</code>', 'GPS file: waypoints, tracks and routes', 'File GPS: waypoint, track, dan rute'],
  xlsx: ['<code>.xlsx</code> / <code>.csv</code>', 'Table with longitude and latitude columns (or a WKT column)', 'Tabel dengan kolom bujur dan lintang (atau kolom WKT)'],
  geojson: ['<code>.geojson</code> / <code>.json</code>', 'GeoJSON file used by web maps (one file, coordinates in longitude/latitude unless it names another EPSG code)', 'File GeoJSON untuk peta web (satu file; koordinat bujur/lintang kecuali file menyebut kode EPSG lain)'],
  shp: ['<code>.shp</code> + <code>.shx</code> + <code>.dbf</code> (+ <code>.prj</code>)', 'Shapefile: select all its files together, or a .zip of them', 'Shapefile: pilih semua file penyusunnya sekaligus atau satu file .zip yang berisi semuanya'],
};
const ROWS_OF_FROM = { LPK: ['lpk'], LPKX: ['lpk'], MPK: ['mpk'], MPKX: ['mpk'], GDB: ['gdb'], KML: ['kml'], KMZ: ['kml'], SHP: ['shp'], GPX: ['gpx'], XLSX: ['xlsx'], ANY: ['lpk', 'mpk', 'gdb'] };
const ROWS_OF_OUTPUT = { shp: 'shp', kml: 'kml', kmz: 'kml', gpx: 'gpx', xlsx: 'xlsx', csv: 'xlsx' };
function formatRows(p) {
  if (!p.slug) return Object.keys(FORMAT_ROWS);
  const rows = [...(ROWS_OF_FROM[p.from] || ['lpk', 'mpk', 'gdb'])];
  if (/(^|-)lpk/.test(p.slug) && p.from === 'ANY') rows.splice(2, 1); // .lpk/.mpk error pages: no GDB row
  const out = ROWS_OF_OUTPUT[p.defaultFormat];
  if (out && p.from !== 'ANY' && !rows.includes(out)) rows.push(out); // ANY: general or error pages, no output row
  return rows.slice(0, 3);
}
function formatsSection(p, isId) {
  const rows = formatRows(p).map((k) => `<tr><td>${FORMAT_ROWS[k][0]}</td><td>${esc(FORMAT_ROWS[k][isId ? 2 : 1])}</td></tr>`).join('\n          ');
  const output = p.slug ? '' : '\n    <p class="muted">Output: Shapefile, GeoPackage, GeoJSON, KML, KMZ, CSV, Excel, GPX. Vector layers and tables only; raster and tile packages, KML ground overlays and styles are not converted.</p>';
  return `  <section id="formats">
    <h2>Supported formats</h2>
    <div class="table-wrap">
      <table class="spec">
        <thead><tr><th>Format</th><th>What it is</th></tr></thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>${output}
  </section>`;
}
// Home page directory (2027-01 UI batch): every indexable English page as category cards right under the
// intro, so inner pages are one click from the home page. Other pages get one footer row of links to
// these cards instead of the full list (keeps sitewide boilerplate small, 哥飞 SEO tips 10-11).
const CARD_MERGE = { GPX: 'GPX, Excel and CSV', 'Excel and CSV': 'GPX, Excel and CSV', More: 'Comparisons' };
const CARD_SHORT = { 'Esri layer and map packages (LPK, MPK)': 'Esri packages', 'File geodatabase (GDB)': 'GDB', 'KML and KMZ': 'KML & KMZ', 'GPX, Excel and CSV': 'GPX & CSV', 'Fix an error message': 'Error messages' };
const cardId = (t) => 'c-' + t.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CARDS = [];
for (const [title, items] of GROUPS) {
  const t = CARD_MERGE[title] || title;
  let c = CARDS.find((x) => x[0] === t);
  if (!c) CARDS.push((c = [t, []]));
  c[1].push(...items);
}
const DIRECTORY = `  <section class="directory" id="converters">
    <h2>All converters</h2>
    <div class="cards">${CARDS.map(([t, items]) => `<div class="card" id="${cardId(t)}"><h3>${esc(t)}</h3><ul>${items.map((o) => `<li><a href="/${o.slug}/">${esc(linkLabel(o))}</a></li>`).join('')}</ul></div>`).join('')}</div>
  </section>`;
const FOOT_CATS = `<div class="footer-cats">${CARDS.map(([t]) => `<a href="/#${cardId(t)}">${esc(CARD_SHORT[t] || t)}</a>`).join('')}</div>`;

// Breadcrumbs on English inner pages: Home > category card on the home page > this page
function crumbsOf(p) {
  if (!p.slug || p.lang === 'id') return null;
  const card = CARD_MERGE[groupOfPage(p)] || groupOfPage(p);
  const has = CARDS.some(([t]) => t === card);
  return [['Home', '/'], ...(has ? [[CARD_SHORT[card] || card, `/#${cardId(card)}`]] : []), [linkLabel(p), null]];
}
// links in prose pages to held-back (noindex) pages become plain text
const unlinkNoindex = (html) => html.replace(/<a href="\/([^"]*?)\/?"[^>]*>([\s\S]*?)<\/a>/g, (m, slug, text) => (NOINDEX_SLUGS.has(slug) ? text : m));

for (const p of pages) {
  const isId = p.lang === 'id';
  const faqHtml = p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
  const steps = p.steps.map((s) => `<li>${esc(s)}</li>`).join('');
  const related = isId
    ? `<div class="linkgrid">${pages.filter((o) => o.lang === 'id' && o.slug !== p.slug && indexable(o.slug)).map((o) => `<a href="/${o.slug}/">${esc(o.h1)}</a>`).join('')}${p.alt && indexable(p.alt)
      ? `<a href="/${p.alt}/" hreflang="en" lang="en">${esc(pages.find((o) => o.slug === p.alt).h1)} (English)</a>`
      : '<a href="/" hreflang="en">GeoUnpack (English): LPK, MPK, GDB, KML, GPX</a>'}</div>`
    : relatedGroups(p.slug);
  // hreflang pairs (English page <-> Indonesian page)
  const enSlug = isId ? p.alt : p.slug;
  const idSlug = isId ? p.slug : ID_OF[p.slug];
  const pairHeld = [enSlug, idSlug].some((sl) => pages.find((o) => o.slug === sl)?.noindex);
  const hreflang = enSlug != null && idSlug && !pairHeld ? `<link rel="alternate" hreflang="en" href="${url(enSlug)}"><link rel="alternate" hreflang="id" href="${url(idSlug)}"><link rel="alternate" hreflang="x-default" href="${url(enSlug)}">` : '';
  let compare = '';
  if (p.compare) {
    const [head, ...rows] = p.compare;
    compare = `<section><h2>Comparison</h2><div class="table-wrap"><table class="compare"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  const body = (p.body || []).map((s) => `<section><h2>${esc(s.h2)}</h2>${s.p.map((t) => `<p>${rich(t)}</p>`).join('')}${s.list ? `<ul>${s.list.map((t) => `<li>${listItem(t)}</li>`).join('')}</ul>` : ''}</section>`).join('\n  ');
  const crumbs = crumbsOf(p);
  const jsonld = JSON.stringify([
    {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'GeoUnpack',
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (web browser)',
      url: url(p.slug), description: p.description, image: OG_IMAGE,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@id': `${SITE}/#org` },
    },
    ...(p.slug ? [] : [
      { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: 'GeoUnpack', url: `${SITE}/`, logo: `${SITE}/logo-512.png`, email: 'hello@geounpack.com', sameAs: ['https://github.com/shenjiayi692-maker'] },
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'GeoUnpack', url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } },
    ]),
    ...(crumbs ? [{
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([l, h], i) => ({ '@type': 'ListItem', position: i + 1, name: l, item: h ? `${SITE}${h}` : url(p.slug) })),
    }] : []),
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org', '@type': 'HowTo', name: p.h1,
      step: p.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })),
    },
  ]).replace(/</g, '\\u003c');
  let html = tpl
    .replaceAll('{{title}}', esc(fitTitle(p.title)))
    .replace('{{ogimage}}', OG_IMAGE)
    .replace('{{example}}', p.slug === 'lpk-to-shapefile'
      ? '<div id="survey-example"><p><button type="button" id="try-survey">Try the two-layer example</button> · <a id="survey-download" href="/examples/survey.lpk" download>Download the two-layer survey example</a> (CC0)</p><p>Preview stations or routes and click a feature. In the Shapefile export, <code>inspection_label</code> becomes <code>inspection</code> and <code>inspection_status</code> becomes <code>inspecti_1</code>. This synthetic package models the embedded geodatabase only.</p></div>'
      : '')
    .replace('{{body}}', body)
    .replaceAll('{{description}}', esc(p.description))
    .replaceAll('{{canonical}}', url(p.slug))
    .replace('{{jsonld}}', jsonld)
        .replace('{{h1}}', esc(p.h1))
    .replace('{{subtitle}}', esc(p.subtitle || ''))
    .replace('{{dropMeta}}', esc((isId && DROP_META_ID[p.from]) || DROP_META[p.from] || (p.slug === '' ? DROP_HOME : DROP_DEFAULT)))
    .replace('{{badge}}', BADGE_HTML)
    .replace('{{fromLabel}}', esc((isId && FROM_LABEL_ID[p.from]) || FROM_LABEL[p.from] || 'LPK / MPK / GDB'))
    .replace('{{lead}}', esc(p.lead))
    .replace('{{steps}}', steps)
    .replace('{{compare}}', compare)
    .replace('{{faq}}', faqHtml)
    .replace('{{related}}', related)
    .replace('{{crumbs}}', crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([l, h]) => (h ? `<a href="${h}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`)).join('<span aria-hidden="true"> › </span>')}</nav>` : '')
    .replace('{{trustExtra}}', isId ? '' : '\n      <li data-t="GDAL 3.8.4 engine"></li>\n      <li data-t="Reads 12 file types, writes 8"></li>')
    .replace('{{directory}}', p.slug === '' ? DIRECTORY : '')
    .replace('{{footcats}}', isId ? '' : FOOT_CATS)
    .replace('{{formats}}', formatsSection(p, isId))
    .replace('{{defaultFormat}}', esc(p.defaultFormat))
    .replace('<meta name="viewport"', NOINDEX ? '<meta name="robots" content="noindex, nofollow">\n<meta name="viewport"' : p.noindex ? '<meta name="robots" content="noindex, follow">\n<meta name="viewport"' : '<meta name="viewport"')
    .replace('{{config}}', JSON.stringify({ defaultFormat: p.defaultFormat, localGdal: LOCAL_GDAL, ...(isId ? { lang: 'id' } : {}), sample: SAMPLE[p.from] || SAMPLE.ANY }));
  if (p.slug === '') html = html.replace(/\n  <section>\n    <h2>Other converters<\/h2>[\s\S]*?<\/section>/, '');
  if (hreflang) html = html.replace(/(<link rel="canonical" href="[^"]*">)/, `$1\n${hreflang}`);
  if (isId) {
    for (const [from, to] of ID_UI) {
      if (!html.includes(from)) throw new Error(`build: Indonesian UI string not found in template: ${from}`);
      html = html.replaceAll(from, to);
    }
    html = html.replace(/<nav class="topnav"([^>]*)>[\s\S]*?<\/nav>/, `<nav class="topnav"$1>${ID_NAV}<a href="/${p.alt || ''}${p.alt ? '/' : ''}" hreflang="en" lang="en">English</a></nav>`)
      .replaceAll('<a class="brand" href="/">', '<a class="brand" href="/id/">')
      .replace('<meta property="og:type" content="website">', '<meta property="og:type" content="website">\n<meta property="og:locale" content="id_ID">');
  } else if (idSlug && indexable(idSlug) && indexable(p.slug)) {
    html = html.replace(/(<nav class="topnav"[^>]*>[\s\S]*?)(<\/nav>)/, `$1<a href="/${idSlug}/" hreflang="id" lang="id" title="Bahasa Indonesia" aria-label="Bahasa Indonesia">ID</a>$2`);
  }
  const dir = path.join(dist, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// simple prose pages
const prose = JSON.parse(fs.readFileSync(path.join(src, 'prose.json'), 'utf8'));
// privacy page section for the optional email box (only when the box is on; see EMAIL_CAPTURE above)
const EMAIL_PRIVACY = '<h2 id="email">Email (optional)</h2><p>After a file has been converted, the page shows an optional box where you can leave your email address. Nothing is sent unless you type your address and press the button. If you do, we store only that email address (no name), together with the page you were on, its language and the date, in a database (Cloudflare D1) in our own Cloudflare account.</p><p>We use it only to send one-off notices when a paid version of GeoUnpack or new features (such as batch conversion or new formats) become available. We do not sell it or use it for anything else.</p><p>To unsubscribe, reply to any of those emails, or write to <a href="mailto:hello@geounpack.com">hello@geounpack.com</a>. To have your address deleted, write to the same address and we will delete it.</p>';
if (EMAIL_ON) {
  const privacy = prose.find((p) => p.slug === 'privacy');
  if (!privacy) throw new Error('build: privacy page not found in prose.json');
  privacy.html += EMAIL_PRIVACY;
}
for (const p of prose) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">${NOINDEX ? '<meta name="robots" content="noindex, nofollow">' : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} | GeoUnpack</title><meta name="description" content="${esc(p.description)}"><link rel="canonical" href="${url(p.slug)}">
<meta property="og:title" content="${esc(p.title)} | GeoUnpack"><meta property="og:description" content="${esc(p.description)}"><meta property="og:type" content="website"><meta property="og:url" content="${url(p.slug)}"><meta property="og:site_name" content="GeoUnpack"><meta property="og:image" content="${OG_IMAGE}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"></head><body>
<header class="topbar"><div class="wrap topbar-in"><a class="brand" href="/"><img src="/favicon.svg" alt="" width="22" height="22">GeoUnpack</a><nav class="topnav">${nav}</nav></div></header>
<main class="wrap prose"><h1>${esc(p.title)}</h1>${unlinkNoindex(p.html)}</main>
<footer class="footer"><div class="wrap footer-in"><div><a class="brand" href="/"><img src="/favicon.svg" alt="" width="20" height="20">GeoUnpack</a></div>
<div class="footer-links"><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/licenses/">Open-source licenses</a><a href="/changelog/">Changelog</a></div></div>
<div class="wrap"><p class="small muted legal">GeoUnpack is an independent tool, not affiliated with or endorsed by Esri.</p></div></footer></body></html>`;
  fs.mkdirSync(path.join(dist, p.slug), { recursive: true });
  fs.writeFileSync(path.join(dist, p.slug, 'index.html'), html);
}

// 404 page: without it Cloudflare Pages answers unknown URLs with the home page and status 200 ("soft 404")
fs.writeFileSync(path.join(dist, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | GeoUnpack</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"></head><body>
<header class="topbar"><div class="wrap topbar-in"><a class="brand" href="/"><img src="/favicon.svg" alt="" width="22" height="22">GeoUnpack</a><nav class="topnav">${nav}</nav></div></header>
<main class="wrap prose notfound"><h1>Page not found</h1><p>This page doesn't exist. The converter is on the <a href="/">home page</a>.</p>
<div class="linkgrid">${pages.filter((p) => p.slug && !p.noindex).map((p) => `<a href="/${p.slug}/">${esc(p.h1.replace(/ Converter$/, ''))}</a>`).join('')}</div></main></body></html>`);

// sitemap, robots, llms.txt
// pages held back with noindex stay out of the sitemap and llms.txt
const listed = pages.filter((p) => !p.noindex);
const all = [...listed, ...prose];
fs.writeFileSync(path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((p) => `  <url><loc>${url(p.slug)}</loc><lastmod>${p.updated || CONTENT_UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(dist, 'llms.txt'),
  `# GeoUnpack\n\n> Free browser-based tool to open and convert Esri ArcGIS layer packages (.lpk, .lpkx), map packages (.mpk, .mpkx) and zipped file geodatabases (.gdb), plus KML/KMZ, GPX and shapefiles, to Shapefile, GeoPackage, GeoJSON, KML, KMZ, CSV and GPX without ArcGIS. Conversion runs locally in the browser with GDAL compiled to WebAssembly; files are never uploaded.\n\n## Converters\n${listed.map((p) => `- [${p.h1}](${url(p.slug)}): ${p.description}`).join('\n')}\n\n## About\n- [About GeoUnpack](${url('about')}): who makes it, how it works, contact\n\n## Limits\n- Vector layers and tables only (no raster, tile or scene packages yet)\n- Files up to 150 MB\n`);

// Browsers keep app.js / styles.css / togeojson for a while: reference them with a content hash so every
// page always loads the matching files (an old app.js with a new page, or the reverse, breaks the tool).
const hashOf = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(dist, f))).digest('hex').slice(0, 10);
const assetRefs = { '/app.js"': `/app.js?v=${hashOf('app.js')}"`, '/styles.css"': `/styles.css?v=${hashOf('styles.css')}"` };
const htmlFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? htmlFiles(path.join(dir, e.name)) : e.name.endsWith('.html') ? [path.join(dir, e.name)] : []));
for (const f of htmlFiles(dist)) {
  let h = fs.readFileSync(f, 'utf8');
  for (const [from, to] of Object.entries(assetRefs)) h = h.replaceAll(`"${from}`, `"${to}`);
  fs.writeFileSync(f, h);
}

console.log(`Built ${pages.length + prose.length} pages into dist/ for ${SITE}${NOINDEX ? ' (noindex preview)' : ''}`);
