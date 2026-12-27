/* GeoUnpack conversion worker.
 * Runs entirely in the browser: 7-Zip (WebAssembly) unpacks the Esri package,
 * GDAL (WebAssembly) reads the file geodatabases / shapefiles and writes exports.
 * Nothing is uploaded anywhere.
 */
/* global importScripts, SevenZip, initGdalJs */
// GDAL's WebAssembly file (~28 MB) is larger than Cloudflare Pages' 25 MB per-file limit, so the
// unmodified npm package files are served from our own Cloudflare R2 bucket (cdn.geounpack.com),
// with the jsDelivr CDN as a backup if that fails. '?gdal=local' uses /vendor (offline testing).
const GDAL_SOURCES = new URL(self.location.href).searchParams.get('gdal') === 'local'
  ? ['/vendor']
  : ['https://cdn.geounpack.com/gdal3.js@2.8.1', 'https://cdn.jsdelivr.net/npm/gdal3.js@2.8.1/dist/package'];
importScripts('/vendor/7zz.umd.js');
let GDAL_BASE = '';
for (const base of GDAL_SOURCES) {
  try { importScripts(`${base}/gdal3.js`); GDAL_BASE = base; break; } catch (_) { /* try the next source */ }
}
if (!GDAL_BASE) throw new Error('Failed to load the conversion engine (importScripts)');

let gdal = null;
let sources = []; // [{id, path (in GDAL FS), label, dataset}]
let fileCounter = 0;

const post = (type, payload = {}) => self.postMessage({ type, ...payload });
const progress = (msg) => post('progress', { msg });

// One shared load: the page may warm the engine up (message "warm") before a file is chosen, and the
// first "open" must wait for that same load instead of starting a second one.
let gdalLoading = null;
function getGdal(quiet) {
  if (gdal) return Promise.resolve(gdal);
  if (!quiet) progress('Loading the conversion engine (about 11 MB, cached after the first time)…');
  if (!gdalLoading) {
    gdalLoading = initGdalJs({ path: GDAL_BASE, useWorker: false, errorHandler: onGdalError }).then((g) => { gdal = g; return g; });
    gdalLoading.catch(() => { gdalLoading = null; });
  }
  return gdalLoading;
}

/* Pick the newest copy when a package contains several versioned folders (v10/v108, p12/p20). */
function versionScore(path) {
  const parts = path.split('/');
  let best = -1;
  for (const p of parts) {
    const m = /^[vp](\d+)$/i.exec(p);
    if (m) best = Math.max(best, parseInt(m[1], 10));
  }
  return best;
}

// macOS adds __MACOSX/ copies, ._ AppleDouble files and .DS_Store when zipping: they are not data, and a
// __MACOSX/x.gdb folder of ._ files looks like a geodatabase to GDAL but crashes or fails it.
const isMacJunk = (name) => name === '__MACOSX' || name.startsWith('._') || name === '.DS_Store';

function walk(FS, dir, acc) {
  for (const name of FS.readdir(dir)) {
    if (name === '.' || name === '..' || isMacJunk(name)) continue;
    const p = `${dir}/${name}`;
    const st = FS.stat(p);
    if (FS.isDir(st.mode)) {
      if (name.toLowerCase().endsWith('.gdb')) acc.gdbs.push(p);
      else walk(FS, p, acc);
    } else if (name.toLowerCase().endsWith('.shp')) {
      acc.shps.push(p);
    } else if (/\.(gpkg|geojson|kml|gpx)$/i.test(name) && !/\/esriinfo\//i.test(p)) {
      acc.others.push(p);
    }
  }
  return acc;
}

