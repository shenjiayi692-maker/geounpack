# GeoUnpack 推广帖草稿：V2EX「分享创造」+ Show HN（2026-12-07）

先看这一条再发：**两个社区都不欢迎 AI 写的帖子。**
- Hacker News 的社区规则原文："Don't post generated text or AI-edited text."（https://news.ycombinator.com/newsguidelines.html ，2026-12-07 核实）
- V2EX 站长 Livid 2026 年 3 月公开说过，发 AI 生成内容是被封号"最高效"的方式，社区对 AI 灌水零容忍（转述来源：https://www.80aj.com/tag/community-management/ ）。
- 所以下面的文字请当作**事实清单和结构参考**：意思照着走，句子用你自己的话重写一遍再发（尤其是 HN 的英文评论，别直接粘贴）。所有事实都已对照代码核过，你改写时不用再查。

核对过的事实（2026-12-07，来源：geounpack 仓库 src/app.js、src/worker.js、src/pages.json、docs/HANDOFF.md、docs/TODO.md）：
- 能打开：.lpk/.lpkx/.mpk/.mpkx、压缩的 .gdb；另外 KML、KMZ、GPX、CSV、Excel(.xlsx)、Shapefile。
- 能导出：GeoPackage、Shapefile、GeoJSON、KML、KMZ、CSV、Excel、GPX。
- 引擎：7z-wasm + gdal3.js 2.8.1，跑在 Web Worker 里；GDAL wasm 约 28 MB，从自己的 Cloudflare R2（cdn.geounpack.com）加载，jsDelivr 备份。
- 限制：单个文件 150 MB；只支持矢量（不支持栅格、瓦片包、场景包）；符号样式 .lyr/.lyrx 不转换。
- 收费：付费墙没开（paywall: false），现在完全免费、不用注册。以后开始收费，帖子里的"免费"要改。
- 统计：只发匿名事件计数（事件名 + 类别，如扩展名和文件大小区间 + 页面路径），不发文件名和内容。
- 开源：网站本身**不开源**；命令行版 https://github.com/shenjiayi692-maker/esri-package-unpack 开源（MIT）。PyPI 还没发布，发布前帖子里**不要写 pip install**。
- 站内有 41 个工具页，含 7 个印尼语页（/id/）。印尼语页对 V2EX 和 HN 读者没用，帖子里不提。

---

## 一、V2EX「分享创造」

- 节点：分享创造（https://www.v2ex.com/go/create ）。这个节点就是给大家发自己做的东西的，但 V2EX 不喜欢硬广：写清楚为什么做、技术上怎么做、局限是什么，不写"最好用""神器"。
- 发帖后当天守着回复几小时，有人挑毛病就认真回，不争论。
- 正文约 420 字（不算链接）。

**标题：**
```
做了个浏览器里打开 Esri .lpk/.mpk/.gdb 的小工具，文件不上传（GDAL + WebAssembly）
```

**正文：**
```
做 GIS 的朋友可能遇到过：别人发来一个 .lpk / .mpk（Esri 的图层包、地图包）或压缩的 .gdb，没有 ArcGIS 就打不开，改成 .zip 也报错。

其实这些包是 7-Zip 压缩包，里面是文件地理数据库，GDAL 能直接读。所以我做了 GeoUnpack：把 7-Zip 和 GDAL 的 WebAssembly 版放进 Web Worker，在浏览器里解包、地图预览，再导出 Shapefile、GeoPackage、GeoJSON、KML、CSV、Excel。文件不上传，全程在你自己的电脑上处理。

踩过的坑：GDAL 的 wasm 有 28 MB，超过 Cloudflare Pages 单文件 25 MB 上限，只好放到 R2 上；第一次加载慢一点，之后有缓存。全在内存里跑，目前限 150 MB，只支持矢量。

现在免费、不用注册：https://geounpack.com
网站没开源，但同思路的命令行版（Python + ogr2ogr，MIT）开源了：
https://github.com/shenjiayi692-maker/esri-package-unpack

站点只记匿名使用次数，不记文件名和内容。有打不开的文件或难用的地方，欢迎留言。
```

---

## 二、Show HN（只发一次）

