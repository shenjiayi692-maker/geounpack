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

async function getGdal() {
  if (!gdal) {
    progress('Loading the conversion engine (about 11 MB, cached after the first time)…');
    gdal = await initGdalJs({ path: GDAL_BASE, useWorker: false });
  }
  return gdal;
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

function walk(FS, dir, acc) {
  for (const name of FS.readdir(dir)) {
    if (name === '.' || name === '..') continue;
    const p = `${dir}/${name}`;
    const st = FS.stat(p);
    if (FS.isDir(st.mode)) {
      if (name.toLowerCase().endsWith('.gdb')) acc.gdbs.push(p);
      else walk(FS, p, acc);
    } else if (name.toLowerCase().endsWith('.shp')) {
      acc.shps.push(p);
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
    if (name === '.' || name === '..') continue;
    const s = `${src}/${name}`;
    const d = `${dst}/${name}`;
    if (srcFS.isDir(srcFS.stat(s).mode)) copyTree(srcFS, s, dstFS, d);
    else dstFS.writeFile(d, srcFS.readFile(s));
  }
}

async function resetSources(G) {
  // close anything previously opened
  for (const s of sources) { try { G.close(s.dataset); } catch (_) { /* ignore */ } }
  sources = [];
  fileCounter += 1;
}

// Opens one dataset already written to GDAL's file system and lists its layers.
function makeRegister(G, result) {
  let i = 0;
  const fn = async (gdalPath, label) => {
    const opened = await G.open(gdalPath);
    const ds = opened.datasets[0];
    if (!ds) throw new Error(`${label} could not be read. It may be damaged or incomplete.`);
    const info = await G.ogrinfo(ds, ['-json', '-so']);
    const id = `s${sources.length}`;
    sources.push({ id, path: gdalPath, label, dataset: ds, wgs84: /\.geojson$/i.test(gdalPath) });
    for (const L of info.layers || []) {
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
  return fn;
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
    if (!has('dbf') || !has('shx')) {
      throw new Error(`${stem}.shp needs its companion files. Select the .shp together with the .shx and .dbf (and .prj) files that have the same name, or put them all in one .zip.`);
    }
    for (const n of parts) G.Module.FS.writeFile(`${dstDir}/${n}`, srcFS.readFile(`${dir}/${n}`));
    await register(`${dstDir}/${stem}.shp`, `${stem}.shp`);
  }
}

async function openFile(file) {
  const G = await getGdal();
  await resetSources(G);

  progress(`Unpacking ${file.name}…`);
  const sz = await SevenZip({ locateFile: (f) => `/vendor/${f}`, print: () => {}, printErr: () => {} });
  const buf = new Uint8Array(await file.arrayBuffer());
  sz.FS.writeFile('/in.pkg', buf);
  let rc = 0;
  try { rc = sz.callMain(['x', '/in.pkg', '-o/out', '-y']); } catch (e) { rc = e?.status ?? 2; }
  if (rc && rc !== 0 && !sz.FS.analyzePath('/out').exists) {
    throw new Error("This file couldn't be unpacked. It may be damaged, incomplete, or not an Esri package. Try downloading it again.");
  }
  if (!sz.FS.analyzePath('/out').exists) sz.FS.mkdir('/out');

  const found = walk(sz.FS, '/out', { gdbs: [], shps: [] });
  const gdbs = dedupe(found.gdbs);
  const shps = dedupe(found.shps);
  if (!gdbs.length && !shps.length) {
    throw new Error('No geodatabase or shapefile was found inside this file. If it is a raster or tile package, it is not supported yet.');
  }

  progress('Reading layers…');
  const result = [];
  const base = `/input/f${fileCounter}`;
  const register = makeRegister(G, result);
  for (const g of gdbs) {
    const name = g.split('/').pop();
    const dst = `${base}/${register.next()}/${name}`;
    copyTree(sz.FS, g, G.Module.FS, dst);
    await register(dst, name);
  }
  await registerShapefiles(G, sz.FS, shps, base, register);
  return result;
}

// Several loose files picked together, e.g. roads.shp + roads.shx + roads.dbf + roads.prj.
async function openFiles(files) {
  const G = await getGdal();
  await resetSources(G);
  progress('Reading the files…');
  const dir = `/loose/f${fileCounter}`;
  G.Module.FS.mkdirTree(dir);
  for (const f of files) G.Module.FS.writeFile(`${dir}/${f.name.replace(/[\\/]/g, '_')}`, new Uint8Array(await f.arrayBuffer()));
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
    for (let k = before; k < result.length; k++) { result[k].displayName = l.name; result[k].crs = 'EPSG:4326'; }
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
  args.push('--config', 'OGR_ORGANIZE_POLYGONS', 'SKIP', layer);
  const outName = safeName(outLayer || layer);
  progress(`Converting ${layer} to ${format.toUpperCase()}…`);
  const out = await G.ogr2ogr(src.dataset, args, outName);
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
  return { files, ext: fmt.ext, layer: outName };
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
  args.push('--config', 'OGR_ORGANIZE_POLYGONS', 'SKIP', layer);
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
    if (type === 'open') result = await openFile(payload.file);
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
    const oom = /memory|Aborted\(|out of bounds/i.test(msg);
    self.postMessage({
      id,
      type: 'error',
      error: oom
        ? 'Your browser ran out of memory for this file. Try exporting one layer at a time, or a smaller file.'
        : msg,
    });
  }
};
