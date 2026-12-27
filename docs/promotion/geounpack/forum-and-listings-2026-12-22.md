# 论坛问答 + 免费收录清单（2026-12-18 调研，给 12-22 和 12-29 两周用）

> **12-18 主对话复核后的调整（以这段为准）**
> - A1（Autodesk 那帖）：帖子已标 Solved，没人答的只是 2025-01 的一条追问，已经快两年。回这条可以，但**不带链接**（旧帖里带自己工具的链接容易被当推广）；优先级降到最后。
> - 论坛这次没有值得带链接回答的新帖：GIS Stack Exchange 的 7 个候选（第三节）只读到标题，要等 Chrome 连上后逐个打开核实再写草稿。
> - 所以头两周的重点改为免费收录：**12-22 周做 B2（Awesome-WebAssembly-Applications 的 PR），12-29 周做 B1（GDAL 官网 “Software using GDAL” 的 PR，分量最大）**。两个 PR 都要 Jiayi 自己点提交；B1 提交前要对照相邻条目的 rst 格式。
> - B4（nologin.tools）是否免费没核实，提交前先看清；B5 大概率被拒，2027-02 之后再说。

> 只做了调研和起草，**没有发帖、没有提交表单、没有开 PR、没有登录任何网站**。
> 发之前每一条都由 Jiayi 自己打开链接再看一眼。

## 先说清楚这次哪些核实了、哪些没核实

- **打开并读过原帖的**（12-18 用网页抓取读到正文和回复）：Autodesk 论坛 2 帖、Esri Community 2 帖、Global Mapper 论坛 1 帖、OSGeo Discourse 1 帖。下面 A1–A6 就是这 6 帖。
- **GIS Stack Exchange：这次没法打开帖子正文。** 云端抓取被 SE 屏蔽；通过 Chrome 只来得及用官方 API 读到“标题、提问日期、浏览量、回答数、未关闭、没有采纳答案”，之后 Jiayi 电脑上的 Chrome 就断开了，没能读正文和已有回答。所以 SE 只列了“候选清单”（第三节），**没有写草稿**，等 Chrome 连上后再逐个打开核实。
- **Reddit（r/gis、r/QGIS）：访问不了**（抓取和云端网络都被屏蔽），这次跳过，没有列任何 Reddit 帖子。
- **印尼语论坛 / 博客评论：没有找到还开着、没人回答的真实提问。** 打开看了 4 个印尼博客（ekagoblog、bankjim、forumpenanamanmodal、lapakgis）：评论区要么是 0 条，要么问题都已被博主回答，没有“KML 转 SHP 转不了 / OSS 读不了”这种悬着的问题。所以这次没有印尼语回答草稿。（顺带发现：ekagoblog 2026-04-23 那篇和 forumpenanamanmodal 2021 那篇都在教读者用 mygeodata 转 KML→SHP，适合以后按 indonesia.md 的外联邮件联系，不算“回答问题”。）
- 帖子“是否锁帖”：这些论坛的页面上没有显示锁定标记，但要登录后看到“Reply”按钮才算数，发之前看一眼。

规矩（照 PLAYBOOK 6.4）：先把不用工具的做法讲完整，再（可选）一句话说明工具是自己做的，只放一个链接，不放签名链接；**每天最多一条带链接的回答**。6 条里只有 2 条带链接（A1、A3）。Esri Community 明文禁止推广自己的网站，那里的两条一律不放链接、不提 GeoUnpack。

---

## 一、6 个可以回答的帖子

| # | 帖子 | 提问时间 | 放链接？ | 值不值得做 |
|---|---|---|---|---|
| A1 | Autodesk：把 .gdb 导入 Civil 3D | 2019-01，最后一条追问 2025-01-15 没人答 | **放**（/gdb-to-shapefile/） | 最值得：5.3 万次浏览，最后那条追问正好是我们的强项 |
| A2 | Global Mapper 论坛：能读 .mpk 吗 | 2019-06 | 不放 | 值得：官方回答有误（说改名 zip 试试，失败了），可以纠正 |
| A3 | Autodesk：Google Earth KML 的点导入 Civil 3D | 2022-01-31 | **放**（/kml-to-csv/） | 一般：帖子较老，但没有标记已解决 |
| A4 | Esri：.NET Maps SDK 里打开 .lpkx | 页面没显示日期（帖子编号 1680516，很新） | 不放（Esri 禁止） | 可选：偏开发，你不熟可以跳过 |
| A5 | Esri：收到 8 个 .mpk，为什么有 v10 和 v108 两个文件夹 | 页面没显示日期（ArcMap 10.8 时期） | 不放（Esri 禁止） | 一般：最后一个问题一直没人答 |
| A6 | OSGeo Discourse（QGIS US）：ArcGIS Pro 的图层搬到 QGIS | 2025-09-12 | 不放 | 低：只有 1 条简短回复，但已过去一年多 |

