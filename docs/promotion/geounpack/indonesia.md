# 印尼推广：渠道、机会和草稿（2026-12-01）

背景：印尼是 GeoUnpack 最大的潜在市场（选词线 11-30：kml to shp 词组约 49,100/月，美国同组 2,770）。12-01 上线了印尼语版 /id/、/id/kmz-ke-shp/、/id/shp-ke-kml/。这里记录印尼推广能做什么。规矩照 PLAYBOOK 6.4：每天最多一条带链接的回复，先给不用工具的做法再提工具，写明是自己做的，发帖由 Jiayi 点发送。

## 1. 发现：印尼最大的真实需求是 OSS / KKPR 的“SHP 多边形”

- 印尼企业办营业许可（OSS-RBA）和空间利用许可（KKPR）时，要上传经营地点的 **SHP 多边形**：一个 .zip，里面至少有 .shp、.shx、.dbf、.prj 四个文件。常见做法是在 Google Earth 里画多边形 → 存 KML/KMZ → 转成 SHP → 打包 zip 上传。
- 来源（12-01 核实过）：
  - 帕查查兰大学 DPB-UNPAD 专门做了一个免费网页工具给小企业画 OSS 多边形，说明里写着输出 .zip（.shp/.shx/.dbf/.prj）、WGS84/EPSG:4326：https://dpb.unpad.ac.id/?p=6185 ，还有一份 PP 28/2025 的教程 PDF（Google Earth 画图 → QGIS 导出 shapefile）。
  - prolegal.id 的科普文章写的流程就是“Google Earth 画多边形 → 存 KML/KMZ → 用别的软件转 SHP → 压成 ZIP 上传 OSS”：https://prolegal.id/mengenal-peta-polygon-dalam-oss-fungsi-dan-pentingnya-untuk-perizinan/
  - 一份 KKPR 申请说明（Google Docs PDF）和德马克县的 KKPR 指南都写了：坐标数据至少 4 个扩展名 .shp/.shx/.dbf/.prj，打成 .zip（德马克县写了不超过 25 MB）。
  - 一篇讲“OSS 读不了 SHP”报错的文章（news.sah.co.id）说常见原因是四个文件不全、坐标系不对，并建议 zip 名字不要有空格。
- 这些人大多**不是 GIS 用户**，是小企业主和代办许可的顾问，正好需要“KML 进、SHP zip 出、不用装软件”。
- 12-01 已改代码配合这个用法：只导出一个图层时，zip 里直接是 .shp/.shx/.dbf/.prj（不再套文件夹），文件名不带空格和括号。
- **已做（12-01，Jiayi 决定先上线）**：/id/shp-polygon-oss/，即 “Buat file SHP polygon untuk OSS / KKPR dari Google Earth”（从 Google Earth 的 KML 做 OSS 用的 SHP），写清楚 OSS 的要求、检查清单（多边形、WGS84、四个文件、zip 名无空格），并注明以 OSS 官方要求为准、我们不是官方。注意不能写成“OSS 官方工具”（PLAYBOOK 红线 1）。

## 2. 外联对象（12-01 复核后）

- **rambay.id：不联系。** 复核发现它是综合资讯站（同站还写贷款、信用卡、机场贵宾室），不是 GIS 站，链接价值低；网站当天也打不开。
- **pixelcooker.blogspot.com：不联系。** 2017 年的老博客，没有联系方式，评论区无人。
- **改为联系：美国佐治亚州自然资源部（Georgia DNR）野生动物资源处。** 它给环境审查申请人的《Shapefile Creation Instructions》教人用 Google Earth 画多边形，再用 mygeodata 在线转成 zip 的 shapefile。GeoUnpack 不上传文件、单图层输出根目录四件套，正好合适。收件邮箱 Nongame.Review@dnr.ga.gov（他们网站上公开的环境审查共享邮箱）。英文邮件 12-01 给了 Jiayi 一键发送的链接。状态：待 Jiayi 发。

### 原先列的两家（留作记录）