function dedupe(paths) {
  // key = everything after the version folder (e.g. "usa.gdb"); keep the highest version
  const byKey = new Map();
  for (const p of paths) {
    const key = p.replace(/\/[vp]\d+\//i, '/').split('/').slice(-2).join('/');
    const prev = byKey.get(key);
    if (!prev || versionScore(p) > versionScore(prev)) byKey.set(key, p);
  }
  return [...byKey.values()].sort();
}

function copyTree(srcFS, src, dstFS, dst) {
  dstFS.mkdirTree(dst);
  for (const name of srcFS.readdir(src)) {
    if (name === '.' || name === '..' || isMacJunk(name)) continue;
    const s = `${src}/${name}`;
    const d = `${dst}/${name}`;
    if (srcFS.isDir(srcFS.stat(s).mode)) copyTree(srcFS, s, dstFS, d);
    else dstFS.writeFile(d, srcFS.readFile(s));
  }
}

function rmTree(FS, dir) {
  if (!FS.analyzePath(dir).exists) return;
  for (const name of FS.readdir(dir)) {
    if (name === '.' || name === '..') continue;
    const p = `${dir}/${name}`;
    if (FS.isDir(FS.stat(p).mode)) rmTree(FS, p); else FS.unlink(p);
  }
  FS.rmdir(dir);
}

async function resetSources(G) {
  // close anything previously opened and delete its copy in the engine's memory: converting many files
  // one after another must not pile them all up
  for (const s of sources) { try { G.close(s.dataset); } catch (_) { /* ignore */ } }
  sources = [];
  for (const dir of [`/input/f${fileCounter}`, `/input/t${fileCounter}`, `/loose/f${fileCounter}`]) {
    try { rmTree(G.Module.FS, dir); } catch (_) { /* still in use: leave it */ }
  }
  fileCounter += 1;
}

// GDAL's layer report crashes ("null function") on some geodatabases, seen with a city's .lpkx that carries
// 180+ attribute domains (user report 2026-12-26). Reading and converting the layers works, so in that case
// build the same list another way: names and counts from getInfo, and type, CRS and fields from a one-feature
// copy of each layer.
async function layerReport(G, ds) {
  try { return (await G.ogrinfo(ds, ['-json', '-so'])).layers || []; } catch (e) {
    if (!/null function|signature mismatch|RuntimeError|unreachable|out of bounds/i.test(String(e?.message || e))) throw e;
  }
  const info = await G.getInfo(ds);
  const out = [];
  for (const [i, L] of (info.layers || []).entries()) {
    const probe = `probe_${fileCounter}_${sources.length}_${i}`;
    let detail = {};
    try {
      const r = await G.ogr2ogr(ds, ['-f', 'FlatGeobuf', '-lco', 'SPATIAL_INDEX=NO', '-limit', '1', L.name], probe);
      const p = r.real || r.local;
      const copy = (await G.open(p)).datasets[0];
      detail = ((await G.ogrinfo(copy, ['-json', '-so'])).layers || [])[0] || {};
      G.close(copy);
      try { G.Module.FS.unlink(p); } catch (_) { /* ignore */ }
    } catch (_) { continue; /* this one layer is not readable: list the others */ }
    out.push({ ...detail, name: L.name, featureCount: L.featureCount });
  }
  if (!out.length) throw new Error('RuntimeError');
  return out;
}

// Opens one dataset already written to GDAL's file system and lists its layers.
function makeRegister(G, result) {
  let i = 0;
  const fn = async (gdalPath, label) => {
    const opened = await G.open(gdalPath);
    const ds = opened.datasets[0];
    if (!ds) throw new Error(`${label} could not be read. It may be damaged or incomplete.`);
    const report = await layerReport(G, ds);
    const id = `s${sources.length}`;
    sources.push({ id, path: gdalPath, label, dataset: ds, wgs84: /\.geojson$/i.test(gdalPath) });
    for (const L of report) {
      const gf = (L.geometryFields || [])[0];
      const crsId = gf?.coordinateSystem?.projjson?.id;
      result.push({
        source: id,
        sourceLabel: label,
        name: L.name,
        featureCount: L.featureCount ?? null,
        geometryType: gf ? gf.type : null,
        crs: crsId ? `${crsId.authority}:${crsId.code}` : (gf?.coordinateSystem?.projjson?.name || (gf ? null : null)),
        fields: (L.fields || []).map((f) => ({ name: f.name, type: f.type })),
      });
    }
  };
  fn.next = () => i++;
  fn.count = () => result.length;
  fn.mark = (from, extra) => { for (let k = from; k < result.length; k++) Object.assign(result[k], extra); };
  return fn;
}

// A .shx is only an index of the .shp: rebuild it from the .shp record headers.
function shpRecords(shp) {
  const v = new DataView(shp.buffer, shp.byteOffset, shp.byteLength);
  const recs = [];
  let off = 100;
  while (off + 8 <= shp.length) {
    const len = v.getInt32(off + 4, false) * 2; // content length in bytes
    if (len < 0 || off + 8 + len > shp.length) break;
    recs.push([off, len]);
    off += 8 + len;
  }
  return recs;
}
function buildShx(shp) {
  const recs = shpRecords(shp);
  const out = new Uint8Array(100 + 8 * recs.length);
  out.set(shp.subarray(0, 100));
  const v = new DataView(out.buffer);
  v.setInt32(24, out.length / 2, false); // file length in 16-bit words
  recs.forEach(([o, len], i) => { v.setInt32(100 + i * 8, o / 2, false); v.setInt32(104 + i * 8, len / 2, false); });
  return { bytes: out, count: recs.length };
}
// Without a .dbf there are no attributes; a minimal table with a record number lets GDAL read the shapes.
function buildDbf(count) {
  const width = 10;
  const headerLen = 32 + 32 + 1;
  const out = new Uint8Array(headerLen + count * (1 + width) + 1);
  const v = new DataView(out.buffer);
  const d = new Date();
  out[0] = 0x03; out[1] = d.getFullYear() - 1900; out[2] = d.getMonth() + 1; out[3] = d.getDate();
  v.setUint32(4, count, true); v.setUint16(8, headerLen, true); v.setUint16(10, 1 + width, true);
  const name = 'RECORD';
  for (let i = 0; i < name.length; i++) out[32 + i] = name.charCodeAt(i);
  out[32 + 11] = 0x4e; // 'N'
  out[32 + 16] = width;
  out[64] = 0x0d;
  for (let r = 0; r < count; r++) {
    const at = headerLen + r * (1 + width);
    out[at] = 0x20;
    const s = String(r + 1).padStart(width, ' ');
    for (let i = 0; i < width; i++) out[at + 1 + i] = s.charCodeAt(i);
  }
  out[out.length - 1] = 0x1a;
  return out;
}

// Copy every part of each shapefile (.shp .shx .dbf .prj .cpg …) next to each other and open it.
async function registerShapefiles(G, srcFS, shps, base, register) {
  for (const s of shps) {
    const dir = s.slice(0, s.lastIndexOf('/'));
    const stem = s.split('/').pop().replace(/\.shp$/i, '');
    const dstDir = `${base}/${register.next()}`;
    G.Module.FS.mkdirTree(dstDir);
    const parts = srcFS.readdir(dir).filter((n) => n.toLowerCase().startsWith(stem.toLowerCase() + '.'));
    const has = (ext) => parts.some((n) => n.toLowerCase() === `${stem.toLowerCase()}.${ext}`);
    for (const n of parts) G.Module.FS.writeFile(`${dstDir}/${n}`, srcFS.readFile(`${dir}/${n}`));
    const shpName = parts.find((n) => n.toLowerCase() === `${stem.toLowerCase()}.shp`) || `${stem}.shp`;
    const rebuilt = [];
    if (!has('shx') || !has('dbf')) {
      const built = buildShx(srcFS.readFile(`${dir}/${shpName}`));
      if (!built.count) throw new Error(`${stem}.shp has no shapes in it, or it is damaged. Select the .shp together with the .shx and .dbf files that have the same name, or put them all in one .zip.`);
      if (!has('shx')) { G.Module.FS.writeFile(`${dstDir}/${stem}.shx`, built.bytes); rebuilt.push('shx'); }
      if (!has('dbf')) { G.Module.FS.writeFile(`${dstDir}/${stem}.dbf`, buildDbf(built.count)); rebuilt.push('dbf'); }
    }
    const before = register.count();
    await register(`${dstDir}/${shpName}`, `${stem}.shp`);
    if (rebuilt.length) register.mark(before, { rebuilt });
  }
}

async function openFile(file) {
  const G = await getGdal();
  await resetSources(G);

  progress(`Unpacking ${file.name}…`);
  const done = new Set();
  const sz = await SevenZip({ locateFile: (f) => `/vendor/${f}`, print: () => {}, printErr: () => {} });
  const buf = new Uint8Array(await file.arrayBuffer());
  sz.FS.writeFile('/in.pkg', buf);
  let rc = 0;
  try { rc = sz.callMain(['x', '/in.pkg', '-o/out', '-y']); } catch (e) { rc = e?.status ?? 2; }
  if (rc && rc !== 0 && !sz.FS.analyzePath('/out').exists) {
    throw new Error("This file couldn't be unpacked. It may be damaged, incomplete, or not an Esri package. Try downloading it again.");
  }
  if (!sz.FS.analyzePath('/out').exists) sz.FS.mkdir('/out');

  // archives inside the archive (portal downloads often nest a .zip in a .zip): unpack up to two more levels
  for (let level = 0; level < 2; level++) {
    const inner = listFiles(sz.FS, '/out').filter((p) => /\.(zip|7z|lpkx?|mpkx?)$/i.test(p) && !done.has(p));
    if (!inner.length) break;
    for (const p of inner) {
      done.add(p);
      try { sz.callMain(['x', p, `-o${p}__unpacked`, '-y']); } catch (_) { /* a damaged inner archive is skipped */ }
    }
  }
  const found = walk(sz.FS, '/out', { gdbs: [], shps: [], others: [] });
  const gdbs = dedupe(found.gdbs);
  const shps = dedupe(found.shps);
  const others = found.others;
  if (!gdbs.length && !shps.length && !others.length) throw new Error(whyNoVector(listFiles(sz.FS, '/out')));

  progress('Reading layers…');
  const result = [];
  const base = `/input/f${fileCounter}`;
  const register = makeRegister(G, result);
  // one unreadable geodatabase must not cost the user the others
  let firstError = null;
  for (const g of gdbs) {
    const name = g.split('/').pop();
    const dst = `${base}/${register.next()}/${name}`;
    copyTree(sz.FS, g, G.Module.FS, dst);
    try { await register(dst, name); } catch (e) { firstError = firstError || e; }
  }
  if (firstError && !result.length && !shps.length && !others.length) throw firstError;
  await registerShapefiles(G, sz.FS, shps, base, register);
  for (const o of others) {
    const name = o.split('/').pop();
    const dst = `${base}/${register.next()}`;
    G.Module.FS.mkdirTree(dst);
    G.Module.FS.writeFile(`${dst}/${name}`, sz.FS.readFile(o));
    try { await register(`${dst}/${name}`, name); } catch (_) { /* not readable as vector data: skip it */ }
  }
  if (!result.length) throw new Error(whyNoVector(listFiles(sz.FS, '/out')));
  return result;
}

function listFiles(FS, dir, acc = []) {
  for (const name of FS.readdir(dir)) {
    if (name === '.' || name === '..' || isMacJunk(name)) continue;
    const p = `${dir}/${name}`;
    if (FS.isDir(FS.stat(p).mode)) listFiles(FS, p, acc); else acc.push(p);
  }
  return acc;
}

// Say what the package holds instead of only "nothing found", so people know what to do next.
function whyNoVector(paths) {
  const data = paths.filter((p) => !/\/esriinfo\//i.test(p));
  const has = (re) => data.some((p) => re.test(p));
  if (has(/\.(tpkx?|vtpk|bundlx?|pbf)$/i) || has(/\/(tile|_alllayers)\//i)) {
    return 'This is a tile package (map tiles, not editable features). Tile packages are not supported yet: GeoUnpack converts vector layers (points, lines, polygons) and tables.';
  }
  if (has(/\.(tiff?|img|jp2|sid|ecw|crf|mrf|dem|asc|bil|dt[0-2])$/i)) {
    return 'This package contains raster data (imagery or elevation), not vector layers. Raster packages are not supported yet: GeoUnpack converts points, lines, polygons and tables.';
  }
  if (has(/\.(lyrx?|mxd|mapx|aprx|pagx)$/i)) {
    return 'This package contains only the layer settings (symbology) and a link to data stored somewhere else, such as a server, an enterprise geodatabase or the sender\'s computer, not the data itself. Ask the sender to create the package again with the data included.';
  }
  return 'No geodatabase or shapefile was found inside this file. If it is a raster or tile package, it is not supported yet.';
}

// Several loose files picked together, e.g. roads.shp + roads.shx + roads.dbf + roads.prj.
async function openFiles(files) {
  const G = await getGdal();
  await resetSources(G);
  progress('Reading the files…');
  const dir = `/loose/f${fileCounter}`;
  G.Module.FS.mkdirTree(dir);
  for (const f of files) if (!isMacJunk(f.name)) G.Module.FS.writeFile(`${dir}/${f.name.replace(/[\\/]/g, '_')}`, new Uint8Array(await f.arrayBuffer()));
  const shps = G.Module.FS.readdir(dir).filter((n) => /\.shp$/i.test(n)).map((n) => `${dir}/${n}`);
  if (!shps.length) throw new Error('No .shp file was selected. Select the .shp file together with its .shx, .dbf and .prj files, or a .zip of them.');
  const result = [];
  const register = makeRegister(G, result);
  await registerShapefiles(G, G.Module.FS, shps, `/input/f${fileCounter}`, register);
  return result;
}

// KML/KMZ are converted to GeoJSON on the page (the KML reader in this GDAL build ignores
// ExtendedData attributes); each group of features becomes one layer.
async function openGeojsonLayers(layers) {
  const G = await getGdal();
  await resetSources(G);
  progress('Reading layers…');
  const result = [];
  const register = makeRegister(G, result);
  const base = `/input/f${fileCounter}`;
  for (const l of layers) {
    const dir = `${base}/${register.next()}`;
    G.Module.FS.mkdirTree(dir);
    const fname = `${safeName(l.name)}.geojson`;
    G.Module.FS.writeFile(`${dir}/${fname}`, new TextEncoder().encode(l.text));
    const before = result.length;
    await register(`${dir}/${fname}`, l.label || l.name);
    // GDAL names a GeoJSON layer after the file; show the readable name instead
    for (let k = before; k < result.length; k++) { result[k].displayName = l.name; result[k].crs = l.crs || 'EPSG:4326'; }
    // a GeoJSON that names another CRS must not be stamped as WGS 84 on export
    if (l.crs) sources[sources.length - 1].wgs84 = false;
  }
  return result;
}

const FORMATS = {
  geojson: { driver: 'GeoJSON', ext: 'geojson', args: ['-t_srs', 'EPSG:4326', '-lco', 'COORDINATE_PRECISION=6', '-nlt', 'PROMOTE_TO_MULTI'] },
  gpkg: { driver: 'GPKG', ext: 'gpkg', args: [] },
  shp: { driver: 'ESRI Shapefile', ext: 'shp', args: ['-dim', 'XY', '-nlt', 'PROMOTE_TO_MULTI', '-lco', 'ENCODING=UTF-8'] },
  kml: { driver: 'KML', ext: 'kml', args: ['-t_srs', 'EPSG:4326'] },
  csv: { driver: 'CSV', ext: 'csv', args: ['-lco', 'GEOMETRY=AS_WKT'] },
  xlsx: { driver: 'XLSX', ext: 'xlsx', args: [] },
  // GPX holds waypoints (points) and tracks (lines); extra attributes go into <extensions>
  gpx: { driver: 'GPX', ext: 'gpx', args: ['-t_srs', 'EPSG:4326', '-dsco', 'GPX_USE_EXTENSIONS=YES'] },
};

// True curves (arcs, common in parcel data) do not exist in GeoJSON and KML. This GDAL build turns 2D arcs into
// line segments, but for arcs with a Z value it writes the feature with an EMPTY geometry and only logs an error.
// The error handler counts those, and exportLayer then redoes the layer in 2D, where the conversion works.
let lostShapes = 0;
function onGdalError(msg) {
  if (/geometry type unsupported as a GeoJSON geometry|Export of geometry to KML failed/i.test(String(msg))) { lostShapes++; return; }
  console.error('gdal stderr: ' + msg);
}
const dropArg = (args, name) => args.filter((a, i, all) => a !== name && all[i - 1] !== name);

function safeName(s) { return String(s).replace(/[^\w.-]+/g, '_'); }

async function exportLayer({ source, layer, format, limit, hasGeometry, noCrs, where, outLayer, geometryType }) {
  const G = await getGdal();
  const src = sources.find((s) => s.id === source);
  if (!src) throw new Error('Source not found. Please open the file again.');
  const fmt = FORMATS[format];
  if (!fmt) throw new Error(`Unknown format ${format}`);
  if (format === 'xlsx') return exportXlsx({ G, src, layer, limit, hasGeometry, noCrs, geometryType, outLayer });
  let args = ['-f', fmt.driver, ...fmt.args];
  // spreadsheet sources: coordinates are longitude/latitude already; label them, don't reproject
  if (src.assumeWgs84) { args = args.filter((a, i, all) => a !== '-t_srs' && all[i - 1] !== '-t_srs'); args.push('-a_srs', 'EPSG:4326'); }
  // without a coordinate system GDAL cannot reproject: keep the coordinates as they are
  if (noCrs) args = args.filter((a, i, all) => a !== '-t_srs' && all[i - 1] !== '-t_srs');
  if (!hasGeometry && format === 'csv') args = ['-f', 'CSV'];
  const gt = String(geometryType || '');
  // KML/GPX points to CSV: longitude and latitude columns (X, Y) are what spreadsheets and map tools expect
  if (format === 'csv' && src.wgs84 && /point/i.test(gt)) args = ['-f', 'CSV', '-lco', 'GEOMETRY=AS_XY'];
  if (format === 'gpx') {
    if (/polygon/i.test(gt)) throw new Error('GPX can only hold points (waypoints) and lines (tracks), not polygons. Choose KML or GeoJSON for this layer.');
    if (/line/i.test(gt)) args.push('-nlt', 'MULTILINESTRING', '-lco', 'FORCE_GPX_TRACK=YES');
    else args.push('-explodecollections', '-nlt', 'POINT');
  }
  if (limit) args.push('-limit', String(limit));
  if (where) args.push('-where', where);
  // KML-derived layers: label the output plainly as WGS 84 (otherwise a 3D variant ends up in the .prj)
  if (src.wgs84 && !['kml', 'geojson', 'gpx'].includes(format)) args.push('-a_srs', 'EPSG:4326');
  if (src.nameField && (format === 'kml' || format === 'kmz')) args.push('-dsco', `NameField=${src.nameField}`);
  if (outLayer) args.push('-nln', outLayer);
  // no OGR_ORGANIZE_POLYGONS=SKIP here: it turned every hole into a filled polygon (found 2026-12-27)
  args.push(layer);
  const outName = safeName(outLayer || layer);
  progress(`Converting ${layer} to ${format.toUpperCase()}…`);
  let out;
  let flattened = false;
  lostShapes = 0;
  try {
    out = await G.ogr2ogr(src.dataset, args, outName);
    if (lostShapes && !args.includes('-dim')) {
      try { G.Module.FS.unlink(out.real || out.local); } catch (_) { /* ignore */ }
      const linear = [...dropArg(args.slice(0, -1), '-nlt'), '-dim', 'XY', '-nlt', 'CONVERT_TO_LINEAR', ...(format === 'geojson' ? ['-nlt', 'PROMOTE_TO_MULTI'] : [])];
      lostShapes = 0;
      out = await G.ogr2ogr(src.dataset, [...linear, layer], outName);
      flattened = true;
    }
  } catch (e) {
    if (format !== 'gpkg') throw e;
    // GeoPackage refuses two columns with the same alias (a legal thing in a geodatabase). Reading the layer
    // through SQL leaves the aliases out; names and values stay the same.
    try { G.Module.FS.unlink(`/output/${outName}.gpkg`); } catch (_) { /* nothing half-written */ }
    const plain = dropArg(args.slice(0, -1), '-nln');
    out = await G.ogr2ogr(src.dataset, [...plain, '-nln', outLayer || layer, '-sql', `SELECT * FROM "${String(layer).replace(/"/g, '\\"')}"`], outName);
  }
  const files = [];
  for (const f of out.all || [out]) {
    const bytes = G.Module.FS.readFile(f.real || f.local);
    files.push({ name: (f.local || f.real).split('/').pop(), bytes });
  }
  // clean up GDAL output to free memory
  try {
    for (const f of out.all || [out]) G.Module.FS.unlink(f.real || f.local);
    if (out.all && out.all.length > 1) G.Module.FS.rmdir(out.real || out.local);
  } catch (_) { /* ignore */ }
  return { files, ext: fmt.ext, layer: outName, flattened, lost: lostShapes };
}

// Excel: write a CSV with the geometry as columns (longitude/latitude for points, WKT text otherwise),
// then turn that CSV into an .xlsx sheet with the coordinate columns renamed.
async function exportXlsx({ G, src, layer, limit, hasGeometry, noCrs, geometryType, outLayer }) {
  const point = /point/i.test(String(geometryType || ''));
  let args = ['-f', 'CSV'];
  if (hasGeometry) {
    args.push('-lco', point ? 'GEOMETRY=AS_XY' : 'GEOMETRY=AS_WKT', '-dim', 'XY');
    if (!noCrs && !src.assumeWgs84) args.push('-t_srs', 'EPSG:4326');
    if (point) args.push('-explodecollections');
  }
  if (limit) args.push('-limit', String(limit));
  args.push(layer);
  const outName = safeName(outLayer || layer);
  progress(`Converting ${layer} to XLSX…`);
  const csv = await G.ogr2ogr(src.dataset, args, `${outName}_tmp`);
  const csvPath = csv.real || csv.local;
  const opened = await G.open(csvPath, ['AUTODETECT_TYPE=YES', 'KEEP_GEOM_COLUMNS=YES']);
  const ds = opened.datasets[0];
  const info = await G.ogrinfo(ds, ['-json', '-so']);
  const L = info.layers[0];
  const q = (n) => `"${String(n).replace(/"/g, '""')}"`;
  const names = (L.fields || []).map((f) => f.name);
  const rename = { X: 'longitude', Y: 'latitude', WKT: 'geometry_wkt' };
  // the WKT column takes the source geometry field's name (e.g. SHAPE): it is always the first column
  if (hasGeometry && !point && names.length) rename[names[0]] = 'geometry_wkt';
  const cols = names.filter((n) => !rename[n]).map(q)
    .concat(names.filter((n) => rename[n]).map((n) => `${q(n)} AS ${q(rename[n])}`));
  const sheet = outName.slice(0, 31);
  const sql = `SELECT ${cols.join(', ') || '*'} FROM ${q(L.name)}`;
  const out = await G.ogr2ogr(ds, ['-f', 'XLSX', '-sql', sql, '-nln', sheet], outName);
  const files = [];
  for (const f of out.all || [out]) files.push({ name: (f.local || f.real).split('/').pop(), bytes: G.Module.FS.readFile(f.real || f.local) });
  try {
    G.close(ds);
    for (const f of out.all || [out]) G.Module.FS.unlink(f.real || f.local);
    G.Module.FS.unlink(csvPath);
  } catch (_) { /* ignore */ }
  return { files, ext: 'xlsx', layer: outName };
}

// A table with coordinate columns (.csv or .xlsx): points from longitude/latitude columns, or shapes from a WKT column.
const COORD_OPTS = [
  'X_POSSIBLE_NAMES=longitude*,long,lon,lng,x,bujur*,lon_*,long_*',
  'Y_POSSIBLE_NAMES=latitude*,lat,y,lintang*,lat_*',
  'GEOM_POSSIBLE_NAMES=wkt,geometry*,geom',
  'KEEP_GEOM_COLUMNS=YES',
  'AUTODETECT_TYPE=YES',
];
async function openTable(file) {
  const G = await getGdal();
  await resetSources(G);
  progress('Reading the table…');
  const dir = `/input/t${fileCounter}`; // gdal3.js only opens paths under /input or /output
  G.Module.FS.mkdirTree(dir);
  const ext = file.name.split('.').pop().toLowerCase();
  const stem = safeName(file.name.replace(/\.[^.]+$/, '')) || 'table';
  const inPath = `${dir}/${stem}.${ext}`;
  G.Module.FS.writeFile(inPath, new Uint8Array(await file.arrayBuffer()));
  const csvPaths = [];
  if (ext === 'csv' || ext === 'txt') {
    csvPaths.push(inPath);
  } else {
    // .xlsx: write every sheet to CSV first, because only the CSV reader can build points from columns
    const opened = await G.open(inPath);
    const ds = opened.datasets[0];
    if (!ds) throw new Error(`${file.name} could not be read. It may be damaged, or not a real .xlsx file.`);
    const info = await G.ogrinfo(ds, ['-json', '-so']);
    for (const L of info.layers || []) {
      if (!L.featureCount) continue;
      const out = await G.ogr2ogr(ds, ['-f', 'CSV', L.name], `${stem}_${safeName(L.name)}`);
      const real = out.real || out.local;
      const dst = `${dir}/${(info.layers.length > 1 ? L.name : stem).replace(/[\\/]/g, '_')}.csv`;
      G.Module.FS.writeFile(dst, G.Module.FS.readFile(real));
      csvPaths.push(dst);
    }
    G.close(ds);
  }
  const result = [];
  for (const path of csvPaths) {
    const opened = await G.open(path, COORD_OPTS);
    const ds = opened.datasets[0];
    if (!ds) continue;
    const info = await G.ogrinfo(ds, ['-json', '-so']);
    const id = `s${sources.length}`;
    const fieldNames = ((info.layers || [])[0]?.fields || []).map((f) => f.name);
    // the column that names each point (Google Earth shows it as the placemark label)
    const nameField = fieldNames.find((n) => /^(name|nama|title|judul|label|nombre|nom)$/i.test(n))
      || ((info.layers || [])[0]?.fields || []).find((f) => /string/i.test(f.type) && !/^(wkt|geometry)/i.test(f.name))?.name;
    sources.push({ id, path, label: path.split('/').pop(), dataset: ds, assumeWgs84: true, wgs84: true, nameField });
    for (const L of info.layers || []) {
      const gf = (L.geometryFields || [])[0];
      result.push({ source: id, sourceLabel: L.name, name: L.name, featureCount: L.featureCount ?? null,
        geometryType: gf ? gf.type : null, crs: gf ? 'EPSG:4326' : null, fields: (L.fields || []).map((f) => ({ name: f.name, type: f.type })) });
    }
  }
  if (!result.length) throw new Error('This table is empty.');
  if (!result.some((l) => l.geometryType)) {
    throw new Error('No longitude/latitude columns were found. Name the columns longitude and latitude (or lon/lat, lng, x/y, bujur/lintang) with decimal degrees using a dot (106.8272), or put each shape in a column named WKT.');
  }
  return result;
}

async function preview({ source, layer, maxFeatures, noCrs }) {
  const r = await exportLayer({ source, layer, format: 'geojson', limit: maxFeatures, hasGeometry: true, noCrs });
  const text = new TextDecoder().decode(r.files[0].bytes);
  return JSON.parse(text);
}

self.onmessage = async (e) => {
  const { id, type, payload } = e.data;
  try {
    let result;
    if (type === 'warm') { await getGdal(true); result = true; }
    else if (type === 'open') result = await openFile(payload.file);
    else if (type === 'openFiles') result = await openFiles(payload.files);
    else if (type === 'openGeojson') result = await openGeojsonLayers(payload.layers);
    else if (type === 'openTable') result = await openTable(payload.file);
    else if (type === 'preview') result = await preview(payload);
    else if (type === 'export') result = await exportLayer(payload);
    else throw new Error(`Unknown message ${type}`);
    const transfer = result?.files ? result.files.map((f) => f.bytes.buffer) : [];
    self.postMessage({ id, type: 'result', result }, transfer);
  } catch (err) {
    let msg = err?.message || (typeof err === 'string' ? err : '');
    if (!msg || msg === '[object Object]') msg = "Something went wrong while reading this file. It may be damaged or in a format GeoUnpack doesn't support yet.";
    // Only real allocation failures are "out of memory". A wasm "index out of bounds" or an abort while
    // reading usually means unusual or damaged data (e.g. a geodatabase GDAL cannot parse), not memory.
    const oom = /out of memory|Cannot enlarge memory|allocation failed|OOM|Array buffer allocation/i.test(msg);
    const badData = !oom && /out of bounds|Aborted\(|unreachable|RuntimeError|null function|signature mismatch/i.test(msg);
    self.postMessage({
      id,
      type: 'error',
      error: oom
        ? 'Your browser ran out of memory for this file. Try exporting one layer at a time, or a smaller file.'
        : badData
          ? "Part of this file could not be read: the data is damaged or uses a structure GeoUnpack doesn't support yet. If it is a zipped .gdb, zip the .gdb folder again (on a Mac, include only the .gdb folder)."
          : msg,
    });
  }
};
