# GeoUnpack 外联第三批：10 个新目标（2026-12-18 核实）

## 先看这里：这是什么、你要做什么

- 这是接下来两周的外联名单：**12-22 那周发 5 封，12-29 那周发 5 封**。最相关的 5 个排在 12-22 那周。
- 10 个目标都是新的，和以前联系过或已经写好草稿的都不重复（已排除：GWU、UNT、Manitoba、UBC、McMaster、Yale、Waterloo、Dartmouth、KU、UChicago、UT Austin、UTK、GISGeography、Georgia DNR、TerraLab、采矿 QGIS 手册、Sedgwick County，以及 `libguides-outreach.md` 里还没发的那 15 家）。
- 每个页面我都在 12-18 实际打开看过。表里“页面上的相关内容”一栏的英文引文是页面原话；“联系方式”一栏的邮箱都是页面上公开写着的，没有一个是猜的。
- **你要做的事：**
  1. 用自己的 Gmail 一封一封发，纯文本，一天最多 5 封。
  2. 发之前花 10 秒打开页面，确认引用的那句话和邮箱还在（特别是第 2 个 Corvallis，见下面“不确定的地方”）。
  3. 每封信只放了一个 GeoUnpack 链接，不要再加别的链接；不提互换链接，不提付费。
  4. 两周没回信最多跟进一次，之后不再写。发完在最后的“发送记录”表里记日期。
  5. 从 Gmail 草稿发的时候留意链接有没有被包成 google.com/url 跳转（12-16 遇到过），有的话重新粘贴干净的链接。

## 总表

| 序号 | 机构/网站 | 页面网址 | 页面上的相关内容 | 联系方式及出处 | 推哪一页 | 建议哪一周发 |
|---|---|---|---|---|---|---|
| 1 | Montana Bureau of Mines and Geology（蒙大拿州矿业与地质局，州政府机构）GIS 数据下载说明页 | https://www.mbmg.mtech.edu/About/GIS/download_gis_data.asp | 页面专门讲地图包："A map package (.mpk or .mpkx) contains a map document"，并说要用 ArcMap 的 Extract Package 工具解开；小标题写着 "ArcMap (being retired) or ArcGIS Pro package"。页面没写日期，但同站 GIS 页写着 "As of 2026" | John Sanford（GIS Manager）Jsanford1@mtech.edu，出处：https://www.mbmg.mtech.edu/About/GIS/main.asp （GIS 部门人员名单） | /mpk-viewer/ | 12-22 |
| 2 | City of Corvallis（俄勒冈州科瓦利斯市）GIS 数据下载页 | https://www.corvallisoregon.gov/gis | 每周发布 Esri file geodatabase、Shapefile、KML、DXF；对没有 GIS 软件的人写的是 "a free program, Arc Explorer, can be downloaded from Esri"（这个软件 Esri 早已停用）。页面没写日期 | GIS@corvallisoregon.gov，出处：同一页（"Please email GIS@corvallisoregon.gov to request GIS data."） | /gdb-to-shapefile/ | 12-22 |
| 3 | UC Irvine 图书馆 GIS 指南 “GIS/Geospatial Data Formats” | https://guides.lib.uci.edu/gis/formats | 有专门的 GDB 小节："The file geodatabase is a collection of geographic datasets of various types."。更新日期 2026-12-16 | ask@uci.libanswers.com，出处：同一页的 “Report a problem” 链接。页面信息里的作者是 Danielle Kane，但没有她的个人邮箱，所以信里写 attn. | /gdb-to-shapefile/ | 12-22 |
| 4 | University of Washington 图书馆 GIS 常见问题（FAQ） | https://guides.lib.uw.edu/research/gis/faq | “What types of files are provided on WAGDA?” 里写 "Files hosted on WAGDA vary in the format and software used to access them."，列了 geodatabase；另有一节给没有 Esri 软件的人推荐 QGIS 教程。更新日期 2026-12-16 | uwlib-gis@uw.edu，出处：同一页 “Who do I contact for more information?”（"Our email is uwlib-gis@uw.edu."） | /（首页） | 12-22 |
| 5 | MIT 图书馆 GIS 指南 “Make an Online Map” | https://libguides.mit.edu/gis/webmap | 逐个列出在线地图工具能收的格式，例如 ArcGIS Online："Supported data types: .shp (saved as .zip), .csv, .txt, .gpx"；Google My Maps 收 .kml。没有讲手里是 .gdb 或图层包时怎么办。更新日期 2026-12-11 | gishelp@mit.edu，出处：同一页（"Email gishelp@mit.edu for information about our ArcGIS Online institutional account."） | /（首页） | 12-22 |
| 6 | Duke University 图书馆 ArcGIS 指南 “GIS File Formats” | https://guides.library.duke.edu/arcgis/arcgis_formats | Geodatabase 条目："The geodatabase will show up on your computer as a folder with the .gdb extension."。更新日期 2025-09-23 | asklib@duke.edu，出处：同一页的 “Report a problem” 链接（页面没有具体馆员） | /gdb-to-shapefile/ | 12-29 |
| 7 | Colorado State University Geospatial Centroid（学校的 GIS 中心）“Geospatial File Formats” | https://gis.colostate.edu/geospatial-file-formats | 每种格式下有“怎么打开”的链接。Shapefile 有 "Open a Shapefile in QGIS"，但 KML 一节只有 "Create and open a KML in Python" 和 R，没有不写代码的办法。页面没写更新日期，页脚是 ©2026 | gis@colostate.edu，出处：https://gis.colostate.edu/about/services/contact/ （“Contact the Centroid” 页） | /kml-to-shapefile/ | 12-29 |
| 8 | Clackamas County（俄勒冈州克拉克默斯县）GIS Data Portal | https://www.clackamas.us/gis/data-portal | "Data is offered as shapefiles."，并写明县里不提供其他格式："no further support is offered by Clackamas County GIS including offering the data in different formats"。页脚 ©2026 | gisquestions@clackamas.us，出处：同一页的 “Email:” 一栏 | /shapefile-to-kml/ | 12-29 |
| 9 | University of Oregon 图书馆 GIS 指南 “Open-source GIS” | https://researchguides.uoregon.edu/gis/open-source | 免费开源软件清单（QGIS、GRASS GIS、MapWindow），QGIS 写的是 "a free, open-source GIS you can download to your computer's desktop"。更新日期 2026-11-03 | Chelsea Nestel（Data Services）nestel@uoregon.edu，出处：同一页的馆员名片 | /open-lpk-in-qgis/ | 12-29 |
| 10 | Case Western Reserve University 图书馆 GIS 指南 “Software” | https://researchguides.case.edu/GIS/software | 软件页，推荐 QGIS："A popular, free, and open-source alternative to ESRI ArcGIS is QGIS."。更新日期 2026-08-03 | R. Benjamin Gorham（Research Data and GIS Specialist）rxg498@case.edu，出处：同一页的 “Email Me” 名片 | /（首页） | 12-29 |