### A1（带链接）Autodesk — Importing a Geodata Base File (.GDB) Into Civil 3D or Map 3D 2019
- 链接：https://forums.autodesk.com/t5/civil-3d-forum/importing-a-geodata-base-file-gdb-into-civil-3d-or-map-3d-2019/td-p/8527027
- 时间：2019-01-16 提问；53,306 次浏览、18 条回复；已标 Solved（采纳的是“用 ArcMap 或 QGIS/Global Mapper 转成 shapefile 再 MAPIMPORT”）。
- 现在的情况：最后一条是 2025-01-15 Ryan_Rincones 的追问——在 QGIS 里选 .gdb 文件夹时提示 “Invalid Data Source”，问该选哪种 Source type。**一直没人回答。** 帖子里没人提过 GeoUnpack。
- 链接合不合适：可以放一个，但 Autodesk 论坛的推广规定我没读到原文。发之前看一下论坛规则；拿不准就把最后 “Disclosure” 那一段整段删掉，只发技术内容。
- 回复对象：直接回复 Ryan_Rincones 那一条。

```
@Ryan_Rincones — in case you or anyone else landing here still needs this: the "Invalid Data Source" warning in QGIS almost always means QGIS was pointed at the wrong thing, not that the geodatabase is bad.

In QGIS: Layer > Add Layer > Add Vector Layer…
- Source type: Directory (not File)
- Type: OpenFileGDB
- Vector dataset: browse to the folder whose name ends in .gdb and select that folder itself, then click Add and tick the feature classes you want.

Or skip the dialog: find the .gdb folder in the QGIS Browser panel (or in Windows Explorer) and drag it onto the map.

Things that trigger the warning:
1. The geodatabase is still zipped. Extract the .zip first.
2. You selected the parent folder, or went inside the .gdb and picked one of the a0000000x.gdbtable files. Select the .gdb folder, one level up from those files.
3. The folder was renamed or copied incompletely. It must end in .gdb and still contain the .gdbtable / .gdbtablx files.
4. It is a single file called something.gdb or something.mdb rather than a folder. That is not an Esri file geodatabase (a .mdb is a personal geodatabase; a single .gdb file is usually Garmin or Firebird), and it needs a different route.

Once the layer is in QGIS: right-click it > Export > Save Features As… > Format: ESRI Shapefile, then MAPIMPORT (or Data Connect) in Civil 3D as described earlier in this thread. If you want contours or other 3D data to keep their elevation, check that the elevation is in an attribute field before exporting.

If you only need the shapefiles and don't want to install QGIS: I built a free browser tool, GeoUnpack (https://geounpack.com/gdb-to-shapefile/), that takes the zipped .gdb and gives you a shapefile per feature class; the file is processed in your browser and isn't uploaded. Disclosure: I'm the author.

I drafted this with help from an AI assistant and tested the QGIS steps myself.
```
（发前请在 QGIS 里亲手走一遍 “Directory + OpenFileGDB”。Civil 3D 那句你没法试，所以最后一行只说 “tested the QGIS steps”。）

### A2（不放链接）Global Mapper Forum — Reading .mpk files
- 链接：https://www.globalmapperforum.com/discussion/15697/reading-mpk-files
- 时间：2019-06。提问者 Amanda 收到 .mpk，问 Global Mapper 20.1 能不能开；官方程序员说不能，建议改名当 zip 解压“但估计不行”；Amanda 试了确实不行，准备找对方要别的格式。没人提过 7-Zip，也没人提过 GeoUnpack。
- 为什么不放链接：这是 Global Mapper 厂商自己的论坛，而且正确做法用 7-Zip + Global Mapper 本身就能完成，没必要提别的工具。老帖子（2019），算“纠正一个流传的错误说法”，发一次就好。

