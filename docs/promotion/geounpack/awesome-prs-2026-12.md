# esri-package-unpack — awesome list PRs (prepared 2026-12-07, NOT opened)

Jiayi clicks "Create pull request" herself. Nothing was opened, commented or closed.
Existing `add-geounpack` branches and sshuair/awesome-gis PR #333 were not touched.

Entry text used everywhere (plain, factual, links to GitHub repo, not the website):

> esri-package-unpack — Command-line tool that unpacks Esri .lpk/.lpkx/.mpk/.mpkx packages and zipped file geodatabases and converts their vector layers to Shapefile, GeoPackage, GeoJSON, KML or CSV with 7-Zip and GDAL.

## Before clicking anything (important)

1. **PyPI is not published yet.** The README (commit 60cab9f, made by another session today) now says
   `pip install esri-package-unpack`, but `pip` finds no such package. A maintainer who tries it
   will see it fail. Publish the first GitHub release (the `publish.yml` workflow uploads to PyPI)
   before opening any of these PRs.
2. The repo was created 2026-12-06 and has 0 stars. That is exactly the profile sacridini removed
   in commit 7e2fa77. See the per-list advice below.

---

## 1. sacridini/Awesome-Geospatial — fits technically, recommend WAIT

- Evidence: 7e2fa77 (2026-11-18) "Remove low-quality and inactive SaaS/DaaS entries — Remove recently
  self-submitted products with no visible community (new domains, no or near-empty repositories)".
  Same day 2a03232 removed repos "with no activity since before 2019 and fewer than 20 stars".
  The maintainer still merges small open-source tools (GigaSpatial, duck soup, Waystones in Nov 2026),
  and the Tools section already has CLI/Esri-related entries (DataPillager, eodag, gdal-mini).
- Risk: GeoUnpack (same author) was removed 3 weeks ago. A 1-day-old, 0-star repo from the same
  account looks like a resubmission. Suggest waiting until the repo has a PyPI release, some
  stars/issues or real users (e.g. a few weeks/months), then open.
- Section: **Tools** (between eodag and exactextract, alphabetical).
- Branch pushed: `shenjiayi692-maker/awesome-geospatial:add-esri-package-unpack` (from upstream master 2a03232).
  Fork master was fast-forwarded to upstream 2a03232.
- Compare URL:
  https://github.com/sacridini/Awesome-Geospatial/compare/master...shenjiayi692-maker:awesome-geospatial:add-esri-package-unpack?expand=1
- Title: `Add esri-package-unpack to Tools`
- Body:

```
Adds esri-package-unpack to the Tools section (alphabetical, one line).

It is an MIT-licensed Python command-line tool that extracts Esri layer/map packages (.lpk, .lpkx, .mpk, .mpkx) and zipped file geodatabases and converts the vector layers to Shapefile, GeoPackage, GeoJSON, KML or CSV using 7-Zip and GDAL's ogr2ogr. The README also documents the manual steps (7-Zip + QGIS/ogr2ogr) for people who do not want to run the script.

Disclosure: I'm the author. It is free and open source; there is no paid tier.
```

## 2. sshuair/awesome-gis — fits

- Rules (ContributingGuidelines.md): one link per PR; format `- [name](url) - Description ending with a period.`; A–Z order. No ban on self-submission.
- Active: last merges 2026-07-21 (maintainer batch-merges a few times a year; includes small tools like geo-utils-cpp, GeoSQL).
- Section: **Geographic Library → Python** (next to chupaESRI, geeup, EODAG; between EODAG and felicette).
  Separate from PR #333 (GeoUnpack, SaaS), so it respects "one link per PR".
- Branch pushed: `shenjiayi692-maker/awesome-gis:add-esri-package-unpack` (from upstream master 0f21c1f; fork master already equal).
- Compare URL:
  https://github.com/sshuair/awesome-gis/compare/master...shenjiayi692-maker:awesome-gis:add-esri-package-unpack?expand=1
- Title: `Add esri-package-unpack to Python section`
- Body:

```
Adds one link to the Python section, in A-Z order, following ContributingGuidelines.md.

esri-package-unpack is an MIT-licensed Python CLI that extracts Esri .lpk/.lpkx/.mpk/.mpkx packages and zipped file geodatabases and converts their vector layers to Shapefile, GeoPackage, GeoJSON, KML or CSV with 7-Zip and GDAL.

Disclosure: I'm the author. This is separate from #333 (one link per PR).
```

## 3. softwareunderground/awesome-open-geoscience — fits (needs a fork first)

- Active: merges on 2026-11-18 (geo-utils-cpp, K3D-jupyter, AI Segmentation…). Contributing.md is the
  standard awesome guide, no self-promotion ban. Geological surveys often publish data as .lpk/.mpk,
  so it is relevant to geoscientists.
- Section: **Software → Geospatial**, format `- [name](url) – ![Python](media/icon/python.png) Description`
  (inserted after "AI Segmentation by TerraLab", before "Generic Mapping Tools").
- Branch NOT pushed: Jiayi has no fork of this repo, and this session cannot create one.
  The commit is ready locally and as a patch: `/home/claude/promo-out/awesome-open-geoscience.patch`.
  Easiest: click "Fork" on https://github.com/softwareunderground/awesome-open-geoscience, then tell
  Claude "fork 建好了" so it pushes the branch. (Or edit README.md on GitHub with the pencil icon,
  paste the line below, and GitHub makes the fork + PR for you.)
- Line to add:
  `- [esri-package-unpack](https://github.com/shenjiayi692-maker/esri-package-unpack) – ![Python](media/icon/python.png) Command-line tool that unpacks Esri .lpk/.lpkx/.mpk/.mpkx packages and zipped file geodatabases and converts their vector layers to Shapefile, GeoPackage, GeoJSON, KML or CSV with 7-Zip and GDAL.`
- Compare URL (works after the fork + push):
  https://github.com/softwareunderground/awesome-open-geoscience/compare/main...shenjiayi692-maker:awesome-open-geoscience:add-esri-package-unpack?expand=1
- Title: `Add esri-package-unpack to Geospatial`
- Body:

```
Adds esri-package-unpack to Software > Geospatial.

Geological surveys and other agencies often distribute map data as Esri layer/map packages (.lpk/.mpk) or zipped file geodatabases. This MIT-licensed Python CLI extracts them and converts the vector layers to Shapefile, GeoPackage, GeoJSON, KML or CSV with 7-Zip and GDAL, without ArcGIS.

Disclosure: I'm the author.
```

## Lists checked and skipped

- JakobMiksch/geospatial-cli: good topic fit (geospatial CLI tools) but last commit 2025-04-15, none in 2026 → treated as inactive.
- totpero/awesome-qgis: active, but only lists QGIS plugins/resources; this is not a plugin.
- Esri/awesome-arcgis-developers: Esri's own list of ArcGIS developer resources; a tool for opening Esri files without ArcGIS does not fit.

## README gaps in esri-package-unpack (not edited — another session changed it today, 60cab9f)

- `pip install esri-package-unpack` does not work until the first release is published to PyPI (main blocker).
- No CI on push/PR: tests run only inside the release workflow. A small `test.yml` (python -m unittest on push) plus a status badge would reassure maintainers.
- No badges (license / PyPI version / tests). Nice-to-have.
- Tests pass locally: `python3 -m pytest` → 26 passed.