| 网站 | 内容 | 为什么合适 | 状态 |
|---|---|---|---|
| rambay.id | 《Cara Mengubah File KML ke SHP Shapefile》，讲 QGIS、ArcGIS 和在线工具三种方法，还专门警告机密数据别用在线工具 | GeoUnpack 不上传文件，正好回应它的警告 | 我这边打不开网站（robots 读不到），联系方式要 Jiayi 在页面底部找（Kontak / About） |
| pixelcooker.blogspot.com | KML/KMZ 转 SHP 的 QGIS 视频教程，强调 KML 属性在 HTML 表里、很多软件转换后属性会乱 | GeoUnpack 会把 ExtendedData 正确转成 .dbf 列 | 博客评论区或作者联系方式待查 |

外联邮件草稿（印尼语，一家一封，名字和文章标题替换后由 Jiayi 发；每家只跟进一次）：

```
Subjek: Saran untuk artikel "Cara Mengubah File KML ke SHP": konverter yang tidak mengunggah file

Halo [nama/admin],

Saya membaca artikel Anda tentang cara mengubah KML ke SHP. Bagian peringatan agar data rahasia tidak dikonversi lewat layanan online sangat tepat.

Saya membuat GeoUnpack (https://geounpack.com/id/), konverter KML/KMZ ke SHP yang berjalan sepenuhnya di browser: file tidak diunggah ke server mana pun. Atribut ExtendedData tetap menjadi kolom .dbf, dan jika satu folder berisi titik, garis, dan poligon, hasilnya dipisah per jenis. Hasil satu layer berupa .zip berisi .shp, .shx, .dbf, dan .prj (WGS84), sehingga bisa langsung diunggah, misalnya untuk OSS/KKPR.

Jika menurut Anda bermanfaat bagi pembaca, mungkin bisa ditambahkan sebagai alternatif online yang tidak mengunggah file. Kalau ada masukan atau file yang gagal dikonversi, saya senang memperbaikinya.

Terima kasih,
Jiayi
GeoUnpack — https://geounpack.com
```

（发之前请 GPT 再顺一遍语气；这封信只做介绍，不付钱、不交换链接。）

## 3. 社群（Facebook 群组、Telegram、Kaskus）

- 印尼 GIS 用户主要在 Facebook 群组（例如以 “GIS Indonesia”“QGIS Indonesia”“Forum Surveyor Indonesia” 为名的群）和 Telegram 群里交流。我访问不了 Facebook，没法核实具体群名、人数和群规，所以没有列链接。
- Jiayi 可以这样做：用自己的 Facebook 搜上面这些词，进人多、近一个月仍活跃的群；先读群规（很多群禁止推广链接，或只允许周末发）；**先在别人的提问下用文字回答怎么做**，确实合适时再提工具。
- 回答模板（有人问 “cara convert kml ke shp” 时，按帖子内容改第一句）：

```
Kalau ada QGIS: seret file .kml ke peta, klik kanan layer → Export → Save Features As → ESRI Shapefile. Jika satu file berisi titik, garis, dan poligon, ekspor per jenis karena satu shapefile hanya bisa berisi satu jenis geometri.

Kalau tidak bisa instal aplikasi, saya membuat konverter gratis yang berjalan di browser dan tidak mengunggah file: https://geounpack.com/id/ (hasilnya .zip berisi .shp, .shx, .dbf, .prj dalam WGS84).
```

## 4. 印尼语 YouTube

见 `youtube-scripts.md` 的视频 4（KML to SHP，英文为主，加印尼语字幕和印尼语标题版本）。

## 待办（同步记在 docs/TODO.md 第 8 项）
- [x] OSS/KKPR 印尼语页面：12-01 已上线 /id/shp-polygon-oss/。
- [ ] Jiayi：找 rambay.id、pixelcooker 的联系方式，发外联邮件（发前 GPT 顺稿）。
- [ ] Jiayi：Facebook 群组按第 3 节做，每天最多一条带链接的回复。