排序理由：前 5 个要么页面直接讲 .mpk/.gdb 怎么打开（1、2、3），要么本周刚更新、说明有人在维护（3、4、5）。后 5 个里 6 是老的 ArcMap 指南，7、8 走的是 KML/Shapefile 互转，9、10 只是“免费软件清单”，相关度弱一些。

## 不确定的地方（发之前请看）

- **第 1 个 MBMG**：GeoUnpack 只读矢量图层，不读栅格。地质图的地图包里可能带栅格底图，所以信里写明了 “vector layers only, not rasters”，不要删这句。
- **第 2 个 Corvallis**：我读到的可能是网页的缓存版本，页面也没有日期。发之前请打开页面确认 “Arc Explorer” 那句还在；如果已经改掉，这封就不要发。
- **第 3 个 UCI、第 6 个 Duke**：邮箱是图书馆的通用报错邮箱，不是具体馆员的，回信概率偏低。
- **第 6 个 Duke**：这份指南讲的是旧版 ArcMap，最后更新是 2025 年 9 月，可能不太有人改了。
- **第 7 个 CSU、第 8 个 Clackamas**：页面没有更新日期，只有页脚年份 2026。
- **第 9、10 个**：页面本身没提 .lpk 或 .gdb，只是开源/免费 GIS 软件清单，和之前发给 UT Austin 的那封是同一类。
- 两个网址因为访问权限没能打开，所以没用：https://libguides.uvic.ca/geospatialdata （UVic 图书馆）和 https://www.maine.gov/dep/gis/index.html 。

## 看过但没放进来的

- Maine DEP GIS 数据页（https://www.maine.gov/dep/gis/datamaps/ ）：很对口，写着地图包 “必须装有授权的 ArcGIS Pro”，但页面只有电话，没有邮箱或表单。以后找到邮箱可以补。
- Mississippi 811 “GIS Information & Resources”（https://www.ms811.org/gis-information-resources/ ）：有一张转换工具表（Mapshaper、MyGeodata、geojson.io），很适合加 GeoUnpack，但页面上找不到邮箱或联系表单。
- NY DEC 林地税法 480a 数据提交指南（2026-04，foresttaxlaw@dec.ny.gov）：他们本来就接受 shapefile、gdb、kml/kmz、gpx，用户不太需要转换，理由不够强。
- Larimer County 数据下载页：同时提供 .gdb 和 .shp，只有联系表单，需求弱。
- Ohio State 图书馆地理数据指南（sadvari.1@osu.edu）：只是数据来源清单，没有格式或软件内容。
- NCSU 图书馆格式页：没有日期，内容很旧（还在讲 .mdb），只有通用咨询表单。
- Leventhal Map Center 格式指南：2025-05 已归档。GSC Planning 的 KML 转 SHP 教程是 2015 年的。giswiki.ch 的在线转换器清单 2016 年后没更新。
- Blue Marble、Mapcreator、stephentaylor.ca（GIS.tools）：商业公司或自己做转换工具的，算竞品，不联系。

