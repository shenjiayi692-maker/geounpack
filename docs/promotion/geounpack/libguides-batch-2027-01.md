# 大学 GIS 指南：1 月第一批 5 封（2026-12-27 核实，等 Jiayi 逐条同意）

来源：A 线《外链总清单-2026-12-27》第 5 节第 1 条 = `libguides-outreach.md` 第 6–20 行（15 所 + 备选 1 所）。这里是前 5 所。
**发送时间**：1 月 11 日那周（开学后）。每天最多 5 封，在网页版 Gmail 里发，链接保持直链。发之前再打开页面看一眼。
5 所都符合：页面还在、有公开的工作邮箱、免费、不要求回链。

| # | 学校 | 页面（更新日期） | 收件人 | 链到哪页 | 合适程度 |
|---|---|---|---|---|---|
| 6 | Western（加） | https://guides.lib.uwo.ca/gis/software （2026-09-08） | marisa.tippett@uwo.ca（页面上） | /open-lpk-in-qgis/ | 高：有具名馆员，还能顺手帮她更正一条过时链接 |
| 8 | Trent（加） | https://guides.lib.trentu.ca/GIS/software （2026-10-13） | khodge@trentu.ca（页面上） | /open-lpk-in-qgis/ | 高：开源软件一栏写得细，有具名负责人 |
| 9 | Penn State（美） | https://guides.libraries.psu.edu/GISopensource （2026-12-08） | ul-maps@lists.psu.edu（页面上；作者 Tara Anthony 只给了预约链接） | /gdb-to-shapefile/ | 中高：整份指南讲开源 GIS，本月刚更新 |
| 10 | Rutgers（美） | https://libguides.rutgers.edu/gis/opensourcegis （2026-10-05） | gis-help@rutgers.edu（页面上） | /open-lpk-in-qgis/ | 中：开源工具清单，没提文件格式 |
| 7 | Ottawa（加） | https://uottawa.libguides.com/GIS/OtherPlatforms （2026-08-18） | rduplain@uottawa.ca（在指南首页 https://uottawa.libguides.com/GIS 上） | / | 中：这页还是空的，只写 “In development!”，正好缺内容，但也可能没人在做 |

说明：旧模板里写“independent developer in Canada”，Jiayi 已搬到美国，这批不写所在地。

## 6. Western：marisa.tippett@uwo.ca
Subject: `Your GIS Software page: a new address for World Map, and a tool for Esri packages`
```
Dear Marisa Tippett,

I was reading your GIS Software guide and noticed that the World Map link under "Other GIS Software" goes to worldmap.harvard.edu, which now redirects to a project description. The platform itself moved to https://worldmap.maps.arcgis.com/ in 2021, in case you want to update the link.

I also have a suggestion of my own for that section. Students who use QGIS sometimes receive Esri layer packages (.lpk/.lpkx), which QGIS can't open directly. I wrote a page with two free ways to do it: by hand with 7-Zip, or with GeoUnpack, a browser tool I built: https://geounpack.com/open-lpk-in-qgis/. It is free, needs no account and does not upload the file. It handles vector layers only, up to 150 MB.

If it isn't a fit, no reply is needed.

Best regards,
Jiayi
hello@geounpack.com
```

## 8. Trent：khodge@trentu.ca
Subject: `For your open-source desktop section: Esri layer packages in QGIS`
```
Dear Kate Hodge,

Your Using GIS Software page covers ArcGIS Pro and QGIS side by side, so you may see this one: a student working in QGIS at home is sent a layer package made in ArcGIS Pro, and QGIS won't open it.

This page shows two free ways around that, one with 7-Zip and one in the browser: https://geounpack.com/open-lpk-in-qgis/. The browser option is GeoUnpack, which I built. The file stays on the student's computer, and the layers come out as GeoPackage, Shapefile or GeoJSON. It does not read rasters, and the limit is 150 MB per file.

Would it be useful next to the QGIS entry? If not, no reply is needed.

Best regards,
Jiayi
hello@geounpack.com
```