```
For anyone who finds this thread later: an .mpk (and .lpk, .mpkx, .lpkx) is a 7z archive, not a Zip archive, which is why renaming it to .zip fails. It does open with 7-Zip (free):

1. Right-click the .mpk > 7-Zip > Extract to "name\". No need to rename it.
2. Inside you'll see an esriinfo folder and one or more version folders (v10, v103, v108… for ArcMap packages; p20, p30… for ArcGIS Pro packages). The version folders hold copies of the same content for different ArcGIS releases, so you only need one; take the highest number.
3. In that folder there is normally a file geodatabase (a folder ending in .gdb), sometimes plus shapefiles or rasters. That is the actual data.
4. Open the .gdb in Global Mapper as an Esri file geodatabase, or in QGIS (drag the .gdb folder onto the map), and export to whatever format you need.

What you don't get this way is the map document itself (.mxd/.mapx: symbology, labels, layout); that part still needs ArcGIS. And if the sender packaged the map with "reference data" instead of "include data", the package only contains paths to their network drives and there is no .gdb inside, so you'd have to ask them to re-package it.

I drafted this with help from an AI assistant and tested the 7-Zip and QGIS steps myself.
```
（“Open the .gdb in Global Mapper” 这句：Global Mapper 能读 file geodatabase 是 Yukon GIS 那篇文章和 Autodesk 帖子里的人都说过的，但你自己没有 Global Mapper，所以最后一行只写了测过 7-Zip 和 QGIS。）

### A3（带链接）Autodesk — Import Google Earth KML containing Points to C3D
- 链接：https://forums.autodesk.com/t5/civil-3d-forum/import-goggle-earth-kml-containing-points-to-c3d/td-p/10918740
- 时间：2022-01-31。Rick Jackson 有一个 Google Earth KML（航测公司给的像控点大概位置，里面还混着 LiDAR 航线），想导进 Civil 3D 当测量点给外业用。MAPIMPORT 能导入点，但**点的名字对不上**，航线也一起进来了。有人建议“网上找 KML 转 SHP 工具”、有人给了一个 PDF 步骤；帖子没有标记已解决，没人提过 QGIS 或 GeoUnpack。
- 链接合不合适：可以放一个（/kml-to-csv/ 正好对应“名字 + 坐标一张表”）。同样先看 Autodesk 论坛规则；这一条和 A1 **不要同一周发**，免得同一个论坛连着两条都带链接。
- 帖子比较老，回复价值主要是给后来搜到的人看。

```
For anyone with the same problem (placemark names not coming through, and unwanted path lines coming in too): the cleanest route for survey points is to turn the KML into a table of name + coordinates first, in the drawing's coordinate system, and import that as points.

With QGIS (free):
1. Drag the .kml (or .kmz) into QGIS. If the file mixes placemarks and paths, QGIS offers them as separate sublayers by geometry type; add only the point one. That drops the LiDAR path lines.
2. Right-click the point layer > Export > Save Features As…
   - Format: Comma Separated Value [CSV]
   - CRS: pick your project's coordinate system (e.g. your State Plane zone), not WGS 84, so the X/Y come out as easting/northing in drawing units
   - Layer options > GEOMETRY: AS_XY
   The CSV has X, Y and the placemark Name (plus description) on each row.
3. In Civil 3D: Points > Import Points, and choose or create a point file format whose columns match the CSV (for example Easting, Northing, Name/Description, comma delimited). Reorder the columns in Excel first if that's easier.

KML coordinates are always WGS 84 latitude/longitude, so step 2 is where the reprojection happens. Elevations in Google Earth placemarks are usually 0 or approximate, so don't rely on Z.

If you prefer MAPIMPORT, export a shapefile in step 2 instead of CSV; the placemark name becomes an attribute column that you can map to object data on the Data tab of the import dialog.

If you'd rather not install QGIS: I built a free browser tool, GeoUnpack (https://geounpack.com/kml-to-csv/), that turns KML/KMZ placemarks into a CSV or Excel table with name and lat/long columns, without uploading the file. Disclosure: I'm the author. It keeps WGS 84 lat/long, so you would still need to reproject to your drawing's system.

I drafted this with help from an AI assistant.
```
（发前请确认两点：① QGIS 导出 CSV 时 GEOMETRY=AS_XY、换坐标系后确实出来 X/Y 列；② /kml-to-csv/ 导出的列名是不是 name + lat/long。Civil 3D 的 Import Points 你没法试，所以最后一行用短版本。如果 ① 你试过了，可以改成 “and tested the QGIS steps myself.”）