---

## 12-22 那周（5 封）

### 1. Montana Bureau of Mines and Geology

收件人：Jsanford1@mtech.edu

主题：

```
Your GIS data download page: opening .mpk/.mpkx without ArcGIS
```

正文：

```
Dear John Sanford,

Your GIS data download page explains that a map package (.mpk or .mpkx) is opened in ArcMap or ArcGIS Pro and unpacked with the Extract Package tool. Members of the public and students without an Esri licence get stuck at that step. I built GeoUnpack (https://geounpack.com/mpk-viewer/), a free tool that opens a map package in the browser, shows its layers on a map and exports Shapefile, GeoPackage or KML. Nothing is uploaded. It reads vector layers only, not rasters. If a note for non-Esri users would help, feel free to use it. No reply needed if it's not a fit.

Best regards,
Jiayi
```

### 2. City of Corvallis GIS

收件人：GIS@corvallisoregon.gov

主题：

```
Your GIS Data Download page: the Arc Explorer suggestion
```

正文：

```
Hello,

Your "GIS Data - Download" page tells people without GIS software that "a free program, Arc Explorer, can be downloaded from Esri". Esri has retired that viewer, so residents who download your file geodatabase may have no easy way to look inside it. Two free options that still work are QGIS and GeoUnpack (https://geounpack.com/gdb-to-shapefile/), a browser tool I built: drop in the zipped .gdb, see the layers on a map, export Shapefile, KML or CSV. Nothing is installed or uploaded. Thank you for publishing the city's data every week. No reply needed if it's not a fit.

Regards,
Jiayi
```

### 3. UC Irvine Libraries

收件人：ask@uci.libanswers.com

主题：

```
Small addition for the GDB entry on your GIS data formats page
```

正文：

```
Hello (attn. Danielle Kane),

Your GIS/Geospatial Data Formats page describes the file geodatabase as "a collection of geographic datasets of various types". Students who download a zipped .gdb but work on a laptop without ArcGIS often cannot get past that point. I built GeoUnpack (https://geounpack.com/gdb-to-shapefile/), a free browser tool that opens a zipped file geodatabase, previews the layers and exports Shapefile, GeoPackage, GeoJSON or KML. It runs on the student's own computer, so nothing is uploaded. A one-line pointer beside the GDB entry might save a few trips to the lab. No reply needed if it's not a fit.

Best regards,
Jiayi
```

### 4. University of Washington Libraries

收件人：uwlib-gis@uw.edu

主题：

```
For your GIS FAQ: opening WAGDA geodatabases without ArcGIS
```

正文：

```
Hello,

Your GIS FAQ lists geodatabases among the file types hosted on WAGDA and points people without Esri access to QGIS training. Those same users often hit a wall when a download is a zipped .gdb or an Esri layer package. I built GeoUnpack (https://geounpack.com/), a free browser tool that opens zipped file geodatabases and .lpk/.mpk packages, shows the layers and exports Shapefile, GeoPackage, GeoJSON or KML. Files are never uploaded; everything runs locally. It might fit next to the QGIS entry under "Where can I learn to use other GIS software?". No reply needed if it's not a fit.

Best,
Jiayi
```

### 5. MIT Libraries GIS Services

收件人：gishelp@mit.edu

主题：

```
For "Make an Online Map": getting Esri files into the supported formats
```

正文：

```
Hello,

Your "Make an Online Map" page lists the supported data types for each tool, for example ".shp (saved as .zip)" for ArcGIS Online and .kml for Google My Maps. Students whose data arrives as a file geodatabase or an Esri layer package cannot load it into any of them as it is. I built GeoUnpack (https://geounpack.com/), a free browser tool that opens those files and exports Shapefile, KML, GeoJSON or CSV, ready to upload. Nothing leaves the student's computer. If a pointer for that conversion step would help, feel free to add it. No reply needed if it's not a fit.

Best regards,
Jiayi
```

---

## 12-29 那周（5 封）

### 6. Duke University Libraries

收件人：asklib@duke.edu

主题：

```
A note for the Geodatabase entry in your ArcGIS formats guide
```

