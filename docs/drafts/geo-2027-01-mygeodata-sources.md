# MyGeodata Converter — source notes for the /mygeodata-alternative/ rewrite

Read on 2026-12-26. Sources are MyGeodata's own pages only (mygeodata.cloud, help.mygeodata.cloud).
All wording below is paraphrased. "Verified" = the page was opened and read on that date through a
fetch tool (text only; two pages came from a stored copy, noted). Nobody signed up, uploaded or paid,
so nothing here was tested in practice.

## (a) Facts table

| # | Fact | Value | Source URL | Date read | Verified by opening the page |
|---|------|-------|-----------|-----------|------------------------------|
| 1 | Where conversion happens | Files are uploaded (drag-and-drop or browse) and archives are unpacked on their server; files are stored encrypted on Amazon Web Services and used only to process the request | https://mygeodata.cloud/faq ; https://mygeodata.cloud/converter/gdb-to-shp | 2026-12-26 | yes |
| 2 | Transfer security | Transfers use HTTPS | https://mygeodata.cloud/faq | 2026-12-26 | yes |
| 3 | How long uploaded files are kept | Deleted automatically after 31 days | https://mygeodata.cloud/faq ; https://mygeodata.cloud/ | 2026-12-26 | yes (home page from a stored copy dated 2026-12-25) |
| 4 | Who can access uploaded files | Only the user; technical support only at the user's request; site says data is not shared | https://mygeodata.cloud/faq | 2026-12-26 | yes |
| 5 | Retention in the privacy policy | not stated on their site (the privacy policy covers personal data, gives no retention period for uploaded files, no server location, no effective date; the 31-day figure is in the FAQ and converter pages only) | https://mygeodata.cloud/privacy-policy | 2026-12-26 | yes (stored copy, copy date unknown) |
| 6 | Server location / country | not stated on their site (only "AWS"; no region) | https://mygeodata.cloud/faq ; https://mygeodata.cloud/privacy-policy | 2026-12-26 | yes |
| 7 | Operator | GeoCzech, Inc.; footer address in Claymont, Delaware, USA | https://mygeodata.cloud/privacy-policy ; https://mygeodata.cloud/ | 2026-12-26 | yes |
| 8 | Data categories | Vector and raster, GIS and CAD | https://mygeodata.cloud/converter/ ; https://help.mygeodata.cloud/knowledge-base/getting-started-with-mygeodata-converter/ | 2026-12-26 | yes |
| 9 | Total number of formats | not stated on their site (lists end with "and many others"; the API page lists 22 vector output formats and 10+ raster ones, which is the API list, not a site-wide total) | https://mygeodata.cloud/converter/ ; https://mygeodata.cloud/docs/api | 2026-12-26 | yes |
| 10 | File geodatabase (.gdb) | Supported as input and output; upload the .gdb folder files or a ZIP/7z containing one or more GDBs | https://mygeodata.cloud/converter/gdb-to-shp ; https://mygeodata.cloud/converter/ | 2026-12-26 | yes |
| 11 | Layer packages (.lpk/.lpkx) | not stated on their site (no mention on the converter, GDB, API, FAQ or help pages; an on-site search for these terms returned no matching page) | https://mygeodata.cloud/converter/ | 2026-12-26 | yes (absence only; not tested by uploading) |
| 12 | Map packages (.mpk/.mpkx) | not stated on their site (same as row 11) | https://mygeodata.cloud/converter/ | 2026-12-26 | yes (absence only; not tested by uploading) |
| 13 | Free tier | 3 conversions and 5 MB per month, no sign-up, no card; one dataset = one conversion (a multi-file Shapefile counts as one); counted over a rolling 30 days | https://mygeodata.cloud/pricing | 2026-12-26 | yes |
| 14 | Paid subscriptions (per month, billed monthly, USD) | Basic $10: 200 MB, 30 conversions. Standard $25: 2 GB, 500 conversions, API. Premium $49: 100 GB, 10,000 conversions, API. Annual billing advertised as up to 30% lower; annual prices not listed | https://mygeodata.cloud/pricing | 2026-12-26 | yes |
| 15 | Other ways to pay | One-off payment per conversion (fee depends on dataset count, size and data type; no price list) and prepaid credits (no bundle prices listed; the page's estimator example shows 1 GB in 30 files = $42) | https://mygeodata.cloud/pricing | 2026-12-26 | yes |
| 16 | Maximum file size | 5 GB per upload; larger data should be compressed to ZIP or 7z first. Stated on the GDB converter page; the pricing page states only monthly quotas | https://mygeodata.cloud/converter/gdb-to-shp | 2026-12-26 | yes |
| 17 | Batch conversion | Listed as a feature ("bulk conversions"); several files or a ZIP/7z archive in one upload; each dataset counts toward the quota | https://mygeodata.cloud/converter/ ; https://mygeodata.cloud/converter/gdb-to-shp ; https://mygeodata.cloud/pricing | 2026-12-26 | yes |
| 18 | Coordinate system choice | Output coordinate system can be selected; the site says 7,000+ coordinate reference systems; API accepts EPSG codes, WKT or PROJ strings. KML, KMZ, GPX and GeoJSON output is always WGS 84 | https://help.mygeodata.cloud/knowledge-base/getting-started-with-mygeodata-converter/ ; https://mygeodata.cloud/converter/gdb-to-shp ; https://mygeodata.cloud/docs/api | 2026-12-26 | yes |
| 19 | Account requirement | Not needed for the free tier (guest use within limits). Sign-in exists (email, Google, Facebook) with conversion history and billing pages. Whether one-off payment needs an account: not stated on their site | https://mygeodata.cloud/pricing ; https://mygeodata.cloud/faq ; https://help.mygeodata.cloud/knowledge-base/getting-started-with-mygeodata-converter/ | 2026-12-26 | yes |
| 20 | API | Needs an API key and an active subscription; pricing page lists API under Standard and Premium | https://mygeodata.cloud/docs/api ; https://mygeodata.cloud/pricing | 2026-12-26 | yes |

Notes on the sources
- https://mygeodata.cloud/privacy returns an error; the working address is /privacy-policy.
- Their terms of service (last updated 2018-09-27) say payments are non-refundable, while their FAQ
  describes refunds. We should not write anything about refunds.
- Guessed addresses /converter/lpk-to-shp and /converter/mpk-to-shp return an error. That is weak
  evidence only; rows 11-12 stay "not stated", not "unsupported".
- Prices and limits change. Put "as read on 2026-12-26" next to them on our page and re-check before publishing.

## (b) Draft comparison table (English)

MyGeodata cells use the facts above. The Desktop QGIS column was NOT researched in this task: it is
general knowledge and each cell needs a QGIS documentation link before publishing.

| Situation | GeoUnpack | MyGeodata Converter | Desktop QGIS |
|-----------|-----------|---------------------|--------------|
| Data must not leave your computer | Runs in the browser; files are not uploaded (checkable in the browser Network panel) | Files are uploaded to its servers (AWS), stored encrypted, deleted after 31 days [faq] | Runs on your computer after installation; no upload |
| Esri package (.lpk/.lpkx/.mpk/.mpkx) or zipped .gdb under 150 MB | Opens all five directly; free, no account | .gdb: supported (also inside ZIP/7z). .lpk/.mpk: not stated on their site. Free tier covers 5 MB and 3 conversions a month; above that, paid [pricing] | Opens .gdb folders. Packages must be unzipped first (e.g. with 7-Zip) to reach the data inside (to verify) |
| File over 150 MB | Not supported (limit 150 MB) | Uploads up to 5 GB; paid plans from $10/month (200 MB) to $49/month (100 GB), or pay per conversion [gdb-to-shp, pricing] | Limited by your computer's memory and disk (to verify) |
| Raster data | Not supported | Supported (GeoTIFF, JPEG, PNG and others) [converter, api] | Supported |
| Need to choose the output coordinate system | Not available; output keeps the source coordinate system (confirm wording with the code) | Selectable; 7,000+ coordinate reference systems listed [help, gdb-to-shp] | Selectable in the export dialog |
| Many files at once | One file per run; no batch | Several files or a ZIP/7z in one upload; each dataset counts toward the monthly quota [converter, pricing] | Batch processing tool included (to verify) |
| Other formats | Inputs also include KML/KMZ, Shapefile, GPX, GeoJSON, Excel/CSV with coordinates. Outputs: Shapefile, GeoPackage, GeoJSON, KML, KMZ, CSV, GPX | Vector, raster and CAD formats such as DXF, DGN, MapInfo, GML; total count not stated on their site [converter, api] | Formats supported by GDAL/OGR (to verify) |

Source keys: [faq] https://mygeodata.cloud/faq · [pricing] https://mygeodata.cloud/pricing ·
[converter] https://mygeodata.cloud/converter/ · [gdb-to-shp] https://mygeodata.cloud/converter/gdb-to-shp ·
[help] https://help.mygeodata.cloud/knowledge-base/getting-started-with-mygeodata-converter/ ·
[api] https://mygeodata.cloud/docs/api

Also worth a row or a footnote: map preview in GeoUnpack shows the first 2,000 features per layer.

## (c) Current page copy: inaccurate or unsupported points

Entry: slug "mygeodata-alternative" in src/pages.json (updated 2026-12-06).

1. Compare table column is "Cloud converters", not MyGeodata Converter, although the page title and H1
   name MyGeodata. Cells "Varies" (twice) and "Usually for larger jobs" are not facts about any named
   product and have no source.
2. "Account required: Usually for larger jobs" — unsupported. Their pages say larger jobs require
   payment (subscription, one-off or credits); they state no account is needed for the free tier and do
   not state whether a one-off payment needs an account.
3. "Opens .lpk / .mpk packages: Varies" — for MyGeodata the accurate statement is "not stated on their site".
   Do not write "No" unless someone tests it.
4. "Raster data: Varies" — for MyGeodata it is "supported" per their pages.
5. Lead: "converts your file on its servers after you upload it" — supported (FAQ: stored on AWS). The
   page leaves out their stated safeguards (HTTPS, encrypted storage, deletion after 31 days, access
   only by the user). A neutral page should state them with the link.
6. "The data never leaves your machine" / "never sent anywhere" — consistent with the verified GeoUnpack
   facts. Note the engine itself is downloaded from cdn.geounpack.com (repo CLAUDE.md), so "no upload of
   your file" is the precise wording, not "no network requests".
7. Body: "GeoUnpack does one job: getting vector data out of .lpk, .lpkx, .mpk, .mpkx and zipped .gdb" —
   out of date. It also reads KML/KMZ, Shapefile, GPX, GeoJSON and Excel/CSV with coordinates.
8. Step 1 "Drop your Esri file" and description "for Esri files" — same narrowing as point 7 (acceptable
   as page focus, but the format list should be complete somewhere on the page).
9. Body: MyGeodata "can process files larger than a browser's memory allows" — unsupported wording. Their
   stated figure is 5 GB per upload; ours is 150 MB. Use the two numbers.
10. Body: "cover far more formats" — direction is supported, but no count exists on their site. Name the
    categories (raster, CAD) instead of a quantity claim.
11. Body: "offer coordinate-system options" — supported (7,000+ listed). The page never says plainly that
    GeoUnpack cannot choose the output coordinate system; it should.
12. Missing own limits: 150 MB limit, no batch, preview capped at 2,000 features per layer, no raster
    ("Not yet" implies a plan; use "Not supported" unless it is scheduled).
13. FAQ: "local conversion is simpler and safer" — evaluative, no source. Also "For very large files" has
    no number. Replace with the situations table.
14. QGIS cell "After extracting with 7-Zip" — not checked in this task; needs a source or a test.
15. Missing cost facts: MyGeodata's free tier is 5 MB and 3 conversions a month, so most Esri packages
    fall into paid use there. This is a verifiable difference the page does not mention; state it with
    the date and link, without comment.
16. "Looking for a MyGeodata Converter alternative for Esri packages?" implies MyGeodata handles Esri
    packages; their site does not say it does (.gdb only).