### A4（不放链接，可选）Esri Community — Is it possible to open Layer Package (*.lpkx) in the .NET Maps SDK
- 链接：https://community.esri.com/t5/net-maps-sdk-questions/is-it-possible-to-open-layer-package-lpkx-in-the/td-p/1680516
- 时间：页面没显示日期；帖子编号 1680516 是很新的帖子。提问者 JBuchanan 在把旧 ArcMap 程序迁到 .NET Maps SDK，老用户手里有几百个 .lpkx，其中有些用户没有 ArcGIS Pro。他已经能解压 lpkx 看到 .lyrx，但不知道怎么导入。Esri 员工回复：建议在 Pro 里转成 MMPK；渲染样式没有直接读取的办法。没有采纳答案。
- **Esri Community 禁止推广自己的网站，这条不放链接、不提 GeoUnpack。**
- 这条偏程序开发，回复后可能被追问 SDK 细节。你不熟就跳过，不影响整体计划。

```
One route that doesn't need ArcGIS Pro on the user's machine is to treat the .lpkx as a container and convert the data once into a format the Maps SDK reads natively.

An .lpkx is a 7z archive. After extracting it you get the .lyrx file(s) you already found, plus the data, normally a file geodatabase (a folder ending in .gdb) under one of the version folders (p20, p30…) or under commondata. As far as I know the Maps SDK doesn't open a file geodatabase directly, but it does open GeoPackage and shapefile. So a small one-time converter, either a step in your installer or a utility you hand to those users, could do:

    7z x package.lpkx -oout
    ogr2ogr -f GPKG package.gpkg out/p30/<name>.gdb

(7-Zip and GDAL are both free and redistributable; check their licences for your distribution model.) The app then opens the result with GeoPackage.OpenAsync and adds a FeatureLayer for each entry in GeoPackageFeatureTables.

Limits to plan for:
- Vector feature classes convert cleanly. Annotation, topology, relationship classes and rasters in the geodatabase don't.
- If a layer package was created with referenced data rather than included data, there's no .gdb inside, only paths.
- Symbology: as Mark says, there's no API to apply a .lyrx. The .lyrx is CIM JSON though, so for simple cases you can read the renderer block (CIMSimpleRenderer, CIMUniqueValueRenderer with its field and values) and build the matching SimpleRenderer / UniqueValueRenderer in code. Complex symbols won't map one to one.

I drafted this with help from an AI assistant and haven't tested it inside the .NET Maps SDK.
```

### A5（不放链接）Esri Community — Opening map packages
- 链接：https://community.esri.com/t5/arcmap-questions/opening-map-packages/td-p/100524
- 时间：页面没显示日期（内容提到 v108，是 ArcMap 10.8 时期）。Kristen 从要离开项目的客户那里收到 8 个 .mpk，想确认数据都传过来了；有的属性表是空的。Esri 的 Robert 回答了用 Extract Package、也用 7-Zip 对比过。**Kristen 最后问“为什么 v10 和 v108 两个文件夹里看起来是一样的东西”，没人回答。** 没有采纳答案。
- **Esri Community：不放链接、不提 GeoUnpack。**

```
On the last question (why there are two folders such as v10 and v108 holding what looks like the same thing): a map package stores a copy of the map document, and where needed the data, for more than one ArcGIS release, so that someone on an older version can still open it. The folder name is the release that copy is saved for (v10 = 10.0, v108 = 10.8). When you run Extract Package or double-click the .mpk, ArcMap uses the copy that matches your version and ignores the other, so the duplication is expected and you only need to check one of them. Data that is identical for both versions may instead sit once in a commondata folder.

On "why is it on my C drive": double-clicking a package extracts it to your user profile (Documents\ArcGIS\Packages by default). If you want the data somewhere specific, run Extract Package and set the output folder yourself, then open the .mxd from there.

To confirm that everything really transferred, I'd check the file geodatabase in the extracted folder directly in ArcCatalog rather than through the map: preview each feature class and table, and run Get Count on them. A table that is empty there was packaged empty (for example with the Schema only option Robert mentions); a table that has rows in the geodatabase but looks empty in the map is more likely a definition query, a broken join, or a layer still pointing at the client's original path.

I drafted this with help from an AI assistant.
```
（v10/v108 的含义和默认解压位置是 Esri 文档里的通用说法，但你没有 ArcMap 没法亲手验证，所以最后一行用短版本。）