正文：

```
Hello,

Your "GIS File Formats" page notes that a geodatabase "will show up on your computer as a folder with the .gdb extension". Students who take that folder home to a computer without ArcGIS often can't open it. I built GeoUnpack (https://geounpack.com/gdb-to-shapefile/), a free browser tool: zip the .gdb folder, drop it in, preview the layers and export Shapefile, GeoPackage, GeoJSON or KML. Nothing is uploaded or installed. If it helps your users, a short mention beside that entry would be welcome. No reply needed if it's not a fit.

Best regards,
Jiayi
```

### 7. Colorado State University Geospatial Centroid

收件人：gis@colostate.edu

主题：

```
For your Geospatial File Formats page: a no-code way to open KML
```

正文：

```
Hello,

Your Geospatial File Formats page gives QGIS and ArcGIS Pro steps for shapefiles, while the KML section offers only Python and R. Beginners who have just received a KML or KMZ and need a shapefile for class usually don't code yet. I built GeoUnpack (https://geounpack.com/kml-to-shapefile/), a free browser tool that opens KML/KMZ, shows it on a map and exports Shapefile, GeoPackage or GeoJSON. Nothing is uploaded. It could sit beside the Python and R links as a no-install option. No reply needed if it's not a fit.

Best,
Jiayi
```

### 8. Clackamas County GIS

收件人：gisquestions@clackamas.us

主题：

```
Your GIS Data Portal: for people who need another format
```

正文：

```
Hello,

Your GIS Data Portal says the data "is offered as shapefiles" and that the county can't supply other formats. That is fair, but some residents only have Google Earth and need KML. I built GeoUnpack (https://geounpack.com/shapefile-to-kml/), a free browser tool: drop in the zipped shapefile, check it on a map and save KML, KMZ, GeoJSON or CSV. Nothing is uploaded and nothing is installed. Pointing people to it (or to QGIS) could spare your team some format requests. Thanks for making the data free. No reply needed if it's not a fit.

Regards,
Jiayi
```

### 9. University of Oregon Libraries

收件人：nestel@uoregon.edu

主题：

```
For your Open-source GIS page: Esri layer packages and QGIS
```

正文：

```
Dear Chelsea Nestel,

Your Open-source GIS page points students to QGIS, GRASS GIS and MapWindow. One thing that trips them up after switching is data shared as Esri layer packages (.lpk/.lpkx), which QGIS cannot open directly. I built GeoUnpack (https://geounpack.com/open-lpk-in-qgis/), a free browser tool that unpacks those files and exports GeoPackage, Shapefile or GeoJSON ready for QGIS. Nothing is uploaded; it runs on the student's own computer. If useful, it could follow the QGIS entry. No reply needed if it's not a fit.

Best regards,
Jiayi
```

### 10. Case Western Reserve University, Kelvin Smith Library

收件人：rxg498@case.edu

主题：

```
For your GIS Software page: when QGIS users receive Esri packages
```

正文：

```
Dear Benjamin Gorham,

Your GIS Software page recommends QGIS as "a popular, free, and open-source alternative" to ArcGIS. Students who take that route still receive data from ArcGIS users as layer packages, map packages or zipped file geodatabases, and get stuck opening them. I built GeoUnpack (https://geounpack.com/), a free browser tool that opens those files, shows the layers on a map and exports Shapefile, GeoPackage, GeoJSON or KML. Nothing is uploaded, and there is nothing to install. It might be worth a line under the QGIS section. No reply needed if it's not a fit.

Best regards,
Jiayi
```

---

## 发送记录

| 序号 | 机构 | 发送日期 | 跟进（最多一次） | 结果 |
|---|---|---|---|---|
| 1 | Montana MBMG | 12-21 已发（网页版 Gmail，直链） | | |
| 2 | City of Corvallis | 不发：12-21 核实页面已改成 ArcGIS Hub 门户，Arc Explorer 那句没了 | | |
| 3 | UC Irvine | 12-21 已发（网页版 Gmail，直链） | | |
| 4 | Univ. of Washington | 12-21 已发（网页版 Gmail，直链） | | |
| 5 | MIT | 12-21 已发（网页版 Gmail，直链） | | |
| 6 | Duke | 12-21 已发（顶替 Corvallis，网页版 Gmail，直链） | | |
| 7 | Colorado State | 等开学后（12-28 没能复核页面，未起草） | | |
| 8 | Clackamas County | 12-28 草稿（Chrome 核实页面，已改直链） | | |
| 9 | Univ. of Oregon | 等开学后（12-28 没能复核页面，未起草） | | |
| 10 | Case Western Reserve | 等开学后（12-28 没能复核页面，未起草） | | |