## 9. Penn State：ul-maps@lists.psu.edu
Subject: `Suggestion for the Open Source GIS guide: file geodatabases without ArcGIS`
```
Hello (attn. Tara Anthony),

Your Open Source GIS guide gives people QGIS, GRASS, SAGA and GeoDa to choose from. Data that arrives as a zipped Esri file geodatabase can be a hurdle for someone new to those programs.

I built a free page for that step: https://geounpack.com/gdb-to-shapefile/. You drop in the zipped .gdb, look at the layers on a map, and save the ones you need as Shapefile, GeoPackage or CSV. It uses GDAL inside the browser, so nothing is installed or uploaded. Files can be up to 150 MB, vector layers and tables only.

If you think it belongs in the guide, I'd be glad to see it there. If not, no reply is needed.

Best regards,
Jiayi
hello@geounpack.com
```

## 10. Rutgers：gis-help@rutgers.edu
Subject: `Open Source GIS Tools page: opening ArcGIS packages in QGIS`
```
Dear Susan Oldenburg,

Your Open Source GIS Tools page tells students that QGIS is on par with ArcGIS for geoprocessing and analysis. One practical gap remains when they work with ArcGIS users: QGIS can't read Esri layer packages (.lpk/.lpkx) as they are.

I put the steps on one page, including a manual method that uses only 7-Zip and QGIS: https://geounpack.com/open-lpk-in-qgis/. The same page has a converter I built, which runs in the browser and doesn't upload the file. It's free, with no account; vector data only, up to 150 MB.

It might sit well under "Additional resources" in the QGIS section. No reply is needed if it's not a fit.

Best regards,
Jiayi
hello@geounpack.com
```

## 7. Ottawa：rduplain@uottawa.ca
Subject: `Une idée pour la page « Other Platforms » de votre guide SIG`
```
Bonjour René Duplain,

La page « Other Platforms » de votre guide SIG indique qu'elle est en cours d'élaboration. Si vous cherchez des outils à y mettre, en voici un que j'ai créé : GeoUnpack (https://geounpack.com/).

Il ouvre dans le navigateur les paquets Esri (.lpk, .lpkx, .mpk, .mpkx) et les géodatabases fichier compressées, affiche les couches sur une carte et les exporte en Shapefile, GeoPackage, GeoJSON, KML ou CSV. C'est utile aux étudiants qui reçoivent ces fichiers sans avoir ArcGIS. L'outil est gratuit, sans compte, et le fichier n'est pas téléversé. Il traite les données vectorielles seulement, jusqu'à 150 Mo. L'interface est en anglais.

I'm happy to continue in English if you prefer. Si l'outil ne convient pas, nul besoin de répondre.

Cordialement,
Jiayi
hello@geounpack.com
```

## QGIS Canada：回 David Legris（现在就可以发）
- 帖子：https://discourse.osgeo.org/t/short-demo-idea-getting-data-out-of-esri-lpk-mpk-packages-into-qgis/158180
- 12-10 david_legris 回复说想法有意思，建议在之后的会议上分享，并问大家意见。之后没人再回，我们也没回。
- 下次会议：2027-01-21，美东 13:00（曼谷 1-22 01:00），线上 1 小时。议程页还空着：https://github.com/QGIS-ca/qgis-ca-website/wiki/QGIS-Canada-User-Group-Meeting-2027-01-21
- 要 Jiayi 本人上线讲 5 分钟（英语或法语）。
```
Hi David, thank you, and sorry I'm only answering now. I'd be glad to show it at the January 21 meeting if there's room: 5 minutes plus questions, with the plain QGIS and 7-Zip method first.

@jmckenna, I see the agenda page for January is open. Shall I add it there myself, or would you rather do it?

If anyone has an Esri package that gives them trouble in QGIS, send it my way before then and I'll use it as the example.
```

## 剩下的（之后每周最多 5 所，发之前逐个核实）
Brown、Utah State、Denver、NYU、Vanderbilt、Harvard Map Collection、Melbourne、RMIT、UWA、York，备选 Oxford Bodleian（12-06 前后 CadHop 也给 bodleian.ox.ac.uk 发过信，发之前先查，别让同一个人收到两封）。
