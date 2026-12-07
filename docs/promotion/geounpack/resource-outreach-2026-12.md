# GeoUnpack: resource-page outreach prospects (researched 2026-12-07)

Scope: pages that already list or recommend converters or workarounds for Esri/GIS formats, have a contact you can find, and were not in `libguides-outreach.md`, `gis-se-and-forums.md`, `indonesia.md`, `other-channels.md` or `directories-2026-12.md`. Geography Realm, Geoawesome, GIS Lounge, gisresources, awesome-lists and all 20 LibGuides in the existing list are excluded.

Rules for Jiayi: send everything yourself, at most about 5 a day. Before sending, check the page still has the section and contact named below. Send one follow-up after 2 weeks at most, then stop. If GeoUnpack ever adds paid limits, say so in the email.

## Ranked table

| # | Site / page | Contact type | Why it fits | Value |
|---|---|---|---|---|
| 1 | Yale Center for Geospatial Solutions, "Utilities & Conversion Tools" | Centre email | It is a list of conversion tools (GDAL/OGR, GPSBabel, Mapshaper, FME). GeoUnpack is a no-install option built on GDAL | High authority, exact topic |
| 2 | Univ. of Waterloo Library Geospatial Centre | Centre email (the page invites tool suggestions) | The page says "If you have discovered a product you would like others to know about, please email Eva Dodsworth" | High reply chance |
| 3 | Dartmouth Library, "GIS on a Mac" guide | Report-a-problem email (guide made by Lucinda M. Hall) | Mac users can't run ArcGIS Pro natively, and the page lists free GIS software. Updated 23 Jul 2026 | High fit |
| 4 | KU Libraries GIS guide, "Tools" page | Named guide owner's email | Has a "Location Data Conversion Tools" section (GPS Visualizer, Earth Point, OGRE). Updated 11 Sep 2026 | Good fit, named person |
| 5 | TerraLab blog, "ArcGIS to QGIS: What Opens, Tested on Real Data" | Contact form | Published 27 Nov 2026. Its .lpk/.lpkx section says to extract the package and open the .gdb, and it already links a third-party walkthrough | Fresh, likely reply |
| 6 | "QGIS in Mineral Exploration" manual (Read the Docs), section 14.7 Esri files | GitHub issue (the manual asks for feedback this way) | The .gdb how-to section was updated 28 Jul 2026 and has nothing on lpk/mpk | Docs site, open process |
| 7 | UChicago Library "Spatial Data" guide | Named GIS librarian's email | Lists "geodatabase (.gdb)" among common vector formats. Updated 2 Oct 2026 | Medium |
| 8 | UT Austin Libraries "Open Source GIS" guide | Report-a-problem email (credited to Alex Marden) | A free/open GIS tools page. Updated 13 Nov 2026 | Medium |
| 9 | UTK Libraries FWF 430 GIS data page | Report-a-problem email (made by Eric Arnold) | Lists a "USA Core-Based Statistical Areas (Layer Package)" download for students. Updated 2 Dec 2026 | Medium, narrow |
| 10 | GISGeography, "Ultimate List of GIS Formats" | Email and contact form | Very high-traffic format list. Its MPK entry says nothing on how to open one without ArcGIS. Last modified 19 May 2024 | High authority, low reply chance |
| 11 | Sedgwick County (KS) GIS, "System Requirements for Viewing GIS Data Layers" | Contact form (GIS Director Jack Joseph) | Tells people without Esri software to use ArcGIS Explorer, which Esri has retired. GeoUnpack could replace that advice for the "feature classes" it offers | Gov site, page undated |

Near misses (not drafted):
- winwaed.com, "Converting Esri LPK files to shapefiles for use in QGIS" (2019): exact topic and the site has a contact form, but the post is older than 3 years. Use only if you want one extra.
- cccarto.com/gis_formats.html (updated June 2025): good .gdb/.mpk entries, but no contact found.
- gis.ucla.edu/node/53 (File Geodatabases with QGIS/GDAL): no date, no contact.
- Data Curation Network Geodata Primer (GitHub): last updated about 2019–2020.
- MapScaping and Apollo Mapping (kmz2shp) run their own converters, so they are competitors. AnyConv, MyGeodata and Atlas are also competitors.

---

## 1. Yale Center for Geospatial Solutions: Utilities & Conversion Tools
- URL: https://geospatial.yale.edu/utilities-conversion-tools
- Contact: geospatial@yale.edu (footer of the page; no person named)
- Where it fits: the tool list (GDAL/OGR, PROJ, GPSBabel, Mapshaper, EPSG.io, Turf.js, FME). Next to GDAL/OGR or Mapshaper as a browser option.

