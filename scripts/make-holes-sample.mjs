// Build a geodatabase with polygons that have holes and with arcs that carry Z values, using gdal3.js in Node.
// Usage (from the repo root): node scripts/make-holes-sample.mjs samples/holes  -> samples/holes/holes.gdb + samples/holes_gdb.zip
// Guards against: holes filled in on export (OGR_ORGANIZE_POLYGONS=SKIP) and 3D arcs exported with empty geometry (both found 2026-12-27).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import initGdalJs from 'gdal3.js/node.js';

const fflate = createRequire(import.meta.url)('fflate');
const outDir = process.argv[2];
fs.mkdirSync(outDir, { recursive: true });
const Gdal = await initGdalJs({ path: 'node_modules/gdal3.js/dist/package', useWorker: false });
const FS = Gdal.Module.FS;
const layers = {
  Lakes: { type: 'MULTIPOLYGON', rows: ['1,one hole,"MULTIPOLYGON(((0 0,0 100,100 100,100 0,0 0),(20 20,60 20,60 60,20 60,20 20)))"', '2,two parts and a hole,"MULTIPOLYGON(((200 0,200 50,250 50,250 0,200 0)),((300 0,300 50,350 50,350 0,300 0),(310 10,320 10,320 20,310 20,310 10)))"', '3,plain,"MULTIPOLYGON(((400 0,400 10,410 10,410 0,400 0)))"'] },
  ArcParcels: { type: 'MULTISURFACEZ', rows: ['1,arc with z,"MULTISURFACE Z (CURVEPOLYGON Z (COMPOUNDCURVE Z ((0 0 5,0 100 5,100 100 5),CIRCULARSTRING Z (100 100 5,120 50 5,100 0 5),(100 0 5,0 0 5))))"', '2,plain with z,"MULTIPOLYGON Z (((200 0 7,200 50 7,250 50 7,250 0 7,200 0 7)))"'] },
};
const zip = {};
for (const [name, L] of Object.entries(layers)) {
  const csv = path.join(outDir, `${name}.csv`);
  fs.writeFileSync(csv, ['id,name,WKT', ...L.rows].join('\n'));
  const ds = (await Gdal.open(csv)).datasets[0];
  const r = await Gdal.ogr2ogr(ds, ['-f', 'OpenFileGDB', '-a_srs', 'EPSG:26910', '-nln', name, '-nlt', L.type, '-select', 'id,name', name], name);
  for (const f of r.all) {
    const rel = `${name}.gdb/${f.local.split('/').pop()}`;
    zip[rel] = new Uint8Array(FS.readFile(f.real || f.local));
  }
}
fs.writeFileSync(`${outDir}_gdb.zip`, fflate.zipSync(zip));
console.log('wrote', `${outDir}_gdb.zip`, Object.keys(zip).length, 'files');
process.exit(0);