### 1. 对照最新规则（2026-12-07 读 https://news.ycombinator.com/showhn.html 和 newsguidelines.html）
| 规则 | GeoUnpack 情况 |
|---|---|
| 必须是自己做的、大家能直接试用的东西；不收落地页、注册页、博客文章 | 符合：打开网页就能用，有示例文件，不用注册 |
| 最好不要求注册或留邮箱 | 符合 |
| 做的人要在场回答问题 | 发帖后守 2–3 小时 |
| 标题以 "Show HN" 开头；不用大写、感叹号等夸张写法 | 下面的标题符合 |
| 不要请朋友点赞或评论 | **绝对不要**，包括微信群里转发求赞 |
| 不要发 AI 生成或 AI 改写的文字 | 作者评论请用自己的话写，下面的英文只作参考 |

### 2. 和 11-21 旧稿相比改了什么
- 加上了：KML/KMZ/GPX/CSV/Excel/Shapefile 也能打开和互转；能导出 Excel 和 GPX；开源的命令行版仓库（回应 HN 读者常问的"开源吗"）；匿名统计的说明（HN 读者会去看网络请求，"什么都不离开浏览器"要说准确）；引擎从自己的 R2 加载。
- 去掉了："independent developer in Canada" 里的地点（请你按现在的实际情况自己决定写不写、写哪里）。
- 没提印尼语页面（和 HN 读者无关）。

### 3. 标题（77 个字符）
```
Show HN: GeoUnpack – Open Esri .lpk/.mpk/.gdb files in the browser (GDAL WASM)
```
URL 填：`https://geounpack.com/`

备选（79 个字符，更强调"不用 ArcGIS"）：
```
Show HN: GeoUnpack – Convert Esri .lpk/.mpk/.gdb without ArcGIS, in the browser
```

### 4. 作者第一条评论（参考稿，请用自己的话重写）

要点顺序：你是谁 → 问题是什么 → 怎么做的 → 局限 → 开源部分 → 想要什么反馈。

```
Hi HN, I'm Jiayi, an independent developer.

People in GIS often get Esri "packages" (.lpk/.mpk, and the newer .lpkx/.mpkx) or zipped file geodatabases from agencies or consultants, and the official way to open them needs ArcGIS. It turns out they are 7-Zip archives with a file geodatabase inside, which GDAL's OpenFileGDB driver can read.

GeoUnpack runs 7-Zip (7z-wasm) and GDAL (gdal3.js) in a Web Worker. It lists the layers, previews them on a Leaflet map and exports GeoPackage, Shapefile, GeoJSON, KML/KMZ, CSV, Excel or GPX. It also converts between KML/KMZ, GPX, Shapefile and spreadsheets with coordinate columns. Your file is never uploaded; the only requests are the engine download and an anonymous event counter (event name and size bucket, no file names or contents).

The GDAL wasm is about 28 MB, over Cloudflare Pages' 25 MB per-file limit, so it is served from R2 with jsDelivr as a fallback. First load is slow, then it's cached.

Limits: vector only (no raster or tile packages), files up to 150 MB because everything runs in memory, and symbology (.lyr/.lyrx) is not converted.

The site isn't open source, but I put the same approach in a small MIT command-line tool (Python + 7-Zip + ogr2ogr): https://github.com/shenjiayi692-maker/esri-package-unpack

It's free with no sign-up. I'd especially like files that break it.
```

### 5. 什么时候发（北京时间）
- 目标：美国周二到周四上午。12 月美东是冬令时（EST，比北京晚 13 小时）。
- **推荐：北京时间周二、周三或周四 晚上 21:00–22:30 发**（= 美东早上 8:00–9:30，美西早上 5:00–6:30）。
- 最近的几个窗口：12 月 8 日（周二）、9 日（周三）、10 日（周四）晚上 21:00；或下周 15–17 日同一时间。
- 发完后守到北京时间凌晨 0:30–1:00 左右回复评论。如果那天晚上守不了，就换一天，不要发了不管。
- 避开：周末 Product Hunt 发布的同一周末（两边要同时守评论，忙不过来）；美国节假日。
- 如果你人在美国，直接按当地时间：周二到周四早上 8:00–9:30（美东）发。
- 只发一次。没人看也不要删了重发（HN 会把重发当成刷屏）。