### A6（不放链接，优先级低）OSGeo Discourse（QGIS US）— ArcGIS Pro to QGIS
- 链接：https://discourse.osgeo.org/t/arcgis-pro-to-qgis/149472
- 时间：2025-09-12。研究生 aaron_929 刚接触 QGIS，要在 FREEWAT（QGIS 里的地下水建模插件）里用自己在 ArcGIS Pro 和 Photoshop 里做的地质图层，问怎么把这几个图层搬到 QGIS。只读到 1 条回复（“QGIS 能读大多数格式，包括 shapefile 和 file geodatabase”），没有具体步骤。页面显示有 2 条回复，第 2 条这次没读到，发前先看它是不是已经讲了同样的内容。帖子没显示关闭。
- 为什么不放链接：你已经在 OSGeo Discourse（QGIS Canada）发过两帖介绍 GeoUnpack，同一个论坛不再重复提；而且他手里有 ArcGIS Pro，用不上我们的工具。
- 已过去一年多，他多半已经做完了。只在你想在 OSGeo 论坛多攒一点“帮人解答”的记录时再发。

```
A bit late, but for anyone else moving a few layers from ArcGIS Pro to QGIS, here's the concrete version.

Vector layers (your geology polygons):
- Easiest: don't export anything. Find the project's file geodatabase on disk (the folder ending in .gdb, usually next to the .aprx) and drag that folder into QGIS. Each feature class shows up as a layer. Then right-click > Export > Save Features As… > GeoPackage to get your own editable copy.
- Or in Pro: right-click the layer > Data > Export Features and write a shapefile, or create a GeoPackage and export into it. Shapefile cuts field names to 10 characters, so GeoPackage is the safer choice.

Anything you drew in Photoshop is just an image with no coordinates. If it was georeferenced in Pro, export it from Pro as GeoTIFF (right-click the raster > Data > Export Raster) and QGIS will place it correctly. If it never was, georeference it in QGIS (Layer > Georeferencer).

What doesn't come across is the styling: colours, labels and symbol classes live in the Pro project, not in the data. For a geology map it's usually quickest to re-create a Categorized style on the unit field in QGIS, then save it as a .qml so you can reuse it.

Check the coordinate system after loading (Layer Properties > Information). FREEWAT expects all model layers in the same projected CRS, so reproject on export if needed.

I drafted this with help from an AI assistant and tested the QGIS steps myself.
```
（FREEWAT 那一句是常识性提醒，你没用过 FREEWAT；不放心就删掉那一句。）

---

## 二、免费收录（5 个核实过的 + 2 个没核实完的备选）

本来要找 6 个，实际只有 5 个通过了“打开核实”，其中第 5 个只算勉强合适；另有 2 个备选没能核实“近 12 个月有更新”，先不算数。印尼 GIS 社区的资源清单这次没找到能提交的。

已排除（不要再看）：JakobMiksch/geospatial-cli（最后一次提交 2025-04-15，超过 12 个月）；opengeos/python-geospatial（最后推送 2024-07）；pka/awesome-georust（只收 Rust）；noewe/awesome-gis（是 sshuair/awesome-gis 的 fork）；bugra9/gdal3.js 的 README（没有“谁在用”列表）；torch2424/made-with-webassembly（读不到更新日期）。

| # | 清单 | 提交方式 | 放谁 | 核实情况 |
|---|---|---|---|---|
| B1 | GDAL 官网 “Software using GDAL” | 给 OSGeo/gdal 提 PR（改一个 .rst 文件） | GeoUnpack（或 CLI） | 页面内容已核实；格式和更新日期没能在 GitHub 上直接看到 |
| B2 | mcuking/Awesome-WebAssembly-Applications | PR | GeoUnpack | 全部核实，12-18 当天还在合并别人的 PR |
| B3 | aviaryan/awesome-no-login-web-apps | PR | GeoUnpack | 核实；维护者 2026-09-24 还在处理 PR |
| B4 | nologin.tools（免登录工具目录） | 网站表单 | GeoUnpack | 核实了规则；“是否完全免费”页面没写，要在提交页确认 |
| B5 | JoeWDavies/awesome-frontend-gis | PR | GeoUnpack | 核实；但它要求条目“开放、成熟”，通过的可能性低 |

