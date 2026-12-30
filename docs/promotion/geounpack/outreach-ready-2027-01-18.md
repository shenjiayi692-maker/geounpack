# 1-18 那周可发的 2 条（12-30 写好；第 1 条 12-30 23:32 已发，第 2 条没发）

每条发之前：重新打开页面，确认引用的内容还在；给 Jiayi 看过、她同意才发或提交。链接用直链，不付钱、不换链接，每家只联系一次。

## 1. Prolegal（印尼法律服务站，邮件）
- 页面：https://prolegal.id/mengenal-peta-polygon-dalam-oss-fungsi-dan-pentingnya-untuk-perizinan/ （2025-09-29 发布，2026-01-15 改过）
- 为什么合适：文章教人在 Google Earth 画多边形、存成 KML/KMZ，再“用别的软件”转 SHP，但没说用哪个。ChatGPT 带来的访问一半以上落在我们讲这件事的页面。
- 收件人：info@prolegal.id（页面上公开的邮箱，12-30 读到）
- 目标页：/id/shp-polygon-oss/
- **2026-12-30 23:32 已发**，Jiayi 确认文案后发出，原文未改。不再跟进。

```
Subjek: Artikel peta polygon OSS: alat gratis untuk mengubah KML ke SHP

Halo tim Prolegal,

Artikel Anda tentang peta polygon OSS menjelaskan bahwa polygon dari Google Earth disimpan sebagai KML atau KMZ, lalu dikonversi ke SHP dengan perangkat lunak tambahan. Pembaca yang tidak punya aplikasi GIS mungkin bingung harus memakai apa di langkah ini.

Saya membuat GeoUnpack, konverter gratis yang berjalan di browser: https://geounpack.com/id/shp-polygon-oss/
File KML atau KMZ diubah menjadi satu .zip berisi .shp, .shx, .dbf, dan .prj (WGS84). File tidak dikirim ke server dan tidak perlu mendaftar. Ini bukan layanan resmi OSS.

Jika menurut Anda berguna, mungkin bisa disebut di langkah konversi tersebut. Tidak perlu membalas jika kurang cocok.

Terima kasih,
Jiayi
```
中文大意：你们的文章说 Google Earth 的多边形要存成 KML/KMZ 再用别的软件转 SHP，没装 GIS 软件的读者可能不知道用什么。我做了一个免费的浏览器工具，转出来是含四个文件的 zip，不上传、不用注册，也不是 OSS 官方服务。觉得有用的话可以在那一步提一句，不合适不用回。

## 2. Mergin Maps 文档（GitHub issue）
- 页面：https://merginmaps.com/docs/migrate/arcgis/ ，“Data Formats” 一节讲 Shapefile / File Geodatabase 转 GeoPackage，没提 .lpk 这类包；页面底部有 “Help us improve this page!” 链到 GitHub。
- 目标页：/open-lpk-in-qgis/
- 提交前在它的 GitHub 仓库看一眼有没有贡献规则、同类 issue。

> **Title:** Migrate from ArcGIS: mention layer and map packages (.lpk, .mpk)
>
> The Data Formats section explains how to convert Shapefile and File Geodatabase layers to GeoPackage. ArcGIS users are often sent layer or map packages instead (.lpk, .lpkx, .mpk, .mpkx), and QGIS does not open those directly.
>
> They are archives with a file geodatabase inside, so a sentence like this might help:
>
> "If your data is in a layer or map package, extract it first with 7-Zip and open the .gdb folder inside in QGIS, or convert it to GeoPackage in the browser with GeoUnpack (https://geounpack.com/open-lpk-in-qgis/)."
>
> Disclosure: I made GeoUnpack. It is free and the file is not uploaded. The 7-Zip route works on its own, so feel free to leave the link out.

## 看过、这次不用
- qickey.com《file-polygon-shp-complete》：教程用 Google Earth → KML → QGIS，正合适，但没有邮箱，只有评论框，也看不出最近有没有人管。先放着。
- legalitaskita.id《peta-shp-polygon-oss》：12-30 网页打不开，没读到联系方式，下次再看。
- studiopolygon.id、bizmark.id：自己就做同类工具，是竞品。记一笔：两家都能直接在网页上画多边形，studiopolygon 还能导入 KML、SHP、GeoJSON。
- forumpenanamanmodal、bankjim：2021 年的老博客，不联系。
