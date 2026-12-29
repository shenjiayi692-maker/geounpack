/* GeoUnpack UI (main thread). Conversion happens in /worker.js. */
/* global L, fflate, toGeoJSON */
(function () {
  const CFG = Object.assign(
    {
      defaultFormat: 'shp',
      maxFileMB: 150,
      maxBatchMB: 300, // all files of one batch together: the finished .zip is built in memory
      bigFileMB: 40, // above this, warn that opening/converting can take 1–2 minutes
      paywall: false, // turned on once payments are connected
      freeFeatureLimit: 1000,
      checkoutUrl: '',
    },
    window.GEOUNPACK_CONFIG || {}
  );

  // Anonymous usage count (see functions/api/e.js): event name and a short category only.
  // "?notrack" in the address switches the counter off, so our own tests on the live site are not counted.
  const NOTRACK = /[?&]notrack\b/.test(location.search);
  const track = (e, d) => { if (NOTRACK) return; try { navigator.sendBeacon('/api/e', JSON.stringify({ e, d: d || '', p: location.pathname })); } catch (_) { /* ignore */ } };
  // Where this visit came from, as one short word: "utm:<name>", the referring site's host name, "internal" or "direct".
  // Only the host name is sent, never the full address of the page the visitor came from.
  const viewSource = () => {
    const u = /[?&]utm_source=([^&#]+)/.exec(location.search);
    if (u) return 'utm:' + decodeURIComponent(u[1]);
    let h = '';
    try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (_) { /* ignore */ }
    if (!h) return 'direct';
    return h === location.hostname.replace(/^www\./, '') ? 'internal' : h;
  };
  track('view', viewSource());
  const errKind = (m) => (/memory/i.test(m) ? 'memory' : /Part of this file could not be read/i.test(m) ? 'bad_data' : /could not be read\. It may be damaged or incomplete/i.test(m) ? 'gdb_unreadable' : /tile package/i.test(m) ? 'tiles' : /contains raster data/i.test(m) ? 'raster' : /only the layer settings/i.test(m) ? 'ref_only' : /no shapes in it/i.test(m) ? 'shp_empty' : /valid (KML|GPX)/i.test(m) ? 'bad_kml' : /\.xls files/i.test(m) ? 'old_xls' : /unpacked|damaged/i.test(m) ? 'unpack' : /No geodatabase|raster|No points, lines|not a valid GeoJSON|No KML file|No \.shp|No waypoints|No longitude/i.test(m) ? 'no_vector' : /companion files/i.test(m) ? 'shp_parts' : /engine/i.test(m) ? 'engine' : 'other');
  // For diagnosing failed opens without knowing the file: its extension and what its first bytes say it really is.
  const extOf = (name) => { const m = /\.([a-z0-9]{1,7})$/i.exec(name); return m ? m[1].toLowerCase() : 'none'; };
  async function signature(file) {
    try {
      const b = new Uint8Array(await file.slice(0, 8).arrayBuffer());
      const s = (sig) => sig.every((v, i) => b[i] === v);
      if (s([0x37, 0x7a, 0xbc, 0xaf])) return '7z';
      if (s([0x50, 0x4b])) return 'zip';
      if (s([0x52, 0x61, 0x72, 0x21])) return 'rar';
      if (s([0x1f, 0x8b])) return 'gzip';
      if (s([0x25, 0x50, 0x44, 0x46])) return 'pdf';
      if (s([0x3c])) return 'xml';
      return b.length ? 'other' : 'empty';
    } catch (_) { return 'unread'; }
  }
  // Export failures: a coarse category only (GDAL messages can contain layer names, which we never record).
  const exportErrKind = (m) => (/memory|Aborted\(|out of bounds/i.test(m) ? 'memory'
    : /transform|coordinate system|srs|projection|proj/i.test(m) ? 'crs'
      : /source not found/i.test(m) ? 'nosource'
        : /geometry|geom|nlt|polygon|curve|surface|tin\b/i.test(m) ? 'geometry'
          : /field|column|attribute/i.test(m) ? 'field'
            : /exist/i.test(m) ? 'exists'
              : /not defined|undefined|null|is not a function|typeerror/i.test(m) ? 'js'
                : /damaged|reading this file/i.test(m) ? 'read' : 'other');
  const geomKey = (g) => (g ? String(g).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18) : 'table');
  const sizeBucket = (mb) => (mb < 1 ? 'lt1mb' : mb < 10 ? '1-10mb' : mb < 50 ? '10-50mb' : '50-150mb');
  // only for files over the limit: how far over, so we can tell whether raising the limit would help
  const bigBucket = (mb) => (mb < 300 ? '150-300mb' : mb < 500 ? '300-500mb' : mb < 1000 ? '500mb-1gb' : 'gt1gb');
  // After an error, add a mail link with a fixed subject tag so real reports stand out from sales email.
  function addReportLink(what, detail, target) {
    const a = document.createElement('a');
    const body = `Hi,\n\nThis ${what} did not work in GeoUnpack (${location.pathname}).\nWhat it said: ${detail}\n\nI have attached the file (or: I can't share it, but here is what is in it):\n\n`;
    a.href = `mailto:hello@geounpack.com?subject=${encodeURIComponent(`[GeoUnpack feedback] ${what === 'file' ? 'File that does not open' : 'Layer that does not convert'}`)}&body=${encodeURIComponent(body)}`;
    a.textContent = w('Email us the file');
    (target || status).append(' ', a, '.');
  }
  const $ = (sel) => document.querySelector(sel);
  const drop = $('#drop');
  const input = $('#file');
  const status = $('#status');
  const panel = $('#result');
  const layersEl = $('#layers');
  const formatEl = $('#format');
  const exportBtn = $('#export');
  const mapEl = $('#map');
  const tool = $('.tool');

  formatEl.value = CFG.defaultFormat;
  // the short description under the format menu is drawn by CSS from data-fmt (styles.css)
  const fmtNote = $('.fmt-note');
  const showFmtNote = () => { if (fmtNote) fmtNote.dataset.fmt = formatEl.value; };
  showFmtNote();
  formatEl.addEventListener('change', showFmtNote);
  // A message about the last export ("Done…", or a failure) says nothing about the format chosen next:
  // go back to the line that describes the open file.
  let statusFrom = '';
  let openMsg = '';
  const clearExportNotes = () => document.querySelectorAll('.export-note').forEach((e) => e.remove());
  formatEl.addEventListener('change', () => {
    if (statusFrom !== 'export' || status.classList.contains('busy')) return;
    clearExportNotes();
    setStatus(openMsg, openMsg ? 'ok' : '');
    statusFrom = 'open';
  });

  let worker = null;
  let reqId = 0;
  const pending = new Map();
  let layers = [];
  let batch = null; // several files converted in one go: { items, running, stop }
  let map = null;
  let previewLayer = null;

  function getWorker() {
    if (worker) return worker;
    worker = new Worker('/worker.js' + (CFG.localGdal ? '&gdal=local' : ''));
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress') { if (!(batch && batch.running) || /^Loading the conversion engine/.test(m.msg)) setStatus(m.msg, 'busy'); return; }
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      if (m.type === 'error') p.reject(new Error(m.error));
      else p.resolve(m.result);
    };
    worker.onerror = (e) => {
      // The engine crashed (usually out of memory) or failed to load. Fail every waiting request so the
      // buttons come back, and start a fresh worker next time.
      const msg = /importScripts|NetworkError|Failed to load/i.test(e.message || '')
        ? 'The conversion engine could not be downloaded. Check your connection (or a network filter blocking cdn.geounpack.com) and try again.'
        : 'The converter stopped unexpectedly, most likely because the browser ran out of memory. Please open the file again and export one layer at a time.';
      try { worker.terminate(); } catch (_) { /* ignore */ }
      worker = null;
      // 'other' crashes (2 on 2026-12-13) say nothing; keep the first word of the browser's message, e.g. "rangeerror".
      const kind = errKind(e.message || '');
      const hint = (e.message || 'nomsg').replace(/^Uncaught\s+/i, '').split(/[\s:]/)[0].slice(0, 20);
      track(/downloaded/.test(msg) ? 'engine_fail' : 'crash', kind === 'other' ? `other:${hint}` : kind);
      const waiting = [...pending.values()];
      pending.clear();
      if (waiting.length) waiting.forEach((p) => p.reject(new Error(msg)));
      else setStatus(msg, 'error');
      panel.hidden = true; // layers belonged to the dead worker
      tool.classList.remove('has-result');
    };
    return worker;
  }

  function call(type, payload) {
    const id = ++reqId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      getWorker().postMessage({ id, type, payload });
    });
  }

  // Start downloading the conversion engine as soon as the visitor shows they are about to use the tool
  // (pointer over the box, keyboard focus, a file dragged over the page), so it is usually ready by the
  // time a file is chosen. Not on data-saver connections. A failed warm-up stays silent: opening a file
  // tries again and reports the problem then.
  let warmed = false;
  function warm() {
    if (warmed || worker) return;
    warmed = true;
    if (navigator.connection && navigator.connection.saveData) return;
    call('warm').catch(() => { /* reported when a file is opened */ });
  }

  // ---- Indonesian pages (/id/): translate the status messages. Unknown messages stay in English. ----
  const ID_TEXT = [
    // first, so the error patterns below (which end in .*) don't swallow it
    [/ If you can share this file, we will look into why it does not open:/, ' Jika Anda dapat membagikan file ini, kami akan memeriksa penyebabnya.'],
    [/^Loading the conversion engine \(about 11 MB, cached after the first time\)…/, 'Memuat mesin konversi (sekitar 11 MB, tersimpan di browser setelah unduhan pertama)…'],
    [/^Reading layers…/, 'Membaca layer…'],
    [/^Reading the files…/, 'Membaca file…'],
    [/^Opening (.+)…/, 'Membuka $1…'],
    [/^Reading (.+)…/, 'Membaca $1…'],
    [/^Unpacking (.+)…/, 'Mengekstrak $1…'],
    [/^Converting (.+) to (\w+)…/, 'Mengonversi $1 ke $2…'],
    [/^Loading preview of (.+)…/, 'Memuat pratinjau $1…'],
    [/^(.+): (\d+) layers? found \((\d+) with geometry\)\. Tick the ones you need, then convert\./, '$1: ditemukan $2 layer. Sebanyak $3 layer memiliki geometri. Centang layer yang Anda perlukan, lalu klik Konversi & unduh.'],
    [/ No coordinate system was found \(missing \.prj file\): KML, KMZ and GeoJSON output will assume the coordinates are already longitude\/latitude\./, ' File .prj tidak ditemukan. Untuk ekspor ke KML, KMZ, dan GeoJSON, GeoUnpack menganggap koordinat sumber sudah berupa bujur dan lintang dalam WGS 84.'],
    [/^Showing (.+) on the map \(first 2,000 features shown\)\. Click a feature to see its attributes\./, 'Menampilkan $1 di peta (hanya 2.000 objek pertama). Klik objek untuk melihat atributnya.'],
    [/^Showing (.+) on the map\. Click a feature to see its attributes\./, 'Menampilkan $1 di peta. Klik objek untuk melihat atributnya.'],
    [/^Length: /, 'Panjang: '],
    [/ · Elevation: (.+?) to (.+?) · Total climb: (.+?) · Total descent: /, ' · Ketinggian: $1 sampai $2 · Total tanjakan: $3 · Total turunan: '],
    [/ \(first 2,000 features only\)/, ' (hanya 2.000 objek pertama)'],
    [/^This file is (\d+) MB\. The current limit is (\d+) MB so your browser does not run out of memory\./, 'Ukuran file ini $1 MB. Batasnya saat ini $2 MB agar memori browser Anda tidak habis.'],
    [/ This is a large file \((\d+) MB\): opening and converting can take 1–2 minutes\. Keep this tab open; it is still working\./, ' Ukuran file ini cukup besar ($1 MB). Proses membuka dan mengonversi file bisa memerlukan waktu 1–2 menit. Biarkan tab ini tetap terbuka selama proses berlangsung.'],
    [/^Select at least one layer to export\./, 'Pilih setidaknya satu layer untuk diekspor.'],
    [/^Done\. Check your downloads folder\./, 'Selesai. Periksa folder unduhan Anda.'],
    [/ This data had no coordinate system \(\.prj\), so the coordinates were kept as they are; if it lands in the wrong place, the original was not in longitude\/latitude\./, ' File .prj tidak tersedia, jadi GeoUnpack menggunakan koordinat sumber apa adanya. Jika objek muncul di lokasi yang salah, periksa apakah data asal menggunakan koordinat bujur dan lintang dalam WGS 84.'],
    [/ Points become waypoints and lines become tracks; other attributes are stored as GPX extensions\. Polygons cannot be saved as GPX\./, ' Titik dikonversi menjadi waypoint dan garis menjadi track. Atribut lainnya disimpan sebagai ekstensi GPX. Format GPX tidak mendukung poligon.'],
    [/ Point layers from KML or GPX get X \(longitude\) and Y \(latitude\) columns\./, ' GeoUnpack menambahkan kolom X (bujur) dan Y (lintang) pada layer titik dari KML atau GPX.'],
    [/ Open the \.kmz in Google Earth, or import it into Google My Maps \(My Maps accepts up to about 2,000 features per layer\)\./, ' Buka file .kmz di Google Earth, atau impor ke Google My Maps (My Maps menerima sekitar 2.000 objek per layer).'],
    [/ Note: Shapefile field names are limited to 10 characters and very large numbers can be truncated; use GeoPackage or GeoJSON if exact values matter\./, ' Nama kolom shapefile dibatasi 10 karakter. Nilai angka yang sangat besar bisa terpotong. Gunakan GeoPackage atau GeoJSON jika Anda perlu mempertahankan presisi angka.'],
    [/(.+)\.shp needs its companion files\.[\s\S]*?(?= Jika Anda|$)/, '$1.shp memerlukan file pendamping. Pilih file .shp, .shx, dan .dbf dengan nama dasar yang sama. Sertakan .prj jika ada. Anda juga bisa mengemas semuanya dalam satu file .zip.'],
    [/^No \.shp file was selected\.[\s\S]*?(?= Jika Anda|$)/, 'Anda belum memilih file .shp. Pilih file .shp beserta .shx dan .dbf dengan nama dasar yang sama. Sertakan .prj jika ada, atau pilih satu file .zip yang berisi semua komponen tersebut.'],
    [/^This doesn't look like a valid KML file\.[\s\S]*?(?= Jika Anda|$)/, 'File ini tampaknya bukan KML yang valid. File mungkin rusak atau menggunakan ekstensi .kml meskipun formatnya berbeda.'],
    [/^No points, lines or polygons were found in this KML\.[\s\S]*?(?= Jika Anda|$)/, 'Tidak ada titik, garis, atau poligon di KML ini. Mungkin isinya hanya gambar (ground overlay), network link, atau style.'],
    [/^This KMZ couldn't be unpacked\.[\s\S]*?(?= Jika Anda|$)/, 'KMZ ini tidak bisa diekstrak. Mungkin rusak atau tidak lengkap. Coba unduh lagi.'],
    [/^No KML file was found inside this KMZ\./, 'Tidak ada file KML di dalam KMZ ini.'],
    [/^(.+) could not be read\. It may be damaged or incomplete\./, '$1 tidak bisa dibaca. Mungkin rusak atau tidak lengkap.'],
    [/^The converter stopped unexpectedly[\s\S]*?(?= Jika Anda|$)/, 'Konverter berhenti mendadak, kemungkinan besar karena memori browser habis. Buka kembali file Anda, lalu ekspor layer satu per satu.'],
    [/^The conversion engine could not be downloaded[\s\S]*?(?= Jika Anda|$)/, 'Mesin konversi tidak bisa diunduh. Periksa koneksi internet Anda dan pastikan filter jaringan tidak memblokir cdn.geounpack.com, lalu coba lagi.'],
  ];
  ID_TEXT.push(
    [/ Points get longitude and latitude columns; lines and polygons get their shape as WKT text in a geometry_wkt column\./, ' Untuk titik, tabel memuat kolom longitude (bujur) dan latitude (lintang). Untuk garis dan poligon, geometri disimpan sebagai teks WKT dalam kolom geometry_wkt.'],
    [/^Old Excel \.xls files cannot be read here\.[\s\S]*?(?= Jika Anda|$)/, 'File Excel lama (.xls) tidak bisa dibaca di sini. Di Excel, pilih File > Save As > Excel Workbook (.xlsx) atau CSV, lalu buka file tersebut.'],
    [/^No longitude\/latitude columns were found\.[\s\S]*?(?= Jika Anda|$)/, 'Kolom bujur/lintang tidak ditemukan. Gunakan longitude untuk nama kolom bujur dan latitude untuk nama kolom lintang (nama lon/lat, lng, x/y, atau bujur/lintang juga dikenali). Isi koordinat dalam derajat desimal dengan titik sebagai pemisah, misalnya 106.8272. Untuk garis atau poligon, simpan geometri dalam kolom WKT.'],
    [/^Reading the table…/, 'Membaca tabel…'],
    [/^This table is empty\./, 'Tabel ini kosong.'],
    [/^This is not a valid GeoJSON file[\s\S]*$/, 'Ini bukan file GeoJSON yang valid: isinya tidak bisa dibaca sebagai JSON. File mungkin rusak atau tidak lengkap.'],
    [/^No points, lines or polygons were found in this GeoJSON file\./, 'Tidak ada titik, garis, atau poligon di file GeoJSON ini.'],
    [/^The \.dbf file was missing, so there are no attributes[\s\S]*$/, 'File .dbf tidak ada, jadi atributnya tidak tersedia: hanya geometri dan nomor urut objek yang tersedia. Agar tabel atribut tetap ada, pilih file .dbf (dan .shx) bersama file .shp.'],
    [/^The \.shx index file was missing and has been rebuilt from the \.shp\./, 'File indeks .shx tidak ada, jadi GeoUnpack membuatnya ulang dari file .shp.'],
    [/^No coordinate system was found \(missing \.prj file\)[\s\S]*$/, 'Sistem koordinat tidak ditemukan (file .prj tidak ada). Untuk ekspor ke KML, KMZ, dan GeoJSON, GeoUnpack menganggap koordinatnya sudah berupa bujur/lintang. Jika posisi objek bergeser, tambahkan file .prj.'],
  );
  ID_TEXT.push(
    [/^(\d+) files selected \((.+?)\)\. Check the output format above, then convert them all\./, '$1 file dipilih ($2). Periksa format hasil di atas, lalu konversi semuanya.'],
    [/^Converting file (\d+) of (\d+): /, 'Mengonversi file $1 dari $2: '],
    [/^Done, (\d+) layers/, 'Selesai, $1 layer'],
    [/: polygons skipped$/, ': poligon dilewati'],
    [/: (\d+) empty shapes$/, ': $1 geometri kosong'],
    [/^This file has no features in it\./, 'File ini tidak berisi objek.'],
    [/^None of these files could be converted\. The reason is next to each file\./, 'Tidak ada file yang berhasil dikonversi. Alasannya tertera di samping setiap file.'],
    [/^Stopped\. Nothing was converted\./, 'Dihentikan. Tidak ada yang dikonversi.'],
    [/^Done: all (\d+) files converted\. Check your downloads folder\./, 'Selesai. Semua $1 file berhasil dikonversi. Periksa folder unduhan Anda.'],
    [/^Done: (\d+) of (\d+) files converted\. Check your downloads folder\./, 'Selesai. Berhasil mengonversi $1 dari $2 file. Periksa folder unduhan Anda.'],
    [/ If you can share a file that failed, we will look into it:/, ' Jika Anda bisa membagikan file yang gagal, kami akan memeriksanya:'],
    [/ You stopped before the end\./, ' Proses dihentikan sebelum semua file selesai.'],
    [/^Together these files are (\d+) MB\. The limit for one batch is (\d+) MB so your browser does not run out of memory\. Convert them in smaller groups\./, 'Total ukuran file ini $1 MB. Batas untuk sekali konversi adalah $2 MB agar memori browser Anda tidak habis. Konversi dalam kelompok yang lebih kecil.'],
    [/^Loading the sample file…/, 'Memuat file contoh…'],
    [/^Could not load the sample file\. Check your connection and try again\./, 'File contoh tidak bisa dimuat. Periksa koneksi Anda, lalu coba lagi.'],
    [/^Reading the folder…/, 'Membaca folder…'],
    [/^This folder is empty\./, 'Folder ini kosong.'],
    [/^This folder could not be read\. Zip the folder and drop the \.zip instead\./, 'Folder ini tidak bisa dibaca. Kemas folder tersebut dalam file .zip, lalu seret file .zip ke kotak di atas.'],
    [/^Done: (\d+) of (\d+) layers converted\. Check your downloads folder\./, 'Selesai. Berhasil mengonversi $1 dari $2 layer. Periksa folder unduhan Anda.'],
    [/ This format has no arcs, so arcs were converted to line segments and heights \(Z\) were left out; GeoPackage keeps both\./, ' Format ini tidak mendukung garis lengkung, jadi lengkungan diubah menjadi segmen garis dan nilai ketinggian (Z) tidak disertakan. GeoPackage mempertahankan keduanya.'],
    [/^Some shapes could not be written in this format and are empty: (.+)\. Try GeoPackage for these layers\./, 'Beberapa objek tidak bisa ditulis dalam format ini sehingga geometrinya kosong: $1. Coba GeoPackage untuk layer tersebut.'],
    [/ Tables without geometry were saved as CSV\./, ' Tabel tanpa geometri disimpan sebagai CSV.'],
    [/^Skipped, because GPX cannot hold polygons: (.+)\. Choose KML or GeoJSON for polygon layers\./, 'Dilewati karena GPX tidak mendukung poligon: $1. Pilih KML atau GeoJSON untuk layer poligon.'],
    [/^Nothing was converted: GPX can only hold points \(waypoints\) and lines \(tracks\), not polygons\. Choose KML or GeoJSON for polygon layers\./, 'Tidak ada yang dikonversi: GPX hanya mendukung titik (waypoint) dan garis (track), bukan poligon. Pilih KML atau GeoJSON untuk layer poligon.'],
  );
  const ID_WORDS = { 'Try a sample file': 'Coba file contoh', 'No file at hand?': 'Belum punya file?', 'Select all layers': 'Pilih semua layer',
    'Not built yet, would you pay for it?': 'Fitur ini belum tersedia. Apakah Anda bersedia membayar untuknya?',
    'More files like this? Choose or drop them all at once and they are converted together.': 'Punya banyak file seperti ini? Pilih atau seret semuanya sekaligus untuk dikonversi bersama.',
    'Convert all & download': 'Konversi semua & unduh', 'Stop and keep what is done': 'Hentikan dan simpan yang sudah selesai',
    'One .zip with all results. The files are converted on this device.': 'Semua hasil dalam satu file .zip. Konversi berlangsung di perangkat Anda.',
    'Converting…': 'Mengonversi…', Done: 'Selesai', 'Not converted': 'Tidak dikonversi',
    'Files over 150 MB': 'File di atas 150 MB', 'Choose the output coordinate system': 'Memilih sistem koordinat untuk file hasil konversi',
    'Thanks, counted. Only an anonymous click is recorded.': 'Terima kasih. Pilihan Anda telah dicatat secara anonim.',
    'Would you pay to convert larger files?': 'Apakah Anda bersedia membayar untuk mengonversi file yang lebih besar?', 'Yes, count my vote': 'Ya, saya berminat',
    Points: 'Titik', Lines: 'Garis', Polygons: 'Poligon', Table: 'Tabel', Preview: 'Pratinjau', 'Email us the file': 'Kirim file lewat email',
    'Download the original KML inside this KMZ': 'Unduh KML asli dari KMZ ini', ' (unchanged, keeps its styles and folders).': ' (termasuk style dan folder aslinya).' };
  const isId = CFG.lang === 'id';
  function tr(msg) {
    if (!isId || !msg) return msg;
    let out = String(msg);
    for (const [re, to] of ID_TEXT) out = out.replace(re, to);
    return out;
  }
  const w = (s) => (isId && ID_WORDS[s]) || s;

  // Progress: while busy, show elapsed seconds, plus a heads-up when the current file is large.
  let busySince = 0;
  let busyMsg = '';
  let busyTimer = null;
  let bigFileHint = '';
  function renderBusy() {
    const secs = Math.floor((Date.now() - busySince) / 1000);
    status.textContent = tr(busyMsg + (secs >= 2 ? ` (${secs} s)` : '') + bigFileHint);
  }
  function setStatus(msg, kind) {
    status.className = 'status ' + (kind || '');
    if (kind === 'busy') {
      if (!busyTimer) { busySince = Date.now(); busyTimer = setInterval(renderBusy, 1000); }
      busyMsg = msg;
      renderBusy();
      return;
    }
    if (busyTimer) { clearInterval(busyTimer); busyTimer = null; }
    status.textContent = tr(msg);
  }

  function unlocked() {
    if (!CFG.paywall) return true;
    try { return localStorage.getItem('gu_license') === 'ok'; } catch (_) { return false; }
  }

  function fmtCount(n) { return n == null ? '?' : n.toLocaleString('en-US'); }

  function geomLabel(t) {
    if (!t) return w('Table');
    const g = t.replace(/^Multi/, '').replace(/ ?Z$| ?M$| ?ZM$/, '');
    return w({ Point: 'Points', LineString: 'Lines', Polygon: 'Polygons' }[g] || t);
  }

  function renderLayers() {
    layersEl.innerHTML = '';
    const first = firstGeomIndex();
    layers.forEach((l, idx) => {
      const tr = document.createElement('tr');
      if (!l.geometryType) tr.className = 'is-table';
      const id = `lyr${idx}`;
      tr.innerHTML =
        `<td class="c-check"><input type="checkbox" id="${id}" data-idx="${idx}" ${idx === first ? 'checked' : ''}></td>` +
        `<td class="lname"><label for="${id}"></label></td>` +
        `<td>${geomLabel(l.geometryType)}</td>` +
        `<td class="num">${fmtCount(l.featureCount)}</td>` +
        `<td>${l.crs ? escapeHtml(l.crs) : '–'}</td>` +
        `<td>${l.geometryType && l.featureCount ? `<button type="button" class="link" data-preview="${idx}">${w('Preview')}</button>` : ''}</td>`;
      tr.querySelector('label').textContent = l.name + (multiSource() && l.sourceLabel !== l.name ? ` (${l.sourceLabel})` : '');
      layersEl.appendChild(tr);
    });
  }

  // "Select all" box in the table header (only when there is more than one layer)
  const headCheck = document.querySelector('.layers thead .c-check');
  let allBox = null;
  function syncSelectAll() {
    if (!allBox) return;
    const boxes = [...layersEl.querySelectorAll('input[type=checkbox]')];
    const n = boxes.filter((c) => c.checked).length;
    allBox.checked = n > 0 && n === boxes.length;
    allBox.indeterminate = n > 0 && n < boxes.length;
  }
  function renderSelectAll() {
    if (!headCheck) return;
    if (!allBox) {
      allBox = document.createElement('input');
      allBox.type = 'checkbox';
      allBox.id = 'lyr-all';
      allBox.title = w('Select all layers');
      allBox.setAttribute('aria-label', w('Select all layers'));
      allBox.addEventListener('change', () => { layersEl.querySelectorAll('input[type=checkbox]').forEach((c) => { c.checked = allBox.checked; }); });
      layersEl.addEventListener('change', syncSelectAll);
      headCheck.appendChild(allBox);
    }
    allBox.hidden = layers.length < 2;
    syncSelectAll();
  }

  // Possible paid extras that are not built: a click is only counted (anonymously, like every other
  // count), so we learn which one people would want before building anything.
  const voted = new Set();
  function voteButton(key, label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link';
    b.textContent = w(label);
    b.addEventListener('click', () => {
      if (!voted.has(key)) { voted.add(key); track('pro_click', key); }
      const line = b.closest('p');
      line.textContent = w('Thanks, counted. Only an anonymous click is recorded.');
    });
    return b;
  }
  let proLine = null;
  function renderProLine() {
    if (proLine) proLine.remove();
    proLine = document.createElement('p');
    proLine.className = 'pro-line small muted';
    proLine.append(w('More files like this? Choose or drop them all at once and they are converted together.'), ' ',
      w('Not built yet, would you pay for it?'), ' ', voteButton('crs', 'Choose the output coordinate system'));
    panel.appendChild(proLine); // last in the result panel, under the map
  }

  function multiSource() { return new Set(layers.map((l) => l.source)).size > 1; }
  function firstGeomIndex() {
    // GPX: show the track (or route) first, so its length and elevation summary appears straight away
    const line = layers.findIndex((l) => /^(tracks|routes)$/i.test(l.name) && /line/i.test(l.geometryType || '') && l.featureCount > 0);
    return line >= 0 ? line : layers.findIndex((l) => l.geometryType && l.featureCount > 0);
  }

  // Length and elevation summary for line layers (GPS tracks, routes, KML paths), computed from the preview GeoJSON.
  // Distance: great-circle (haversine) on a 6,371 km sphere, summed per segment. Elevation: from the Z coordinate
  // (GPX <ele>), shown only when present. Climb/descent ignore wiggles under 3 m, like most GPS apps.
  function lineStats(gj) {
    const R = 6371008.8, rad = Math.PI / 180;
    let len = 0, parts = 0, zMin = Infinity, zMax = -Infinity, up = 0, down = 0, zCount = 0, bad = false;
    const lines = [];
    for (const f of gj.features || []) {
      const g = f.geometry; if (!g) continue;
      if (g.type === 'LineString') lines.push(g.coordinates);
      else if (g.type === 'MultiLineString') lines.push(...g.coordinates);
    }
    for (const pts of lines) {
      if (!pts || pts.length < 2) continue;
      parts++;
      let ref = null;
      for (let i = 0; i < pts.length; i++) {
        const [x, y, z] = pts[i];
        if (Math.abs(x) > 180 || Math.abs(y) > 90) { bad = true; break; }
        if (i) {
          const [x0, y0] = pts[i - 1];
          const dLat = (y - y0) * rad, dLon = (x - x0) * rad;
          const h = Math.sin(dLat / 2) ** 2 + Math.cos(y0 * rad) * Math.cos(y * rad) * Math.sin(dLon / 2) ** 2;
          len += 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
        }
        if (typeof z === 'number' && isFinite(z)) {
          zCount++; zMin = Math.min(zMin, z); zMax = Math.max(zMax, z);
          if (ref === null) ref = z;
          else if (z - ref >= 3) { up += z - ref; ref = z; }
          else if (ref - z >= 3) { down += ref - z; ref = z; }
        }
      }
      if (bad) break;
    }
    if (bad || !parts || !(len > 0)) return null;
    return { len, parts, ele: zCount >= 2 && zMax > zMin ? { min: zMin, max: zMax, up, down } : null };
  }

  function statsText(st) {
    const km = st.len / 1000, mi = st.len / 1609.344;
    const num = (v, d) => v.toLocaleString(isId ? 'id-ID' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
    const dist = km < 1 ? `${num(st.len, 0)} m (${num(st.len * 3.28084, 0)} ft)` : `${num(km, km < 100 ? 2 : 1)} km (${num(mi, mi < 100 ? 2 : 1)} mi)`;
    let t = `Length: ${dist}`;
    if (st.ele) {
      const m = (v) => `${num(Math.round(v), 0)} m`;
      t += ` · Elevation: ${m(st.ele.min)} to ${m(st.ele.max)} · Total climb: ${m(st.ele.up)} · Total descent: ${m(st.ele.down)}`;
    }
    return t + '.';
  }

  function showStats(l, gj) {
    document.getElementById('line-stats')?.remove();
    if (!/line/i.test(l.geometryType || '')) return;
    const st = lineStats(gj);
    if (!st) return;
    const p = document.createElement('p');
    p.id = 'line-stats'; p.className = 'status extra';
    p.textContent = tr(statsText(st) + (l.featureCount > 2000 ? ' (first 2,000 features only)' : ''));
    status.after(p);
  }

  function selected() {
    return [...layersEl.querySelectorAll('input[type=checkbox]:checked')].map((c) => layers[+c.dataset.idx]);
  }

  async function showPreview(l) {
    if (!map) {
      map = L.map(mapEl, { preferCanvas: true }).setView([20, 0], 2);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
    }
    mapEl.hidden = false;
    map.invalidateSize();
    document.getElementById('line-stats')?.remove();
    setStatus(`Loading preview of ${l.name}…`, 'busy');
    try {
      const gj = await call('preview', { source: l.source, layer: l.name, maxFeatures: 2000, noCrs: !l.crs });
      if (previewLayer) previewLayer.remove();
      previewLayer = L.geoJSON(gj, {
        pointToLayer: (_f, latlng) => L.circleMarker(latlng, { radius: 4 }),
        onEachFeature: (f, lyr) => {
          const props = f.properties || {};
          const rows = Object.entries(props).slice(0, 12)
            .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(String(v ?? '').replace(/<[^>]*>/g, ''))}</td></tr>`).join('');
          lyr.bindPopup(`<table class="attr">${rows}</table>`);
        },
      }).addTo(map);
      const b = previewLayer.getBounds();
      if (b.isValid()) map.fitBounds(b, { padding: [20, 20] });
      showStats(l, gj);
      const note = l.featureCount > 2000 ? ' (first 2,000 features shown)' : '';
      setStatus(`Showing ${l.name} on the map${note}. Click a feature to see its attributes.`, 'ok');
    } catch (err) {
      track('preview_fail', `${exportErrKind(err.message)}:${geomKey(l.geometryType)}`);
      setStatus(err.message, 'error');
    }
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // File name shown to the user: keep non-English letters, drop only characters Windows/macOS reject.
  function niceName(s) { return String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/^\.+/, '') || 'layer'; }
  // GDAL writes files named after an ASCII-safe layer name; swap that prefix for the readable one.
  function outFileName(fileName, safeLayer, nice) {
    return fileName.startsWith(safeLayer) ? nice + fileName.slice(safeLayer.length) : fileName;
  }

  function download(name, bytes, mime) {
    const blob = new Blob(Array.isArray(bytes) ? bytes : [bytes], { type: mime || 'application/octet-stream' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  // ---- KML / KMZ: converted to GeoJSON here (DOMParser is not available inside the worker) ----
  const STYLE_KEYS = /^(styleUrl|styleHash|styleMapHash|stroke(-opacity|-width)?|fill(-opacity)?|icon(-.*)?|label(-.*)?|visibility|coordinateProperties|@id)$/i;
  const KIND_OF = { Point: 'points', MultiPoint: 'points', LineString: 'lines', MultiLineString: 'lines', Polygon: 'polygons', MultiPolygon: 'polygons' };
  function cleanProps(p) {
    const out = {};
    for (const [k, v] of Object.entries(p || {})) {
      if (STYLE_KEYS.test(k)) continue;
      // descriptions come as {"@type": "html", value: "…"}: keep the text itself
      const val = v && typeof v === 'object' && 'value' in v ? v.value : v;
      out[k] = val == null || typeof val !== 'object' ? val : JSON.stringify(val);
    }
    return out;
  }
  // One feature can hold mixed geometry (KML MultiGeometry); Shapefile needs one type per file, so split it.
  function splitFeature(f, push) {
    const g = f.geometry;
    if (!g) return;
    if (g.type !== 'GeometryCollection') { if (KIND_OF[g.type]) push(KIND_OF[g.type], { type: 'Feature', properties: cleanProps(f.properties), geometry: g }); return; }
    const byKind = {};
    for (const part of g.geometries || []) {
      if (part.type === 'GeometryCollection') { splitFeature({ properties: f.properties, geometry: part }, push); continue; }
      const k = KIND_OF[part.type];
      if (k) (byKind[k] = byKind[k] || []).push(part);
    }
    const multi = { points: 'MultiPoint', lines: 'MultiLineString', polygons: 'MultiPolygon' };
    for (const [k, parts] of Object.entries(byKind)) {
      const coords = parts.flatMap((pt) => (pt.type.startsWith('Multi') ? pt.coordinates : [pt.coordinates]));
      push(k, { type: 'Feature', properties: cleanProps(f.properties), geometry: { type: multi[k], coordinates: coords } });
    }
  }
  // KML from many tools is not strictly valid XML (undeclared gx:/xsi: prefixes, a bare "&" in a name,
  // control characters, text before the first tag). Google Earth opens such files, so repair and retry
  // once before saying the file is not KML (4 such failures on 2026-12-12/13).
  const KNOWN_NS = { gx: 'http://www.google.com/kml/ext/2.2', xsi: 'http://www.w3.org/2001/XMLSchema-instance', atom: 'http://www.w3.org/2005/Atom', xal: 'urn:oasis:names:tc:ciq:xsdschema:xAL:2.0', kml: 'http://www.opengis.net/kml/2.2' };
  function repairKml(text) {
    let t = text.replace(/^[\s\S]*?(?=<(\?xml|kml|[A-Za-z_]))/, '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
    t = t.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
    const used = new Set();
    for (const m of t.matchAll(/<\/?([A-Za-z_][\w.-]*):[A-Za-z_]/g)) used.add(m[1]);
    for (const m of t.matchAll(/\s([A-Za-z_][\w.-]*):[A-Za-z_][\w.-]*\s*=/g)) if (m[1] !== 'xmlns' && m[1] !== 'xml') used.add(m[1]);
    const missing = [...used].filter((p) => !new RegExp(`xmlns:${p}\\s*=`).test(t));
    if (missing.length) {
      const decl = missing.map((p) => ` xmlns:${p}="${KNOWN_NS[p] || 'urn:x-' + p}"`).join('');
      t = t.replace(/<(?!\?|!)([A-Za-z_][\w.:-]*)/, (m0) => m0 + decl); // first element = root
    }
    return t;
  }
  function parseKml(text) {
    const bad = (d) => d.getElementsByTagName('parsererror').length > 0;
    let doc = new DOMParser().parseFromString(text, 'text/xml');
    if (bad(doc)) { const fixed = new DOMParser().parseFromString(repairKml(text), 'text/xml'); if (!bad(fixed)) doc = fixed; }
    return doc;
  }
  function kmlToLayers(text, stem) {
    const doc = parseKml(text);
    if (doc.getElementsByTagName('parsererror').length || !doc.getElementsByTagName('kml').length && !doc.getElementsByTagName('Placemark').length) {
      throw new Error("This doesn't look like a valid KML file. It may be damaged, or it may be a different format with a .kml name.");
    }
    let node = toGeoJSON.kmlWithFolders(doc);
    // skip wrapper folders (Google Earth often nests everything in one folder)
    while (node.children.length === 1 && node.children[0].type === 'folder') node = node.children[0];
    const groups = new Map(); // group name -> {points: [], lines: [], polygons: []}
    const used = new Map();
    const collect = (n, group) => {
      for (const c of n.children || []) {
        if (c.type === 'folder') collect(c, group);
        else splitFeature(c, (kind, feat) => {
          if (!groups.has(group)) groups.set(group, {});
          (groups.get(group)[kind] = groups.get(group)[kind] || []).push(feat);
        });
      }
    };
    for (const c of node.children) {
      if (c.type === 'folder') {
        let name = String(c.meta?.name || 'Folder').trim() || 'Folder';
        const n = (used.get(name) || 0) + 1; used.set(name, n);
        if (n > 1) name = `${name} ${n}`;
        collect(c, name);
      } else collect({ children: [c] }, stem);
    }
    const layersOut = [];
    for (const [group, kinds] of groups) {
      const ks = ['points', 'lines', 'polygons'].filter((k) => kinds[k]);
      for (const k of ks) {
        const name = ks.length > 1 ? `${group} (${isId ? { points: 'titik', lines: 'garis', polygons: 'poligon' }[k] : k})` : group;
        // a layer mixing LineString and MultiLineString is typed "unknown" by GDAL: make them all multipart
        const feats = kinds[k];
        if (feats.some((f) => f.geometry.type.startsWith('Multi')) && feats.some((f) => !f.geometry.type.startsWith('Multi'))) {
          for (const f of feats) if (!f.geometry.type.startsWith('Multi')) f.geometry = { type: `Multi${f.geometry.type}`, coordinates: [f.geometry.coordinates] };
        }
        layersOut.push({ name, text: JSON.stringify({ type: 'FeatureCollection', name, features: feats }) });
      }
    }
    if (!layersOut.length) throw new Error('No points, lines or polygons were found in this KML. It may contain only images (ground overlays), network links or styles.');
    return layersOut;
  }
  let originalKml = null; // the KML stored inside the last KMZ, offered as-is (keeps styles)
  // GPX: waypoints, tracks and routes become separate layers
  function gpxToLayers(text) {
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length || !doc.getElementsByTagName('gpx').length) {
      throw new Error("This doesn't look like a valid GPX file. It may be damaged, or it may be a different format with a .gpx name.");
    }
    const groups = { Waypoints: [], Tracks: [], Routes: [] };
    for (const f of toGeoJSON.gpx(doc).features) {
      const t = f.properties?._gpxType;
      splitFeature(f, (kind, feat) => {
        delete feat.properties._gpxType;
        (kind === 'points' ? groups.Waypoints : t === 'rte' ? groups.Routes : groups.Tracks).push(feat);
      });
    }
    const out = Object.entries(groups).filter(([, fs]) => fs.length).map(([name, feats]) => {
      if (name !== 'Waypoints') for (const f of feats) if (f.geometry.type === 'LineString') f.geometry = { type: 'MultiLineString', coordinates: [f.geometry.coordinates] };
      return { name, text: JSON.stringify({ type: 'FeatureCollection', name, features: feats }) };
    });
    if (!out.length) throw new Error('No waypoints, tracks or routes were found in this GPX file.');
    return out;
  }
  // GeoJSON / JSON: split features by geometry kind so every layer can go to Shapefile;
  // a legacy "crs" member (e.g. EPSG:3857) is kept and passed on.
  function geojsonToLayers(text, stem) {
    let obj;
    try { obj = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (_) {
      throw new Error('This is not a valid GeoJSON file: it could not be read as JSON. It may be damaged or incomplete.');
    }
    const feats = [];
    const add = (o) => {
      if (!o || typeof o !== 'object') return;
      if (o.type === 'FeatureCollection' && Array.isArray(o.features)) o.features.forEach(add);
      else if (o.type === 'Feature') feats.push(o);
      else if (typeof o.type === 'string' && (o.coordinates || o.geometries)) feats.push({ type: 'Feature', properties: {}, geometry: o });
    };
    if (Array.isArray(obj)) obj.forEach(add); else add(obj);
    if (!feats.length) throw new Error('No points, lines or polygons were found in this GeoJSON file.');
    const name = obj?.crs?.properties?.name || '';
    const m = /EPSG[:]+(\d+)/i.exec(name);
    const crs = m && m[1] !== '4326' ? `EPSG:${m[1]}` : null;
    const kindOf = (g) => (!g ? 'table' : /Point/.test(g.type) ? 'points' : /Line/.test(g.type) ? 'lines' : /Polygon/.test(g.type) ? 'polygons' : 'mixed');
    const groups = {};
    for (const f of feats) (groups[kindOf(f.geometry)] = groups[kindOf(f.geometry)] || []).push(f);
    const kinds = Object.keys(groups);
    return kinds.map((k) => {
      const lname = kinds.length === 1 ? stem : `${stem} (${k})`;
      const fc = { type: 'FeatureCollection', name: lname, features: groups[k] };
      if (crs) fc.crs = obj.crs;
      return { name: lname, text: JSON.stringify(fc), crs };
    });
  }
  async function readKml(file) {
    originalKml = null;
    const ext = extOf(file.name);
    const stem = file.name.replace(/\.[^.]+$/, '') || 'layer';
    const bytes = new Uint8Array(await file.arrayBuffer());
    let text;
    if (ext !== 'gpx' && (ext === 'kmz' || (bytes[0] === 0x50 && bytes[1] === 0x4b))) {
      let entries;
      try { entries = fflate.unzipSync(bytes, { filter: (f) => /\.kml$/i.test(f.name) }); } catch (_) {
        throw new Error("This KMZ couldn't be unpacked. It may be damaged or incomplete. Try downloading it again.");
      }
      const names = Object.keys(entries).sort((a, b) => (a.split('/').length - b.split('/').length) || (/doc\.kml$/i.test(b) - /doc\.kml$/i.test(a)));
      if (!names.length) throw new Error('No KML file was found inside this KMZ.');
      text = new TextDecoder().decode(entries[names[0]]);
      originalKml = { name: `${stem}.kml`, bytes: entries[names[0]] };
    } else {
      text = new TextDecoder().decode(bytes);
    }
    if (ext === 'gpx') return gpxToLayers(text);
    return kmlToLayers(text, stem);
  }

  const trySurvey = $('#try-survey');
  let sampleRequest;
  let viewingSample = false;

  function tooBig(mb) {
    setStatus(`This file is ${mb.toFixed(0)} MB. The current limit is ${CFG.maxFileMB} MB so your browser does not run out of memory.`, 'error');
    document.querySelectorAll('.status.extra').forEach((e) => e.remove());
    const p = document.createElement('p');
    p.className = 'status extra';
    p.append(w('Would you pay to convert larger files?'), ' ', voteButton('big_file', 'Yes, count my vote'));
    status.after(p);
  }

  // Reads one source (a single file, or the parts of loose shapefiles) and returns its layers.
  async function openLayers(files) {
    const file = files[0];
    const ext = files.length > 1 ? 'shpset' : extOf(file.name);
    const say = (msg) => { if (!batch) setStatus(msg, 'busy'); };
    if (ext === 'geojson' || ext === 'json') {
      say(`Reading ${file.name}…`);
      originalKml = null;
      return call('openGeojson', { layers: geojsonToLayers(await file.text(), file.name.replace(/\.[^.]+$/, '') || 'layer') });
    }
    if (ext === 'kml' || ext === 'kmz' || ext === 'gpx') {
      say(`Reading ${file.name}…`);
      return call('openGeojson', { layers: await readKml(file) });
    }
    if (ext === 'xls') throw new Error('Old Excel .xls files cannot be read here. In Excel, choose File > Save As > Excel Workbook (.xlsx) or CSV, then open that file.');
    if (/^(csv|xlsx|txt)$/.test(ext)) return call('openTable', { file });
    if (files.length > 1 || SHP_PART.test(file.name)) return call('openFiles', { files });
    return call('open', { file });
  }

  // ---- Several files at once: each file is opened, converted and added to one .zip, one after another ----
  const SHP_PART = /\.(shp|shx|dbf|prj|cpg|sbn|sbx|qpj|qix|shp\.xml)$/i;
  const CONVERTIBLE = /\.(lpkx?|mpkx?|zip|7z|kml|kmz|gpx|geojson|json|csv|xlsx|shp)$/i;
  // The parts of one shapefile (roads.shp, roads.dbf…) count as one item; every other file is its own item.
  function batchItems(files) {
    const items = [];
    const sets = new Map();
    for (const f of files) {
      if (f.name.startsWith('._') || f.name === '.DS_Store') continue;
      if (!SHP_PART.test(f.name)) { items.push({ name: f.name, stem: f.name.replace(/\.[^.]+$/, '') || 'file', files: [f] }); continue; }
      const stem = f.name.replace(SHP_PART, '');
      if (!sets.has(stem.toLowerCase())) { const it = { name: `${stem}.shp`, stem, files: [] }; sets.set(stem.toLowerCase(), it); items.push(it); }
      sets.get(stem.toLowerCase()).files.push(f);
    }
    return items.filter((it) => it.files.some((f) => !SHP_PART.test(f.name) || /\.shp$/i.test(f.name)));
  }
  const countBucket = (n) => (n <= 10 ? '2-10' : n <= 50 ? '11-50' : n <= 200 ? '51-200' : 'gt200');
  const mbOf = (files) => files.reduce((s, f) => s + f.size, 0) / 1e6;

  function closeBatch() {
    if (batch) { batch.stop = true; batch.closed = true; batch.el.remove(); batch = null; formatEl.disabled = false; }
  }
  function showBatch(items) {
    closeBatch();
    panel.hidden = true;
    mapEl.hidden = true;
    layers = [];
    bigFileHint = '';
    document.querySelectorAll('.status.extra').forEach((e) => e.remove());
    const mb = mbOf(items.flatMap((it) => it.files));
    const kinds = [...new Set(items.map((it) => extOf(it.name)))];
    const el = document.createElement('div');
    el.className = 'batch';
    const list = document.createElement('ul');
    list.className = 'batch-list';
    for (const it of items) {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'batch-name';
      name.textContent = it.name;
      it.state = document.createElement('span');
      it.state.className = 'batch-state muted';
      li.append(name, it.state);
      list.append(li);
      it.row = li;
    }
    const actions = document.createElement('div');
    actions.className = 'actions';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'batch-convert';
    btn.className = 'btn-primary';
    btn.textContent = w('Convert all & download');
    const note = document.createElement('span');
    note.className = 'actions-note';
    note.textContent = w('One .zip with all results. The files are converted on this device.');
    actions.append(btn, note);
    el.append(list, actions);
    panel.before(el);
    batch = { items, el, btn, running: false, stop: false, closed: false };
    const b = batch;
    btn.addEventListener('click', () => {
      if (b.running) { b.stop = true; btn.disabled = true; return; }
      runBatch(b);
    });
    tool.classList.add('has-result');
    openMsg = `${items.length} files selected (${mb < 1 ? Math.max(1, Math.round(mb * 1000)) + ' KB' : mb.toFixed(1) + ' MB'}). Check the output format above, then convert them all.`;
    statusFrom = 'open';
    setStatus(openMsg, 'ok');
    track('batch_selected', `batch:${kinds.length > 1 ? 'mixed' : kinds[0]}:${countBucket(items.length)}`);
  }

  async function runBatch(b) {
    const format = formatEl.value;
    const n = b.items.length;
    b.running = true;
    b.stop = false;
    b.btn.textContent = w('Stop and keep what is done');
    formatEl.disabled = true;
    clearExportNotes();
    document.querySelectorAll('.status.extra').forEach((e) => e.remove());
    statusFrom = 'export';
    for (const it of b.items) { it.state.textContent = ''; it.row.className = ''; }
    // the .zip is written piece by piece, so only compressed results stay in memory
    const chunks = [];
    let zipErr = null;
    const zip = new fflate.Zip((err, data) => { if (err) zipErr = err; else chunks.push(data); });
    const add = (name, bytes) => {
      const entry = /\.(kmz|xlsx)$/i.test(name) ? new fflate.ZipPassThrough(name) : new fflate.ZipDeflate(name, { level: 6 });
      zip.add(entry);
      entry.push(new Uint8Array(bytes), true);
      if (zipErr) throw zipErr;
    };
    const listEl = b.el.querySelector('.batch-list'); // scroll the list itself, never the page
    const showRow = (row) => { listEl.scrollTop = row.offsetTop - listEl.offsetTop - listEl.clientHeight / 2; };
    const taken = new Set();
    const unique = (name, set) => { let u = name; for (let k = 2; set.has(u.toLowerCase()); k++) u = `${name}_${k}`; set.add(u.toLowerCase()); return u; };
    const tidy = (s) => (format === 'shp' ? shpName(s) : niceName(s));
    let ok = 0;
    let done = 0;
    let expectedLayers = 0, convertedLayers = 0, skippedLayers = 0, failedLayers = 0;
    const manifest = [];
    let flattened = false;
    let noPrj = false;
    const broken = [];
    for (const it of b.items) {
      if (b.stop) break;
      setStatus(`Converting file ${done + 1} of ${n}: ${it.name}`, 'busy');
      it.state.textContent = w('Converting…');
      showRow(it.row);
      let kept = 0;
      const notes = [];
      let bad = '';
      try {
        const mb = mbOf(it.files);
        if (mb > CFG.maxFileMB) throw new Error(`This file is ${mb.toFixed(0)} MB. The current limit is ${CFG.maxFileMB} MB so your browser does not run out of memory.`);
        const found = await openLayers(it.files);
        if (b.closed) return;
        const use = found.filter((l) => l.featureCount !== 0);
        if (!use.length) throw new Error('This file has no features in it.');
        expectedLayers += use.length;
        track('open_ok', `batch:${extOf(it.name)}`);
        const base = unique(tidy(it.stem), taken);
        const inside = new Set();
        for (const l of use) {
          const fmt = !l.geometryType ? 'csv' : format === 'kmz' ? 'kml' : format;
          let r;
          try { r = await convertLayer(l, fmt, format); } catch (err) {
            if (b.closed) return;
            if (/GPX can only hold points/.test(err.message)) { skippedLayers++; notes.push(`${l.name}: polygons skipped`); track('export_skip', `gpx:${geomKey(l.geometryType)}`); } else { failedLayers++; notes.push(`${l.name}: ${err.message}`); bad = bad || err.message; track('export_fail', `${exportErrKind(err.message)}:${format}:${geomKey(l.geometryType)}`); }
            continue;
          }
          if (b.closed) return;
          if (r.flattened) flattened = true;
          if (r.lost) notes.push(`${l.name}: ${r.lost} empty shapes`);
          if (l.geometryType && !l.crs) noPrj = true;
          // one layer takes the name of its file; a shapefile (several parts) or several layers go into a folder
          const nice = use.length === 1 ? base : unique(tidy(l.displayName || l.name), inside);
          const folder = use.length > 1 || r.files.length > 1 ? `${base}/` : '';
          for (const f of r.files) add(folder + outFileName(f.name, r.layer, nice), f.bytes);
          kept++;
          convertedLayers++;
        }
      } catch (err) {
        if (b.closed) return;
        if (zipErr) { bad = zipErr.message; break; }
        bad = err.message;
        notes.push(err.message);
        track('open_fail', `batch:${errKind(err.message)}:${extOf(it.name)}`);
      }
      done++;
      manifest.push([it.name, kept + ' layer(s) exported', ...notes].join(' — '));
      if (kept) ok++;
      if (bad) broken.push({ it, msg: bad });
      it.row.className = kept ? (notes.length ? 'part' : 'done') : 'failed';
      it.state.textContent = [kept ? (kept === 1 ? w('Done') : tr(`Done, ${kept} layers`)) : w('Not converted'), ...notes.map(tr)].join('. ').replace(/\.\. /g, '. ');
    }
    b.running = false;
    b.btn.disabled = false;
    b.btn.textContent = w('Convert all & download');
    formatEl.disabled = false;
    tool.classList.add('has-result'); // a crashed engine takes the class away
    const issue = b.items.find((it) => ['failed', 'part'].includes(it.row.className));
    if (issue) showRow(issue.row);
    if (zipErr) {
      setStatus(isId ? 'ZIP gagal dibuat. Coba dengan lebih sedikit file.' : 'Could not create a ZIP. Try fewer files.', 'error');
      track('export_fail', 'batch:zip');
      return;
    }
    if (!ok) {
      setStatus(done ? 'None of these files could be converted. The reason is next to each file.' : 'Stopped. Nothing was converted.', done ? 'error' : '');
      if (skippedLayers) setStatus(isId ? 'GPX tidak mendukung poligon. Pilih KML atau GeoJSON.' : 'GPX cannot store polygons. Choose KML or GeoJSON.', 'error');
      if (broken.length) addReportLink('file', broken[0].msg);
      return;
    }
    const partial = ok < n || convertedLayers < expectedLayers;
    if (partial || issue) {
      // This report stays in the downloaded ZIP. Never send file or layer names to analytics.
      manifest.unshift(`Files processed: ${done}/${n}. Layers exported: ${convertedLayers}/${expectedLayers}. Skipped: ${skippedLayers}. Failed: ${failedLayers}.`);
      if (skippedLayers) manifest.push('GPX does not support polygons. Choose KML or GeoJSON to keep them.');
      if (done < n) manifest.push('Not processed:', ...b.items.slice(done).map((it) => it.name));
      add('conversion-report.txt', new TextEncoder().encode(manifest.join('\n')));
    }
    zip.end();
    if (zipErr) {
      setStatus(isId ? 'ZIP gagal dibuat.' : 'Could not finish the ZIP.', 'error');
      track('export_fail', 'batch:zip');
      return;
    }
    download(`geounpack_${format}_${ok}_files.zip`, chunks, 'application/zip');
    let msg = ok === n ? `Done: all ${n} files converted. Check your downloads folder.` : `Done: ${ok} of ${n} files converted. Check your downloads folder.`;
    if (partial) {
      msg = isId
        ? `Konversi sebagian. File dengan hasil: ${ok}/${n}. Layer diekspor: ${convertedLayers}/${expectedLayers}. Dilewati: ${skippedLayers}. Gagal: ${failedLayers}. Lihat conversion-report.txt di ZIP.`
        : `Partial conversion. Files with results: ${ok}/${n}. Layers exported from opened files: ${convertedLayers}/${expectedLayers}. Skipped: ${skippedLayers}. Failed: ${failedLayers}. See conversion-report.txt in the ZIP.`;
      if (skippedLayers) msg += isId ? ' Untuk poligon, pilih KML atau GeoJSON.' : ' To keep polygons, choose KML or GeoJSON.';
    }
    if (done < n) msg += ' You stopped before the end.';
    if (noPrj && ['kml', 'kmz', 'geojson'].includes(format)) msg += ' This data had no coordinate system (.prj), so the coordinates were kept as they are; if it lands in the wrong place, the original was not in longitude/latitude.';
    if (format === 'shp') msg += ' Note: Shapefile field names are limited to 10 characters and very large numbers can be truncated; use GeoPackage or GeoJSON if exact values matter.';
    if (flattened) msg += ' This format has no arcs, so arcs were converted to line segments and heights (Z) were left out; GeoPackage keeps both.';
    track('export_ok', `batch:${format}:${countBucket(ok)}${partial ? ':partial' : ''}`);
    const report = broken.find((x) => !/^(memory|ref_only|raster|tiles)$/.test(errKind(x.msg)));
    if (report) msg += ' If you can share a file that failed, we will look into it:';
    setStatus(msg, partial ? 'partial' : 'ok');
    if (report) addReportLink('file', report.msg);
  }

  async function handleFiles(list, sample = false, via = '') {
    let files = [...(list || [])];
    if (!files.length) return;
    sampleRequest?.abort();
    closeBatch();
    if (files.length > 1 && files.some((f) => !SHP_PART.test(f.name))) {
      const items = batchItems(files);
      if (items.length > 1) {
        const total = mbOf(files);
        if (total > CFG.maxBatchMB) {
          panel.hidden = true;
          tool.classList.remove('has-result');
          document.querySelectorAll('.status.extra').forEach((e) => e.remove());
          track('open_fail', `too_big:batch:${bigBucket(total)}`);
          setStatus(`Together these files are ${total.toFixed(0)} MB. The limit for one batch is ${CFG.maxBatchMB} MB so your browser does not run out of memory. Convert them in smaller groups.`, 'error');
          return;
        }
        showBatch(items);
        warm();
        return;
      }
      if (items.length === 1) files = items[0].files; // e.g. one .kml picked together with a stray .prj
    }
    const file = files[0];
    const mb = files.reduce((t, f) => t + f.size, 0) / 1e6;
    const ext = files.length > 1 ? 'shpset' : extOf(file.name);
    const label = files.length > 1 ? `${files.length} files` : file.name;
    if (mb > CFG.maxFileMB) {
      track('open_fail', `too_big:${via || ext}:${bigBucket(mb)}`);
      tooBig(mb);
      return;
    }
    panel.hidden = true;
    mapEl.hidden = true;
    tool.classList.remove('has-result');
    statusFrom = '';
    document.querySelectorAll('.status.extra').forEach((e) => e.remove());
    bigFileHint = mb > CFG.bigFileMB
      ? ` This is a large file (${mb.toFixed(0)} MB): opening and converting can take 1–2 minutes. Keep this tab open; it is still working.`
      : '';
    setStatus(`Opening ${label}…`, 'busy');
    try {
      layers = await openLayers(files);
      viewingSample = sample;
      const okExt = /^(lpkx?|mpkx?|zip|7z|kml|kmz|gpx|geojson|json|shpset|shp|csv|xlsx)$/.test(ext) ? ext : 'other';
      track('open_ok', sample ? 'sample' : `${via || okExt}:${sizeBucket(mb)}${layers.some((l) => l.rebuilt) ? ':rebuilt-' + [...new Set(layers.flatMap((l) => l.rebuilt || []))].sort().join('-') : ''}`);
      renderLayers();
      renderSelectAll();
      renderProLine();
      panel.hidden = false;
      // the big upload box has done its job: shrink it to a thin bar so the layer list, the convert
      // button and the map are in view, and scroll there if they still are not
      tool.classList.add('has-result');
      requestAnimationFrame(() => {
        const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (exportBtn.getBoundingClientRect().bottom > window.innerHeight || tool.getBoundingClientRect().top < 0) tool.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      });
      const geomCount = layers.filter((l) => l.geometryType).length;
      const noPrj = layers.some((l) => l.geometryType && !l.crs);
      openMsg = `${label}: ${layers.length} ${layers.length === 1 ? 'layer' : 'layers'} found (${geomCount} with geometry). Tick the ones you need, then convert.`;
      statusFrom = 'open';
      setStatus(openMsg, 'ok');
      // missing shapefile parts: say so on its own line, so the map preview's messages don't replace it
      const rebuiltNote = layers.some((l) => l.rebuilt?.includes('dbf'))
        ? 'The .dbf file was missing, so there are no attributes: only the shapes and a record number. To keep the attribute table, select the .dbf (and .shx) together with the .shp.'
        : layers.some((l) => l.rebuilt?.includes('shx')) ? 'The .shx index file was missing and has been rebuilt from the .shp.' : '';
      const prjNote = noPrj ? 'No coordinate system was found (missing .prj file): KML, KMZ and GeoJSON output will assume the coordinates are already longitude/latitude. If the shapes end up in the wrong place, add the .prj file.' : '';
      for (const note of [prjNote, rebuiltNote].filter(Boolean).reverse()) { const p = document.createElement('p'); p.className = 'status extra'; p.textContent = tr(note); status.after(p); }
      if (originalKml) {
        // shown in its own line so the map preview's status messages don't replace it
        const p = document.createElement('p');
        p.className = 'status extra';
        const a = document.createElement('button');
        a.type = 'button'; a.className = 'link';
        a.textContent = w('Download the original KML inside this KMZ');
        const kmlFile = originalKml;
        a.addEventListener('click', () => { download(kmlFile.name, kmlFile.bytes, 'application/vnd.google-earth.kml+xml'); track('export_ok', 'kml:original'); });
        p.append(a, w(' (unchanged, keeps its styles and folders).'));
        status.after(p);
      }
      const first = layers[firstGeomIndex()];
      if (first) showPreview(first);
    } catch (err) {
      const kind = errKind(err.message);
      track('open_fail', `${kind}:${ext}:${files.length > 1 ? 'set' : await signature(file)}:${sizeBucket(mb)}`);
      // memory limits and packages without vector data are not bugs: no "send us the file"
      const expected = /^(memory|ref_only|raster|tiles)$/.test(kind);
      setStatus(err.message + (expected ? '' : ' If you can share this file, we will look into why it does not open:'), 'error');
      if (!expected) addReportLink('file', err.message);
    }
  }

  const shpName = (s) => niceName(s).replace(/[\s()[\]{}&,;'"]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'layer';
  async function convertLayer(l, fmt, format, limit) {
    const r = await call('export', { source: l.source, layer: l.name, format: fmt, limit, hasGeometry: !!l.geometryType, noCrs: !!l.geometryType && !l.crs, geometryType: l.geometryType, hasGeometryCols: true });
    if (fmt === 'kml' && format === 'kmz') {
      // KMZ is a zip holding one KML named doc.kml; Google Earth and My Maps open it directly
      r.files = [{ name: `${r.layer}.kmz`, bytes: fflate.zipSync({ 'doc.kml': new Uint8Array(r.files[0].bytes) }, { level: 6 }) }];
      r.ext = 'kmz';
    }
    return r;
  }

  async function doExport() {
    const sel = selected();
    if (!sel.length) return setStatus('Select at least one layer to export.', 'error');
    const format = formatEl.value;
    const isUnlocked = unlocked();
    if (!isUnlocked && sel.length > 1) {
      return setStatus('The free version exports one layer at a time. Unlock this file to export all layers at once.', 'error');
    }
    exportBtn.disabled = true;
    clearExportNotes();
    statusFrom = 'export';
    try {
      const zipEntries = {};
      const usedFolders = new Set();
      const failed = []; // one bad layer must not cost the user all the others
      let okCount = 0;
      let flattened = false; // arcs with heights had to be written as 2D line segments
      const lost = []; // layers with shapes the format could not take even so
      let single = null;
      for (const l of sel) {
        const fmt = !l.geometryType ? 'csv' : format === 'kmz' ? 'kml' : format;
        const limit = !isUnlocked && l.featureCount > CFG.freeFeatureLimit ? CFG.freeFeatureLimit : undefined;
        let r;
        try {
          r = await convertLayer(l, fmt, format, limit);
        } catch (err) {
          // a format's own limit (GPX has no polygons) is not a fault: counted apart, and no "send us the file"
          const limit_ = /GPX can only hold points/.test(err.message);
          failed.push({ l, fmt, msg: err.message, limit: limit_ });
          if (limit_) track('export_skip', `gpx:${geomKey(l.geometryType)}`);
          else track('export_fail', `${exportErrKind(err.message)}:${format}:${geomKey(l.geometryType)}`);
          continue;
        }
        okCount++;
        if (r.flattened) flattened = true;
        if (r.lost) lost.push(`${l.name} (${r.lost})`);
        // Shapefile names with spaces or brackets break some upload forms (ArcGIS Online, Indonesia's OSS): use underscores
        const nice = format === 'shp' ? shpName(l.name) : niceName(l.name);
        if (r.files.length === 1 && sel.length === 1) {
          single = { r, nice };
        } else if (sel.length === 1) {
          // one layer: its files go at the top of the zip, as upload forms expect (no folder inside)
          for (const f of r.files) zipEntries[outFileName(f.name, r.layer, nice)] = new Uint8Array(f.bytes);
        } else {
          // one folder per layer; two layers with the same name (from different geodatabases) must not overwrite each other
          let folder = nice;
          for (let n = 2; usedFolders.has(folder.toLowerCase()); n++) folder = `${nice}_${n}`;
          usedFolders.add(folder.toLowerCase());
          for (const f of r.files) zipEntries[`${folder}/${outFileName(f.name, r.layer, nice)}`] = new Uint8Array(f.bytes);
        }
      }
      if (single) {
        const f = single.r.files[0];
        download(f.name.includes('.') ? outFileName(f.name, single.r.layer, single.nice) : `${single.nice}.${single.r.ext}`, f.bytes);
      } else if (Object.keys(zipEntries).length) {
        const zipped = fflate.zipSync(zipEntries, { level: 6 });
        download(sel.length === 1 ? `${format === 'shp' ? Object.keys(zipEntries)[0].replace(/\.[^.]+$/, '') : niceName(sel[0].name)}_${format}.zip` : `geounpack_export_${format}.zip`, zipped, 'application/zip');
      }
      const skipped = failed.filter((x) => x.limit);
      const broken = failed.filter((x) => !x.limit);
      const skipNote = skipped.length ? `Skipped, because GPX cannot hold polygons: ${skipped.map((x) => x.l.name).join(', ')}. Choose KML or GeoJSON for polygon layers.` : '';
      const failNote = broken.length
        ? `${broken.length === sel.length ? 'Nothing could be converted' : `${broken.length} of ${sel.length} layers could not be converted`}: `
          + broken.map((x) => `${x.l.name} (${x.fmt.toUpperCase()}: ${x.msg})`).join('; ')
          + '. Try another format for those layers (GeoPackage keeps the most), or send us the file so we can fix it:'
        : '';
      const reportDetail = broken.map((x) => `${x.fmt.toUpperCase()}: ${x.msg}`).join('; ');
      // extra lines under the status, kept until the next export or format change
      const exportNote = (text, kind) => {
        const p = document.createElement('p');
        p.className = `status extra export-note ${kind}`;
        p.textContent = tr(text);
        const notes = document.querySelectorAll('.export-note');
        (notes.length ? notes[notes.length - 1] : status).after(p);
        return p;
      };
      if (!okCount) {
        if (!broken.length) {
          setStatus('Nothing was converted: GPX can only hold points (waypoints) and lines (tracks), not polygons. Choose KML or GeoJSON for polygon layers.', 'error');
          return;
        }
        setStatus(failNote, 'error');
        addReportLink('layer', reportDetail);
        if (skipNote) exportNote(skipNote, 'warn');
        return;
      }
      let msg = failed.length ? `Done: ${okCount} of ${sel.length} layers converted. Check your downloads folder.` : 'Done. Check your downloads folder.';
      if (['kml', 'kmz', 'geojson'].includes(format) && sel.some((l) => l.geometryType && !l.crs)) msg += ' This data had no coordinate system (.prj), so the coordinates were kept as they are; if it lands in the wrong place, the original was not in longitude/latitude.';
      if (format === 'xlsx') msg += ' Points get longitude and latitude columns; lines and polygons get their shape as WKT text in a geometry_wkt column.';
      if (format === 'gpx') msg += ' Points become waypoints and lines become tracks; other attributes are stored as GPX extensions. Polygons cannot be saved as GPX.';
      if (format === 'csv' && sel.some((l) => /point/i.test(l.geometryType || '') && l.crs === 'EPSG:4326' && l.sourceLabel === l.name)) msg += ' Point layers from KML or GPX get X (longitude) and Y (latitude) columns.';
      if (format === 'kmz') msg += ' Open the .kmz in Google Earth, or import it into Google My Maps (My Maps accepts up to about 2,000 features per layer).';
      if (format === 'shp') msg += ' Note: Shapefile field names are limited to 10 characters and very large numbers can be truncated; use GeoPackage or GeoJSON if exact values matter.';
      if (format !== 'csv' && sel.some((l) => !l.geometryType && !failed.some((x) => x.l === l))) msg += ' Tables without geometry were saved as CSV.';
      if (flattened) msg += ' This format has no arcs, so arcs were converted to line segments and heights (Z) were left out; GeoPackage keeps both.';
      if (!isUnlocked && sel.some((l) => l.featureCount > CFG.freeFeatureLimit)) msg += ` The free version exported the first ${CFG.freeFeatureLimit.toLocaleString()} features.`;
      track('export_ok', `${viewingSample ? 'sample:' : ''}${format}:${sel.length > 1 ? 'multi' : 'single'}${broken.length ? ':partial' : skipped.length ? ':skipped' : ''}`);
      // what worked stays green; what was skipped or failed gets its own line
      setStatus(msg, 'ok');
      if (skipNote) exportNote(skipNote, 'warn');
      if (lost.length) exportNote(`Some shapes could not be written in this format and are empty: ${lost.join(', ')}. Try GeoPackage for these layers.`, 'error');
      if (skippedLayers) setStatus(isId ? 'GPX tidak mendukung poligon. Pilih KML atau GeoJSON.' : 'GPX cannot store polygons. Choose KML or GeoJSON.', 'error');
      if (broken.length) addReportLink('layer', reportDetail, exportNote(failNote, 'error'));
    } catch (err) {
      track('export_fail', `${exportErrKind(err.message)}:${format}:app`);
      setStatus(err.message, 'error');
    } finally {
      exportBtn.disabled = false;
    }
  }

  // "Try a sample file" under the box on every page. The LPK-to-Shapefile page has its own example block
  // in its HTML (#try-survey); every other page gets the button here, with the sample that fits the page.
  let sampleBtn = trySurvey;
  if (!sampleBtn && CFG.sample) {
    const p = document.createElement('p');
    p.className = 'sample';
    sampleBtn = document.createElement('button');
    sampleBtn.type = 'button';
    sampleBtn.className = 'btn-sample';
    sampleBtn.textContent = w('Try a sample file');
    p.append(w('No file at hand?'), ' ', sampleBtn);
    drop.after(p);
  }
  sampleBtn?.addEventListener('click', async () => {
    if (status.classList.contains('busy') || exportBtn.disabled && !panel.hidden) return;
    sampleBtn.disabled = true;
    sampleRequest = new AbortController();
    setStatus('Loading the sample file…', 'busy');
    try {
      const url = $('#survey-download')?.href || CFG.sample.url;
      const response = await fetch(url, { signal: sampleRequest.signal });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      await handleFiles([new File([blob], (!$('#survey-download') && CFG.sample?.name) || 'survey.lpk')], true);
    } catch (err) {
      if (err.name !== 'AbortError') setStatus('Could not load the sample file. Check your connection and try again.', 'error');
    } finally {
      sampleRequest = null;
      sampleBtn.disabled = false;
    }
  });
  sampleBtn?.addEventListener('pointerenter', warm);

  // A folder dropped on the page (typically a .gdb, which is a folder): read its files and zip them here,
  // then open that like a zipped geodatabase. Nothing is uploaded.
  async function entryFiles(entry, prefix, out) {
    if (entry.isFile) {
      out.push([prefix + entry.name, await new Promise((res, rej) => entry.file(res, rej))]);
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      for (;;) {
        const batch = await new Promise((res, rej) => reader.readEntries(res, rej));
        if (!batch.length) break;
        for (const e of batch) await entryFiles(e, `${prefix}${entry.name}/`, out);
      }
    }
  }
  async function handleFolder(entries) {
    sampleRequest?.abort();
    setStatus('Reading the folder…', 'busy');
    let zipped;
    let name;
    try {
      const found = [];
      for (const en of entries) await entryFiles(en, '', found);
      if (!found.length) throw new Error('This folder is empty.');
      const mb = found.reduce((t, [, f]) => t + f.size, 0) / 1e6;
      if (mb > CFG.maxFileMB) {
        track('open_fail', `too_big:folder:${bigBucket(mb)}`);
        tooBig(mb);
        return;
      }
      // a folder of separate files (e.g. 60 KMLs) is a batch; a .gdb or shapefiles stay one source
      const single = found.map(([, f]) => f).filter((f) => CONVERTIBLE.test(f.name) && !f.name.startsWith('._'));
      if (single.length > 1 && !found.some(([path]) => /\.gdb\//i.test(path)) && single.some((f) => !/\.shp$/i.test(f.name))) {
        await handleFiles(found.map(([, f]) => f).filter((f) => CONVERTIBLE.test(f.name) || SHP_PART.test(f.name)));
        return;
      }
      const tree = {};
      for (const [path, f] of found) tree[path] = [new Uint8Array(await f.arrayBuffer()), { level: 0 }];
      zipped = fflate.zipSync(tree);
      name = (entries.find((en) => en.isDirectory) || entries[0]).name;
    } catch (err) {
      track('open_fail', 'folder_read:folder');
      setStatus(/empty/.test(err.message || '') ? 'This folder is empty.' : 'This folder could not be read. Zip the folder and drop the .zip instead.', 'error');
      return;
    }
    await handleFiles([new File([zipped], `${name}.zip`)], false, 'folder');
  }
  function handleDrop(e) {
    // entries must be read now, while the drop event is still being handled
    const entries = [...(e.dataTransfer.items || [])].map((i) => (i.kind === 'file' && i.webkitGetAsEntry ? i.webkitGetAsEntry() : null)).filter(Boolean);
    if (entries.some((en) => en.isDirectory)) handleFolder(entries);
    else handleFiles(e.dataTransfer.files);
  }

  // events
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => {
    const f = [...input.files];
    input.value = ''; // so choosing the same file again (e.g. to retry) still fires 'change'
    handleFiles(f);
  });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', handleDrop);
  // A file dropped anywhere else on the page used to be opened by the browser itself (leaving the tool):
  // take it as if it had been dropped on the box.
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  window.addEventListener('dragenter', (e) => { if (hasFiles(e)) warm(); });
  window.addEventListener('dragover', (e) => { if (hasFiles(e)) { e.preventDefault(); drop.classList.add('over'); } });
  window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) drop.classList.remove('over'); });
  window.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    drop.classList.remove('over');
    if (!drop.contains(e.target)) handleDrop(e);
  });
  drop.addEventListener('pointerenter', warm);
  drop.addEventListener('focus', warm);
  layersEl.addEventListener('click', (e) => {
    const idx = e.target?.dataset?.preview;
    if (idx !== undefined) { e.preventDefault(); showPreview(layers[+idx]); }
  });
  exportBtn.addEventListener('click', doExport);
})();