**Subject:** A browser-based GDAL option for your Utilities & Conversion Tools list

> Hello,
>
> Your Utilities & Conversion Tools page is a handy list. GDAL/OGR and Mapshaper are exactly what I point people to as well. I built GeoUnpack (https://geounpack.com/), a free tool that runs GDAL in the browser through WebAssembly. It opens Esri layer and map packages (.lpk/.lpkx/.mpk/.mpkx) and zipped file geodatabases and exports Shapefile, GeoPackage, GeoJSON, KML/KMZ, CSV or Excel. Files never leave the user's computer. That may help students who get Esri data without an ArcGIS licence or the command line. If it seems useful, it could sit next to GDAL/OGR. No reply needed if not.
>
> Best regards,
> Jiayi

## 2. University of Waterloo Library: Geospatial Centre
- URL: https://uwaterloo.ca/library/geospatial/node/268 ("Contact the Geospatial Centre")
- Contact: librarygeo@library.uwaterloo.ca. Address the email to Eva Dodsworth. Her own address isn't shown, so use the centre's.
- Where it fits: the page says "The staff at the Geospatial Centre regularly review GIS software products… If you have discovered a product you would like others to know about, please email Eva Dodsworth."

**Subject:** A free viewer for Esri packages, as your Geospatial Centre page invites

> Dear Eva Dodsworth,
>
> Your Geospatial Centre page invites people to tell you about GIS products worth sharing, so here is one. I built GeoUnpack (https://geounpack.com/), a free web tool that opens Esri layer packages (.lpk/.lpkx), map packages (.mpk/.mpkx) and zipped file geodatabases, shows the layers on a map, and exports them to Shapefile, GeoPackage, GeoJSON, KML/KMZ or CSV. The work happens in the browser, so files are never uploaded, which helps with restricted research data. Students who receive Esri files without ArcGIS can open them in a minute. Happy to answer any questions. If it's not a fit, no reply needed.
>
> Best regards,
> Jiayi

## 3. Dartmouth Library: GIS on a Mac
- URL: https://researchguides.dartmouth.edu/gis/mac (updated 23 Jul 2026)
- Contact: reference.librarian@dartmouth.edu (the guide's "Report a problem" link). The page metadata names Lucinda M. Hall as the creator, but her email isn't on the page, so address her by name through the reference address.
- Where it fits: the "Free GIS Software" list (DIVA-GIS, gvSIG, QGIS, uDig), which follows "There is a common misconception that there are no options for Apple Macintosh… users".

**Subject:** For your "GIS on a Mac" guide: opening Esri packages without Windows

> Hello (attn. Lucinda Hall),
>
> Your "GIS on a Mac" guide tackles a real problem. A common follow-up from Mac users is "someone sent me a .lpk, .mpk or .gdb and QGIS won't open it directly." I built GeoUnpack (https://geounpack.com/), a free browser tool that works on any Mac. It opens Esri layer and map packages and zipped file geodatabases and exports Shapefile, GeoPackage, GeoJSON, KML/KMZ or CSV. There's nothing to install, and files stay on the user's computer. It might fit under "Free GIS Software", next to QGIS. Thanks for keeping the guide current. No reply needed if it's not a fit.
>
> Best,
> Jiayi

## 4. University of Kansas Libraries: GIS Tools
- URL: https://guides.lib.ku.edu/gis/tools (updated 11 Sep 2026)
- Contact: April Friedl, april.friedl@ku.edu (guide owner, shown on the guide)
- Where it fits: the "Location Data Conversion Tools" section (GPS Visualizer, Earth Point, "GeoJSON, OGRE"), or "Open Source and Free Desktop Software".

**Subject:** Suggestion for "Location Data Conversion Tools" on your GIS guide

> Dear April Friedl,
>
> Your GIS Tools guide has a useful "Location Data Conversion Tools" section. GPS Visualizer and OGRE are good picks. One gap I see students hit often is Esri packaging formats. I built GeoUnpack (https://geounpack.com/), a free web tool that opens layer packages (.lpk/.lpkx), map packages (.mpk/.mpkx) and zipped file geodatabases and exports Shapefile, GeoPackage, GeoJSON, KML/KMZ, CSV or Excel. It also converts KML/KMZ to and from Shapefile, and GPX to KML. Everything runs in the browser and nothing is uploaded. If it would help your users, I'd be glad to see it in that section. No reply needed otherwise.
>
> Best regards,
> Jiayi

## 5. TerraLab blog: "ArcGIS to QGIS: What Opens, Tested on Real Data"
- URL: https://terra-lab.ai/blog/arcgis-to-qgis (published 27 Nov 2026, author Lilien Auger)
- Contact: form at https://terra-lab.ai/contact ("A person on the team answers within one working day"; no email shown)
- Where it fits: the .lpkx/.lpk section ("QGIS doesn't read these directly. You extract the package and open the .gdb inside"). The article already links a Geography Realm walkthrough for this step.
- Note: TerraLab sells QGIS plugins. GeoUnpack doesn't compete with them, and the article already links outside tools.

**Subject:** Re your ArcGIS-to-QGIS test: a no-unzip option for .lpk/.lpkx

> Hi Lilien and team,
>
> I enjoyed your "ArcGIS to QGIS: What Opens" piece. Testing on real data with exact QGIS/GDAL versions is rare. In the .lpk/.lpkx section you note that QGIS needs the package extracted first. For readers who'd rather skip 7-Zip, I built GeoUnpack (https://geounpack.com/), a free browser tool built on GDAL WebAssembly. It opens .lpk/.lpkx/.mpk/.mpkx and zipped .gdb files and exports GeoPackage, Shapefile or GeoJSON for QGIS. Files are never uploaded. If you think it helps, it could go next to the walkthrough you already link. Either way, thanks for the article.
>
> Best,
> Jiayi

## 6. "QGIS in Mineral Exploration" manual: 14.7 Working with ESRI shp and geodatabase files
- URL: https://qgis-in-mineral-exploration.readthedocs.io/en/latest/source/how_to/esri_files.html (last updated 28 Jul 2026, author Grant Boxer)
- Contact: GitHub issue at https://github.com/mammothgeospatial/qgis-in-mineral-exploration/issues. The "About this manual" page says "please let us know by submitting an issue via the GitHub repo". Pull requests are welcome too. The author's personal email is on grantboxer.github.io, but the issue route is the one the manual asks for.
- Where it fits: the geodatabase part ("QGIS can read shp and gdb files…"). Explorers often receive government or consultant data as .lpk/.mpk, which the section doesn't cover.

**Issue title:** Suggestion for 14.7: handling Esri layer/map packages (.lpk/.mpk)

> Hi Grant and maintainers,
>
> Section 14.7 explains opening .gdb files in QGIS very clearly. Exploration data from consultants and survey agencies also often arrives as Esri layer or map packages (.lpk/.lpkx/.mpk/.mpkx), which QGIS can't open directly. One option: unzip the package with 7-Zip and open the .gdb inside. Another: GeoUnpack (https://geounpack.com/), a free browser tool I built on GDAL WebAssembly. It opens these packages and zipped .gdb files and exports GeoPackage/Shapefile/GeoJSON without uploading the data, which matters for confidential tenement data. Happy to draft a short paragraph as a PR if useful. Feel free to close this if it's out of scope.
>
> Jiayi

## 7. University of Chicago Library: Spatial Data guide
- URL: https://guides.lib.uchicago.edu/spatial-data (updated 2 Oct 2026)
- Contact: Rob Shepard, GIS Librarian, rcshepard@uchicago.edu (shown on the guide)
- Where it fits: the line listing "geodatabase (.gdb)" among common vector file types that "work with many GIS applications".

**Subject:** Small addition for the file-types part of your Spatial Data guide

> Dear Rob Shepard,
>
> Your Spatial Data guide lists geodatabases among the common vector formats. In practice, the .gdb files researchers download often come zipped or inside Esri layer and map packages (.lpk/.mpk), and people without ArcGIS get stuck there. I built GeoUnpack (https://geounpack.com/), a free browser tool that opens zipped .gdb folders and .lpk/.lpkx/.mpk/.mpkx packages and exports Shapefile, GeoPackage, GeoJSON, KML/KMZ or CSV. The data is processed locally and never uploaded. A link beside the .gdb entry might save some students a trip to the lab. No reply needed if it's not a fit.
>
> Best regards,
> Jiayi

## 8. UT Austin Libraries: Open Source GIS
- URL: https://guides.lib.utexas.edu/gis/open-source-gis (updated 13 Nov 2026)
- Contact: lib-tis@lib.utexas.edu (the guide's "Report a problem" link). Page metadata credits Alex Marden.
- Where it fits: the "Open Source GIS" section (QGIS, Python, R).

**Subject:** For your Open Source GIS guide: opening Esri packages without ArcGIS

> Hello (attn. Alex Marden),
>
> Your Open Source GIS guide gives students a clear route through QGIS, Python and R. One step that often blocks them is data shared as Esri layer or map packages (.lpk/.lpkx/.mpk/.mpkx) or zipped file geodatabases, which QGIS doesn't open directly. I built GeoUnpack (https://geounpack.com/), a free browser tool built on GDAL WebAssembly. It opens those files and exports GeoPackage, Shapefile, GeoJSON, KML/KMZ or CSV ready for QGIS, and nothing is uploaded. If you think it helps, a one-line mention would be appreciated. No reply needed otherwise.
>
> Best,
> Jiayi

## 9. University of Tennessee Libraries: FWF 430 GIS data page
- URL: https://libguides.utk.edu/c.php?g=1219087&p=9548693 (updated 2 Dec 2026)
- Contact: eproblems@utk.edu (the guide's "Report a problem" link). Page metadata names Eric Arnold as creator; no personal email shown.
- Where it fits: the "USA Core-Based Statistical Areas (Layer Package)" entry. Do NOT mention the SSURGO ".ppkx" entry: GeoUnpack does not open project packages.

**Subject:** For the FWF 430 data page: opening the CSA layer package without ArcGIS

> Hello (attn. Eric Arnold),
>
> Your GIS data page for FWF 430 links the "USA Core-Based Statistical Areas (Layer Package)". Students who want to use it on a personal laptop without ArcGIS sometimes can't open .lpk files. I built GeoUnpack (https://geounpack.com/), a free browser tool that opens layer packages (.lpk/.lpkx), map packages and zipped file geodatabases and exports Shapefile, GeoPackage, GeoJSON, KML/KMZ or CSV. Nothing is uploaded; it all runs on the student's own computer. A short note beside that entry might help. Thanks for maintaining such a thorough list. No reply needed if it's not a fit.
>
> Best regards,
> Jiayi

## 10. GISGeography: The Ultimate List of GIS Formats and Geospatial File Extensions
- URL: https://gisgeography.com/gis-formats/ (last modified 19 May 2024)
- Contact: hello@gisgeography.com or the form at https://gisgeography.com/contact/
- Where it fits: the Map package (MPK) entry ("an Esri storage container that contains all the elements and underlying data of an MXD"). The page has no LPK entry, and neither entry says how to open the file without ArcGIS.

**Subject:** Suggestion for your GIS formats list: LPK entry and opening MPKs without ArcGIS

> Hi GISGeography team,
>
> Your "Ultimate List of GIS Formats" is the page I send beginners to. Two small suggestions. The list has an MPK entry but no layer package (LPK/LPKX) entry, and readers searching these formats are usually trying to open one without ArcGIS. I built GeoUnpack (https://geounpack.com/), a free browser tool that opens .lpk/.lpkx/.mpk/.mpkx and zipped file geodatabases and exports Shapefile, GeoPackage, GeoJSON or KML/KMZ, without uploading the files. If it fits your style, a link from the MPK entry (or a new LPK entry) could help those readers. Thanks for the great resource.
>
> Best,
> Jiayi

## 11. Sedgwick County, Kansas GIS: System Requirements for Viewing GIS Data Layers
- URL: https://sedgwickcounty.org/gis/data-layers/system-requirements-for-viewing-gis-data-layers (no date shown)
- Contact: "Send us a message" form at https://sedgwickcounty.org/gis/contact/ (GIS Director Jack Joseph). The page footer also lists webmaster@sedgwick.gov.
- Where it fits: "Use of downloaded shapefiles and feature classes will require an ESRI … product". For people without one, the page recommends ArcGIS Explorer, "a free viewer designed for basic data viewing and query". Before sending, check that the ArcGIS Explorer link on the page is really dead or retired, and change the second sentence if not.

**Subject:** Your "System Requirements for Viewing GIS Data Layers" page

> Hello,
>
> I was reading your "System Requirements for Viewing GIS Data Layers" page. It suggests ArcGIS Explorer for residents without Esri software, but Esri has retired ArcGIS Explorer Desktop, so that advice may no longer work for people. Two free options that still work: QGIS, and GeoUnpack (https://geounpack.com/), a browser tool I built. It opens zipped file geodatabases and Esri packages and exports Shapefile, KML/KMZ, GeoJSON or CSV, with no install and no upload. Either could replace the Explorer suggestion. Thank you for publishing the county data openly.
>
> Regards,
> Jiayi

---

## Send log
| # | Sent date | Follow-up | Result |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |
| 9 | | | |
| 10 | | | |
| 11 | | | |