### B1 GDAL 官网：Software using GDAL（最有分量）
- 页面：https://gdal.org/software_using_gdal.html ；页面上的 “Edit on GitHub” 指向 https://github.com/OSGeo/gdal/edit/master/doc/source/software_using_gdal.rst
- 为什么合适：这是 GDAL 官方文档里“用了 GDAL 的软件”列表，分 “Free and open source” 和 “Proprietary license / Other” 两节。gdal3.js.org（我们用的引擎）在前一节，竞品 MyGeodata Cloud 在后一节，说明在线转换工具是收的。GeoUnpack 和 esri-package-unpack 目前都不在上面。来自 gdal.org 的链接比任何目录站都有分量。
- 它的规则：页面上**没有写投稿规则**，唯一的入口就是那个 “Edit on GitHub” 链接（即给 GDAL 仓库提 PR）。
- 近 12 个月有没有更新：GitHub 上这个文件的提交记录这次读不到（抓取服务对 GitHub 限流，读了两次都失败）。间接证据：页脚写 © 1998-2026，列表里有 SedonaDB、DuckDB Spatial 这类近两年的项目。**发前请在 GitHub 上点开这个文件的 History 看一眼最近一次改动的日期。**
- 是否免费：是（开源项目的文档 PR）。
- 怎么提交：登录 GitHub → 打开上面的 Edit 链接 → 在对应小节里加一行 → 页面底部选 “Create a new branch and start a pull request”。PR 说明里写明自己是作者。GDAL 维护者很忙，PR 要小、只加一行。
- 条目文字（.rst 文件我没能直接看到，下面按 GDAL 文档常用的 rst 链接写法写的；**粘贴前照着上下相邻几行的格式对齐**，比如 MyGeodata Cloud 那一行）：

放在 “Proprietary license / Other” 一节（GeoUnpack 网站本身不是开源的）：
```
- `GeoUnpack <https://geounpack.com/>`_: Browser-based converter for Esri layer/map packages (.lpk, .lpkx, .mpk, .mpkx), zipped file geodatabases, KML/KMZ and Shapefile, running GDAL as WebAssembly so files are not uploaded.
```
备选（如果你更想放开源的命令行工具，放在 “Free and open source” 一节；两行不要同时提，只选一行）：
```
- `esri-package-unpack <https://github.com/shenjiayi692-maker/esri-package-unpack>`_: Command-line tool that unpacks Esri .lpk/.lpkx/.mpk/.mpkx packages and zipped file geodatabases and converts their vector layers with ogr2ogr.
```
PR 标题和说明：
```
Doc: add GeoUnpack to "Software using GDAL"

Adds one line to doc/source/software_using_gdal.rst (Proprietary license / Other).

GeoUnpack is a free browser tool that uses GDAL compiled to WebAssembly (gdal3.js) to open Esri layer/map packages and zipped file geodatabases and convert them, together with KML/KMZ and Shapefile, without uploading the files.

Disclosure: I'm the author. Happy to move it, shorten it, or close this if it doesn't fit the page.
```

### B2 mcuking/Awesome-WebAssembly-Applications
- 链接：https://github.com/mcuking/Awesome-WebAssembly-Applications
- 为什么合适：专门收“用 WebAssembly 做的应用”，GeoUnpack 就是 GDAL 编译成 WebAssembly 在浏览器里跑。“Online Productive Tools” 一节里已有同类的浏览器转换工具（ConvertSTL、ConvertiZen），也收不开源的应用。列表里目前没有任何 GIS / GDAL 类应用，也没有 GeoUnpack。
- 它的规则（原文）：“Welcome PR if you find some Awsome WebAssembly Applications”
- 近 12 个月有没有更新：有。12-16 到 12-18 连续合并了 6 个外部作者加应用的 PR（#155–#160）。
- 是否免费：是。
- 怎么提交：PR，改 README.md，在 “Inside the browser → Online Productive Tools” 一节加一行。这个仓库还有一份中文 README（如果有 README_zh 之类的文件，同样加一行）。
- 条目文字（照它的格式）：
```
- [GeoUnpack](https://geounpack.com) - Opens Esri layer/map packages and file geodatabases and converts GIS files (KML, KMZ, Shapefile, GPX, GeoJSON) in the browser with GDAL compiled to WebAssembly.
```
PR 标题：`Add GeoUnpack to Online Productive Tools`（它最近合并的 PR 都是这个写法）。

### B3 aviaryan/awesome-no-login-web-apps
- 链接：https://github.com/aviaryan/awesome-no-login-web-apps
- 为什么合适：收“不用登录就能用的免费网页应用”，2,480 星。有 “File Converters” 一节；地图类已有 MapDraw（支持 GeoJSON/GPX/KML/KMZ）。GeoUnpack 不在上面。
- 它的规则（CONTRIBUTING.md 原文两句）：“Add new items at the bottom of the list of a category.” 另外要求：说明里写出特点**和主要缺点**、句末加句号；只收单个工具，不收“工具合集”；同类工具没有优势的不收。
- 近 12 个月有没有更新：有。维护者 2026-09-24 关闭了一个不合规的旧 PR（#314）；ecosyste.ms 的记录显示仓库近期有推送（那一页是缓存，只写“12 天前”，没有具体日期）。注意：#314 挂了两年半才被处理，说明**审核很慢**，提了以后不用追。
- 是否免费：是。
- 怎么提交：PR，改 README.md，加在 “File Converters” 一节的**最后一行**。
- 条目文字（按它的要求带上缺点）：
```
- [GeoUnpack](https://geounpack.com/) - Converts GIS files (KML/KMZ, Shapefile, GPX, GeoJSON, Esri .lpk/.mpk packages and zipped file geodatabases) in the browser without uploading them. Vector data only and no choice of output coordinate system.
```
（“只支持矢量、不能选输出坐标系”这两条缺点是我按 competitors.md 写的，发前确认还是不是这样。）

### B4 nologin.tools（免登录工具目录）
- 链接：https://nologin.tools （目前导航指向 https://nologin-tools.pages.dev ，提交页 https://nologin-tools.pages.dev/submit ）
- 为什么合适：只收“核心功能不用注册就能完成”的网页工具，不是 AI 工具目录。它说人工审核时会抓包看数据是在浏览器里处理还是传到服务器——这正是 GeoUnpack 的卖点。站方 2026 年在 dev.to 上持续发“免登录工具推荐”文章（4 月还在更新），有可能被选进文章。
- 它的规则（原文）：“Reviewers manually verify every submission.”
- 近 12 个月有没有更新：有（dev.to 上 2026 年一季度和 4 月的系列文章；页脚 © 2026）。
- 是否免费：**页面没写收不收费**，只提到有一个“认证徽章”。打开提交页如果要付费、要在网站放徽章或者要互换链接，就不做。
- 我没能确认的：提交表单有哪些栏；有没有“转换器 / 地图”分类。它还会检查第三方统计脚本，GeoUnpack 用了 Cloudflare Web Analytics，可能会被标注出来，照实填即可。
- 怎么提交：网页表单。通常要填名称、网址、一句话说明：
```
Name: GeoUnpack
URL: https://geounpack.com/
Description: Opens Esri layer/map packages (.lpk, .lpkx, .mpk, .mpkx) and zipped file geodatabases and converts KML, KMZ, Shapefile, GPX and GeoJSON. Files are processed in the browser with GDAL WebAssembly and are never uploaded. No account needed.
```

### B5 JoeWDavies/awesome-frontend-gis（勉强合适，放最后）
- 链接：https://github.com/JoeWDavies/awesome-frontend-gis
- 为什么合适：讲“网页端 GIS”的列表，有 “Web apps” 一节（mapshaper、geotiff.io 这类在线工具），gdal3.js 在它的 “Data Processing” 一节。GeoUnpack 不在上面。
- 它的规则（CONTRIBUTING.md，这次读到的是转述不是原文）：条目要和 web GIS 直接相关、要“成熟”（库或 API 至少上线几个月）、要“开放”，不开源的只在例外情况下收；按字母顺序放；格式是 `[名称](链接) - 首字母大写的说明，句号结尾。`；不收 AI 生成的凑数内容和商业 API 推广。
- 风险：GeoUnpack 上线才一个多月、网站代码不开源，**很可能被拒**。建议等到 2027 年 2 月以后（上线满 3 个月）再提，并在 PR 说明里讲清楚“免费、无登录、基于开源的 gdal3.js、配套的命令行工具是 MIT 开源”。
- 近 12 个月有没有更新：有。最近提交 2026-11-29（合并 PR #64、删掉过时条目）。
- 是否免费：是。
- 怎么提交：PR（它要求新建分支、PR 里带项目链接），加在 “Web apps” 一节，按字母顺序放在 geotiff.io 附近。
- 条目文字：
```
- [GeoUnpack](https://geounpack.com/) - Opens Esri layer and map packages, file geodatabases, KML and Shapefiles in the browser using GDAL WebAssembly.
```

### 两个没核实完的备选（先不做，等能读到再说）
- **RoboDonut/awesome-spatial**（https://github.com/RoboDonut/awesome-spatial ）：收地理空间类的 GitHub 仓库，Misc 一节里有 chupaESRI、spark-gdb 这类 Esri 相关工具，适合放命令行工具 esri-package-unpack。规则原文：“Pull requests and suggestions (via issue tracking) are welcome.”。**但最近一次提交的日期这次读不到**，可能已经不维护。Jiayi 打开仓库看 “last commit” 是不是在 2025-12 之后，是的话可以提，条目格式是一行裸链接加括号说明：
```
https://github.com/shenjiayi692-maker/esri-package-unpack (unpack Esri .lpk/.mpk packages and zipped file geodatabases to Shapefile, GeoPackage or GeoJSON with 7-Zip and GDAL)
```
- **FSF 自由软件目录**（https://directory.fsf.org ，参与说明 https://www.gnu.org/help/directory.html ）：收自由软件，esri-package-unpack 是 MIT 许可，理论上符合；GDAL 自己也在上面。编辑要注册 FSF 账号（“To edit our wiki, you must have an FSF account.”）。**新增条目的具体步骤、是否近期还在审核，这次都没读到**，而且要新注册一个账号，优先级低。

---

## 三、GIS Stack Exchange 候选（只读到 API 数据，没打开正文，暂不写草稿）

12-18 通过 Stack Exchange 官方 API 查到的：都未关闭、没有采纳答案。已排除你答过或已起草的 14 个（#12974、#470066、#30783、#28939、#29501、#64309、#137689、#430404、#49324、#108006、#210972、#32082、#165310、#304780）。

| 问题 | 提问年份 | 浏览 | 已有回答数 | 标题 |
|---|---|---|---|---|
| [#198474](https://gis.stackexchange.com/questions/198474) | 2016 | 2,276 | 2 | Viewing ESRI File GDB features without installing software（标题看是最对口的一个） |
| [#435282](https://gis.stackexchange.com/questions/435282) | 2022 | 930 | 1 | Extracting mpk file into MXD and its shapefiles… |
| [#124187](https://gis.stackexchange.com/questions/124187) | 2014 | 1,895 | 1 | Extract .mxd file + data from map package .mpk? |
| [#447098](https://gis.stackexchange.com/questions/447098) | 2022 | 1,360 | 1 | KMZ to shapefile |
| [#315846](https://gis.stackexchange.com/questions/315846) | 2019 | 381 | 1 | Converting KML with multiple layers to Shapefiles? |
| [#427003](https://gis.stackexchange.com/questions/427003) | 2022 | 537 | 0 | Convert KML to shapefile using GDAL/OGR2OGR to include…（标题被截断） |
| [#92714](https://gis.stackexchange.com/questions/92714) | 2014 | 1,648 | 2 | Why do I get an empty shapefile when converting this KMZ in QGIS? |

下一步：等 Jiayi 的 Chrome 重新连上，开一次会话逐个打开这 7 个，看已有回答有没有讲全、有没有人已经贴过 GeoUnpack，再决定写哪几条。这些和 gis-se-2026-12-07.md 里已经排好的 N2–N6 共用“每周最多 2 条、每天最多 1 个链接”的额度。

---

## 四、建议排期

原则：**每天最多发 1 条带链接的回答**；同一个论坛的两条带链接回答（A1、A3 都在 Autodesk）隔开一周；和 gis-se-2026-12-07.md 里已排的 GIS SE 回答（12-22 那周是 N3 无链接 + N4 带链接）错开日期。

**12-22 这一周做 2 项：**
1. **A1** Autodesk .gdb 帖（带链接）——周一或周二发。发前在 QGIS 里走一遍步骤、看一眼 Autodesk 论坛规则。GIS SE 的 N4（带链接）放到同一周的后半周，不要和 A1 同一天。
2. **B2** Awesome-WebAssembly-Applications 的 PR——这个仓库这几天合并得很快，趁热提。

**12-29 这一周做 2 项：**
1. **A3** Autodesk KML 点帖（带链接）——和 A1 隔一周。发前确认 /kml-to-csv/ 的导出列。
2. **B1** GDAL 官网 “Software using GDAL” 的 PR——元旦前后维护者可能回得慢，提了以后不用催，记进 backlink-library.md 等着就行。

之后再排（每周 1–2 项，无链接的可以随时穿插）：~~A2 Global Mapper~~（12-21 Jiayi 决定跳过：要专门注册论坛账号）、A5 Esri（无链接）、B3 no-login 列表 PR、B4 nologin.tools 表单；A4、A6 可做可不做；B5 等 2027 年 2 月以后。

每做完一项，在 backlink-library.md 里加一行（来源、日期、落地页、状态）。
