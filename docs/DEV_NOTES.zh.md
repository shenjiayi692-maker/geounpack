# 开发注意事项清单（每次开发前必读）
_最后更新 2026-11-03_

## 已定事项
- 站点 A（创意软件降级）：**openolder.com**；站点 B（GIS 文件转换）：**geounpack.com**。先用 Cloudflare Pages 的免费子域名开发，正式推广前再注册域名。
- 收款：**Stripe**，在开始收费之前接入；需要先弄清楚税务问题（见第 6 节）。
- 代码：用户 GitHub 上的私有仓库（geounpack、openolder 各一个）。
- 投入：用户每周 5–10 小时；第一年预算 USD 200。
- 身份：个人名义；论坛使用个人账号。

## 1. 通用原则
- [ ] 文件**只在浏览器本地处理**，不上传服务器；页面上明确写出来。
- [ ] 每个页面都必须是能直接用的工具，不批量生成纯文章页。
- [ ] 域名、品牌名、Logo 里不出现 Adobe、Premiere、Ableton、Esri、ArcGIS；正文可以描述性地提及；页脚写“与 Adobe / Esri / Ableton 无关联，商标归各自所有者”。
- [ ] 每个工具都有“请先备份原文件，转换后请自行检查结果”的提示。
- [ ] 使用的开源库在“关于 / 许可”页注明：gdal3.js（LGPL-2.1，附源码链接）、7-Zip / 7z-wasm（LGPL）、prem-down（MIT，保留版权声明）。
- [ ] 统计只用不需要 Cookie 的方案（Cloudflare Web Analytics）。

## 2. Esri 转换器（geounpack）
### 读取
- [ ] 输入：.lpk、.lpkx、.mpk、.mpkx（都是 7z 压缩包），以及 gdb.zip（普通 zip）。
- [ ] 一个包里常有多个版本的同一个库（v10 和 v108、p12 和 p20）：**只取最新版本的文件夹**，避免图层重复。
- [ ] 包里可能有多个 .gdb，也可能有 .shp，要全部扫描。
- [ ] 同时列出“有几何的图层”和“纯属性表”（关系表、附件表 `__ATTACH`）。
- [ ] 读取每个图层的：名称、要素数、几何类型、坐标系。

### 导出
- [ ] 格式：GeoJSON、Shapefile（打包成 zip）、KML、CSV，**另加 GeoPackage**（推荐格式）。
- [ ] GeoJSON 和 KML 统一转成 WGS84（EPSG:4326）。
- [ ] 纯属性表只提供 CSV 导出。2026-12-12 起，选了别的格式而表被存成 CSV 时，完成提示里会说明“Tables without geometry were saved as CSV.”
- [ ] 带 Z 值的几何导出 Shapefile 前先去掉 Z（`-dim XY`），否则会失败。
- [ ] **Shapefile 的限制要提醒用户**：字段名最多 10 个字符、大整数会被截断、单个文件最大 2GB；数据要求精确时推荐 GeoPackage 或 GeoJSON。
- [x] ~~复杂多边形打开 GDAL 的跳过重组选项（`OGR_ORGANIZE_POLYGONS=SKIP`）~~ **不要用**：它会把所有洞变成实心多边形（2026-12-27 发现并去掉；实测速度没有差别）。
- [ ] GeoJSON 坐标精度保留小数点后 6 位，减小文件体积。
- [ ] 日期时间字段在 Shapefile 里会降级成日期，需要提示。

### 性能和体验
- [x] GDAL 引擎（压缩后约 11MB）2026-12-12 起提前加载：鼠标移到上传框、键盘聚焦、把文件拖进页面或移到示例按钮上时，app.js 发 `warm` 给 worker（worker.js 的 getGdal 只加载一次，之后打开文件等同一次加载）。浏览器开了省流量（saveData）时不预加载。预加载失败不提示，打开文件时再试、再报。
- [ ] 转换放在 **Web Worker** 里跑，避免页面卡死。
- [ ] 第一版文件上限 **150MB**；超过时给出友好提示。
- [x] 处理中显示已用秒数；超过 40MB 的文件提示“可能需要 1–2 分钟，请保持页面打开”（`bigFileMB`）。
- [ ] 只导出用户勾选的图层，不默认全部导出。2026-12-12 起表头有“全选”框（多于 1 个图层时显示），默认仍只勾第一个有图形的图层。
- [ ] 实测参考：0.7MB 的文件约 1.3 秒；98MB 的文件约 50 秒，内存约 1.2GB。
- [ ] 内存不足时捕获错误，提示用户“换用更小的文件，或者一次只导出一个图层”。

### 免费与付费
- [ ] 免费：预览不限；导出 1 个图层，且不超过 1,000 个要素。
- [ ] 付费：一次性 USD 7 解锁当前文件（7 天有效）；或 USD 19/月。价格在第 4 个月按数据调整。
- [ ] 授权在浏览器本地保存，不需要注册账号。

### 待测
- [ ] .lpkx 栅格包（例如 Venice_Elevation_Data，> 160MB）。
- [ ] 直接上传 gdb.zip。
- [ ] Windows、Mac 和低内存设备上的实际表现。

## 3. Premiere 降级（openolder）
- [ ] 核心逻辑参考 prem-down（MIT）：2026 版省掉了一些字段，要补回去，再改项目版本号。动手前核对它的 LICENSE 文件和版本对照表。
- [ ] 文件处理流程：gzip 解压 → 修改 XML → 重新压缩。
- [ ] 必须在用户电脑上真机测试（Creative Cloud 7 天试用，**等 Demo 做好再开**，记得到期前取消）。
- [ ] 测试用例：空工程、多序列、特效和字幕、新遮罩功能、> 50MB。
- [ ] 通过标准：2026 → 2025 能打开的比例 ≥ 80%。
- [ ] 页面上列出降级后会丢失的 2026 新功能。

## 4. Ableton 降级（openolder 的子页面，第 6 周以后）
- [ ] 先核对 live_set 的许可证。
- [ ] .als 也是 gzip 压缩的 XML；需要改版本头。
- [ ] 识别 Live 12 独有的设备（以 Ableton 官方更新日志为准），提示用户先冻结并合并这些音轨。
- [ ] 测试需要 Live 11 和 12（试用版、朋友，或者在 r/ableton 招募）。

## 5. SEO 与 GEO（被 AI 引用）
- [ ] 每个“格式 → 格式”一个页面；标题、URL、H1 用精确的搜索词。
- [ ] 每页包含：能用的工具 + 3–5 步的使用说明 + 常见问题（直接回答问题本身）。
- [ ] 结构化数据：SoftwareApplication、FAQPage、HowTo。
- [ ] robots.txt **允许** AI 爬虫（GPTBot、PerplexityBot、Google-Extended 等）；提供 llms.txt。
- [ ] 同时提交 Google Search Console 和 **Bing Webmaster Tools**（ChatGPT 的联网搜索依赖 Bing）。
- [x] 加对比表格（本工具 / MyGeodata / QGIS 手动办法），AI 摘要很喜欢引用表格。（mygeodata-alternative、open-lpk-in-qgis 两页）
- [x] “关于”页写清作者、原理、限制、联系邮箱 hello@geounpack.com（**需要在 Cloudflare Email Routing 设置转发**）；所有页面带 og 分享预览。
- [ ] 站点地图、页面加载速度、移动端适配。
- [x] 2026-12-07 worker.js `isMacJunk`：扫描、列文件、复制 .gdb、散装文件都跳过 `__MACOSX`、`._*`、`.DS_Store`；多个 .gdb 时逐个 try，一个失败不影响其他；错误分类只把真正的分配失败当内存不足，`out of bounds`/`Aborted(` 等归为数据读不了（app.js 分类 `bad_data`）。测试样本加了带 __MACOSX 的 zip（docs/TESTING.md）。
- [x] 2026-12-06 减少全站重复文字（TODO 第 10 项 P1，哥飞 SEO 技巧第 10–12 条；没有新增页面）：① 底部“Other converters”：完整分组列表只留在首页；其他英文页只列自己那一类（build.mjs 的 CATEGORIES），本类少于 2 页时借最近的一类（GPX、Shapefile、Excel 借 KML/KMZ，mygeodata 借 Esri 包），再加最多 3 个入口（All converters=首页、LPK to Shapefile、KML to Shapefile）；当前页不再显示灰框。所有地方都不再链接 noindex 页（底部块、印尼语顶栏、英文页的“ID”入口、404 页；changelog 里指向 noindex 页的链接构建时变成普通文字）；英文页不再出现印尼语链接文字（顶栏有“ID”）。印尼语页只列可收录的印尼语页 + 对应英文页（没有对应页时链英文首页）。② “Supported formats”表：完整 7 行只在首页；其他页只显示本页输入（和输出，如果输出也是一种输入格式）的 1–3 行，报错页和 mygeodata 页按 LPK/MPK/GDB；“Output: … Vector layers and tables only…”那句只留在首页，各页的限制说明由内容会话写进正文。表头 “Input” 改成 “Format”。③ 格式下拉框改成短名（SHP、GeoPackage、GeoJSON、KML、KMZ、CSV、Excel、GPX），说明文字（如 “KML: Google Earth”）显示在下拉框下面一行，由 CSS 按 `data-fmt` 画出（app.js 在切换格式时更新）；拖放框里的扩展名列表、信任行（Files stay on your device 等）、页脚的 “Open and convert…” 和 “Keep a copy…” 两句也改成 `data-t` 属性 + CSS `content`：用户照样看得到，但不算页面正文。Esri 无关联和商标声明仍是真正的 HTML 文字（项目规则）；Fazier 徽章保留；/about/ 本来就有“保留原文件、检查结果”的话。印尼语页同样处理（ID_UI 同步更新，印尼语说明在 styles.css 用 `:lang(id)`）。④ 首页 title 改为 “Esri Package Converter: Open LPK, MPK & GDB Without ArcGIS”（和 H1 一致）；/mygeodata-alternative/ 的 H1 改为 “MyGeodata Converter Alternative That Keeps Your Files Local”，导语和 “Where GeoUnpack is narrower” 段各如实提一次 MyGeodata Converter（上传后在服务器转换；格式更多、能处理栅格），不贬低。⑤ 测试：smoke-kml-shp 第 6 条和 smoke-id 最后一步改成“只拖 roads.shp 能打开并提示缺 .dbf”；两个脚本可用 `PORT=…` 换端口（多个会话同时测时 8811/8855 会被占用）；smoke-id 的 390px 横向滚动检查现在算失败数。结果：smoke-kml-shp、smoke-id、smoke-tables、smoke-browser（survey.lpk + curves_gdb.zip，ArcGIS Online 样本这次下载不了）都 failures: 0；45 页 360px 无横向滚动。重复文字（seo-audit 脚本，可收录页里在 ≥5 个其他页出现的文字占比）：Esri 包页 55% → 28%，GDB 页 61% → 27%，KML 组 55% → 26%，报错页 48% → 18%；每页站内链接（导航+底部块）约 45 个 → 11–19 个（首页 36 个）。
- [x] 2026-12-05 打开时容错：缺 .shx 从 .shp 重建、缺 .dbf 补只有 RECORD 字段的表（worker.js `buildShx`/`buildDbf`）；压缩包内再拆两层（zip/7z/lpk/lpkx/mpk/mpkx）；包内 .gpkg/.geojson/.kml/.gpx 也注册；没有矢量数据时 `whyNoVector` 按包内文件判断是只有样式、栅格还是瓦片。补零件和缺 .prj 的提示放在单独的 `.status.extra` 行。
- [x] 2026-11-23 多图层导出：一个图层失败不再让整批失败，其余图层照常打包下载，提示里写明失败图层、格式和 GDAL 报错原文，并建议换格式或发文件给我们。起因：11-23 有用户在 /mpk-viewer/ 打开 10–50 MB 的 .mpk 13 次，导出失败 35 次（原因只记了 other），成功 10 次。用 8 个真实样本（含同名图层、附件表、Z 值、真曲线、75 MB 文件）反复导出均无法复现。导出和预览失败的统计改为 `类别:格式:几何类型`（类别为 crs/geometry/field/exists/js/read/memory/other，不记录 GDAL 原文，因为其中可能含图层名）；部分成功记为 `export_ok` 的 `格式:multi:partial`。
- [x] 2026-11-27 文件超过 150 MB 上限时，统计从只记 `too_big` 改为 `too_big:扩展名:超出分段`（150-300mb / 300-500mb / 500mb-1gb / gt1gb），用来判断提高上限能不能留住这些用户。起因：11-24 有 3 次 too_big，不知道超出多少。不记文件名。
- [x] 2026-12-17 KML 容错：严格 XML 解析失败时修一遍再试（去掉开头杂字、补 gx:/xsi:/atom:/xal: 等前缀声明、单独的 & 转义、去控制字符），仍失败才报 bad_kml。崩溃“other”类的 detail 带浏览器报错第一个词（other:<词>）。测试：messy.kml、messy.kmz、garbage.kml，smoke-kml-shp failures: 0。
- [x] 2026-11-28 支持 KML / KMZ / Shapefile 输入，新增 5 页（kml-to-shapefile、kmz-to-shapefile、kmz-to-kml、shapefile-to-kml、shapefile-to-kmz），依据选词线《页面路线图-geounpack-2026-11-28》（Semrush 美国：kmz to shapefile 720/KD12、kml to shp 720/14、kmz to kml 390/14 等）。做法：这版 GDAL wasm 只有 KML 驱动（没有 LIBKML，会丢 ExtendedData），所以 KML/KMZ 在页面主线程用 @tmcw/togeojson（BSD-2，已加到许可页）转成 GeoJSON 再交给 GDAL；每个顶层文件夹一层，同一文件夹里点线面混合时按类型拆成“名称 (points/lines/polygons)”，MultiGeometry 也拆开；样式字段丢掉，描述保留文本；导出 Shapefile/GPKG/CSV 时标 EPSG:4326。KMZ 打开后另给一个“下载 KMZ 里原始 KML”按钮（原样，保留样式）。Shapefile：可多选 .shp/.shx/.dbf/.prj/.cpg，或拖 .zip；缺 .shx/.dbf 时给出明确提示；没有 .prj 时导出 KML/GeoJSON 不重投影、照原坐标输出并提示。统计新增 open_ok 扩展名 kml/kmz/shpset、open_fail 类别 bad_kml / shp_parts、export_ok `kml:original`。测试：`scripts/make-kml-shp-samples.py` + `scripts/smoke-kml-shp.cjs`（8 个用例，failures: 0），pyogrio 核对了属性（ExtendedData 字段进 .dbf）、要素数、坐标范围和 UTM→WGS84 重投影；Esri 回归（survey.lpk、curves_gdb.zip）failures: 0。首页标题没动（不干扰 12-19 对比）。上线后发现：worker.js 缓存 1 小时，新 app.js 会碰到旧 worker（报 Unknown message openGeojson）；build 现在给 worker 网址加内容哈希 `?v=`；浏览器还会缓存 app.js 和 styles.css，所以所有 HTML 里引用它们也加内容哈希，页面、app.js、worker 永远配套。
- [x] 2026-11-29 第二组 5 页（和 11-28 的 5 页合起来是 PLAYBOOK“新站先放 10 页”的第一批）：kml-to-gpx、gpx-to-kml、kml-to-csv、open-kml-file、shapefile-viewer。新增 GPX 输入（togeojson.gpx，分成 Waypoints / Tracks / Routes 三层，多段轨迹保持一条多段线）和 GPX 输出（GDAL GPX 驱动：点→航点、线→轨迹 FORCE_GPX_TRACK，其他属性进 extensions；面层报错“GPX 不能放面”，其余层照常导出）。KML/GPX 来源的点图层导出 CSV 用 X、Y（经度、纬度）两列，线面仍是 WKT；Esri 来源的 CSV 不变（仍 WKT）。GPX 轨迹点时间不会带进 KML/CSV（页面已如实写）。测试：smoke-kml-shp.cjs 扩到 14 个用例 failures: 0，pyogrio 核对 GPX 航点/轨迹/名称、CSV 的 X/Y 列；Esri 回归 failures: 0；5 页 390px 无横向滚动。
- [x] 2026-12-06 按 SEO 评估（TODO 第 10 项 P2 第 5–7 条、P3 第 9–11 条）只改 pages.json 里 19 个 Esri/GDB 页的文字：目标词进开头第一句和 1–2 个 H2，补每对格式独有的说明（KML/KMZ 重投影到 WGS84、属性成 ExtendedData 文本、符号不带；Shapefile 10 字符/254 字符/2 GB/日期丢时间；GeoJSON 经度在前、6 位小数、无几何的表出 CSV；GDB 转 CSV 一律 WKT 且保留原坐标系，要经纬度列选 Excel；查看器页第一句回答怎么打开，mpkx-viewer 加 “What is an .mpkx file?”），updated 改为 2026-12-06。没改代码和模板。
- [x] 2026-12-06 印尼语 4 个可索引页（/id/、/id/kmz-ke-shp/、/id/shp-ke-kml/、/id/shp-polygon-oss/）按印尼搜索词重写正文（TODO P4 第 13–14 项，哥飞第 16 条）：标题和 H1 改用 “Convert … ke …”，开头和第一个 H2 讲 “Cara convert … online” 三步，加 QGIS 做法、“Tanpa upload: aman untuk data OSS/KKPR”（链到 /id/shp-polygon-oss/）和 “Masalah umum” 小节；正文多用 “SHP”、少用 “shapefile”；OSS 页加 “cara membuat SHP untuk OSS”“polygon OSS”“Masalah umum SHP OSS”。只改 pages.json 内容，不改代码；页面说法都按 app.js/worker.js 核对过（KMZ 读顶层 doc.kml、SHP 输出 2D 和 WGS84、单图层 zip 无文件夹、文件名空格换下划线、缺 .shx 重建、缺 .dbf 只剩记录编号）。待母语者校对。
- [x] 2026-12-06 页脚加 Fazier “Launched on Fazier” 徽章（Fazier 免费上架的条件，宽 120px，图片从 fazier.com 加载）；隐私页补一句说明这张图会让 Fazier 看到访问者 IP。测试：smoke-id 和 smoke-kml-shp 里“只拖一个 roads.shp 应报错”那一条现在不报错：这是另一会话的提交 6197b8b（缺 .shx/.dbf 时自动重建）带来的预期变化，测试里的期望值过时了，下次开发会话把这两条测试改成“能打开”。和徽章无关。
- [x] 2026-12-02 批量上页面风险自评（TODO 第 9 项）后：pages.json 支持 `noindex` 字段（构建时该页输出 `<meta name="robots" content="noindex, follow">`，不进 sitemap 和 llms.txt，所在的英印 hreflang 对不输出）。先用在 12-01 超批次加的 kml-to-kmz、kml-to-excel、excel-to-kml 和对应 3 个印尼语页。另：地图预览弹窗里的属性值去掉 HTML 标签再显示（KML 描述里的 `<b>` 不再原样露出；导出的数据不变）。测试 smoke-kml-shp / smoke-id / smoke-tables 都 failures: 0。
- [x] 2026-12-01 印尼语版 /id/（依据选词线《海外市场-各站-2026-11-30》：印尼库 kml to shp 词组 49,100/月，美国同组 2,770；印尼前排全是英文工具，没有原生印尼语工具）。3 页：/id/（Konversi KML ke SHP，对应 /kml-to-shapefile/）、/id/kmz-ke-shp/、/id/shp-ke-kml/。做法：pages.json 里 `lang: "id"` + `alt`（对应英文页），build 用 ID_UI 把模板界面文字替换成印尼语（找不到原文就报错，防止模板改了漏译）、html lang=id、og:locale、印尼语导航、相关链接只列印尼语页 + 英文首页；中英对应页互加 hreflang（en / id / x-default=英文）；三个英文对应页导航加“Bahasa Indonesia”。app.js 用 CFG.lang=id 时把状态和错误信息按 ID_TEXT 翻译（没列到的少见信息保持英文），图层类型、预览按钮、混合图层后缀（titik/garis/poligon）也翻译。翻译是 Claude 写的；12-01 用 GPT 按提示词校对，59 处修改已采纳（正文、界面、工具提示）。测试：scripts/smoke-id.cjs（3 页 390px 无横向滚动、KMZ→SHP 导出、印尼语状态和错误信息）failures: 0；英文 14 用例、Esri 回归 failures: 0。
- [x] 2026-12-01 每页底部“Other converters”按类别分组（PLAYBOOK 5“分门别类罗列”）：Esri 包、GDB、KML/KMZ、Shapefile、GPX、报错专页、更多、Bahasa Indonesia；当前页显示为不可点的灰框。新增必备页 /changelog/（更新记录，页脚入口，印尼语页显示“Catatan pembaruan”）。修了手机窄屏问题：360px 宽度下几乎所有英文页的顶部导航会撑出横向滚动（11-28 加 KML 入口后），现在导航在窄屏可横向滑动；英文对应页的印尼语入口改成短的“ID”。38 页 360px 全部无横向滚动。
- [x] 2026-12-01 只导出一个图层、结果有多个文件时（如 Shapefile），文件直接放在 zip 根目录，不再套一层文件夹；Shapefile 文件名里的空格、括号等换成下划线（例：Routes_areas_poligon.shp）。原因：上传表单（ArcGIS Online、印尼 OSS-RBA/KKPR 的 SHP 多边形）要求 zip 里直接是 .shp/.shx/.dbf/.prj、文件名不要有空格。多个图层仍是一层一个文件夹。所有测试 failures: 0。
- [x] 2026-12-01 新增印尼语页 /id/shp-polygon-oss/（Buat SHP Polygon untuk OSS dan KKPR），Jiayi 决定先上线。依据（12-01 查证）：OSS 填经营地点时可选点（经纬度）或多边形（上传 SHP Complete）；KKPR 要求坐标为 SHP 多边形，至少 .shp/.shx/.dbf/.prj，打包 .zip，多边形内不能有未申请的区域，部分地区写明不超过 25 MB；UNPAD 的 OSS 工具输出 WGS84。页面写明不是官方工具、以 oss.go.id 和当地 DPMPTSP 为准。没有对应英文页（不加 hreflang）。印尼语导航加“SHP untuk OSS”。实测：模拟 Google Earth 的多边形 KML → zip 根目录直接是 .shp/.shx/.dbf/.prj/.cpg，Polygon、EPSG:4326。
- [x] 2026-12-01 按选词线给的 mygeodata 印尼流量顺序（kml→kmz 611、kml/kmz→xlsx 约 270、xls→kml 257）补功能和页面。新增 Excel (XLSX) 输出：先导出 CSV（点用 AS_XY、线面用 AS_WKT，统一转 WGS84、去掉 Z），再用 GDAL XLSX 驱动写表，坐标列改名为 longitude / latitude / geometry_wkt。新增表格输入（.xlsx 每个 sheet 一层，.csv）：xlsx 先转 CSV，再用 CSV 驱动按列名找坐标（longitude/lon/lng/long/x/bujur，latitude/lat/y/lintang，或 WKT/geometry* 列），视为 WGS84；导出 KML 时自动用 name/nama/title 等列当地标名。.xls（旧格式）这版 GDAL 读不了，给明确提示让用户另存为 .xlsx/CSV。注意：gdal3.js 的 open() 只认 /input 或 /output 开头的路径。新增 6 页：英文 kml-to-kmz、kml-to-excel、excel-to-kml，印尼语 /id/kml-ke-kmz/、/id/kml-ke-excel/、/id/excel-ke-kml/（互加 hreflang）。底部分类加“Excel and CSV”。测试：scripts/smoke-tables.cjs（7 个用例，含印尼语 xlsx、无坐标 csv、旧 xls、Esri 包导出 xlsx）failures: 0，pandas/pyogrio 核对列名、坐标、KML 地标名；其他三套测试 failures: 0；45 页 360px 无横向滚动。
- [x] 2026-12-06 KML 组 10 页（kml-to-shapefile、kmz-to-shapefile、kmz-to-kml、shapefile-to-kml、shapefile-to-kmz、kml-to-gpx、gpx-to-kml、kml-to-csv、open-kml-file、shapefile-viewer）按哥飞第 10–11 条改正文（TODO 第 10 项 P3 第 12 条）：目标词进开头和 1–2 个 H2（正文 4–5 次），每页补 1–2 段只属于这对格式的说明，内容都对照代码和实际导出核过。顺手改正 3 处与代码不符的旧说法：kml-to-gpx 原写“保留高程”，实测 GDAL 3.8.4 写 GPX 时航点和轨迹都不带 <ele>，已改成“高程和时间不写入 GPX”；shapefile-to-kmz、shapefile-viewer 原写“只有 .shp 打不开”，12-05 起会重建 .shx、缺 .dbf 只剩记录编号；kml-to-csv 原写 X/Y 在最后，实际点图层 X、Y 是前两列。只改 src/pages.json 这 10 条，updated=2026-12-06。
- [x] 2026-11-22 打开失败时，统计里多记扩展名、文件头类型（7z/zip/rar/gzip/pdf/xml/other）和大小区间，格式 `原因:扩展名:文件头:大小`；失败提示里请用户把文件发到 hello@geounpack.com。起因：上线首日解包失败 4 次、成功 3 次。
- [x] 2026-11-21 匿名使用统计：前端 `track()` 用 sendBeacon 发到 `/api/e`（`functions/api/e.js`，Cloudflare Pages Function），按“日期 + 网站 + 页面 + 事件 + 简短类别”累加到 D1 数据库 `site-events` 的 `counts` 表（两个网站共用，生产环境绑定名 `DB`）。只接受白名单事件，不存文件名、图层名、IP 或 Cookie；隐私页已写明。新增事件要同时改 `functions/api/e.js` 的白名单（两个仓库各一份）。
- [x] 2026-11-21 根据 Search Console 第一周数据：新增 KMZ 导出（浏览器里把 KML 压成 doc.kml）；新增 gdb-to-kmz、mpkx-viewer、lpkx-viewer 三页（“mpkx”“lpkx file”“gdb to kmz”有展示但没有对应页面）；改写 open-lpk-in-qgis、open-lpk-without-arcgis、mpk-viewer、lpk-viewer 的标题和描述（展示多、点击少）。改过的页面在 pages.json 里带 `updated` 字段。4 周后对比这几页的点击率。
- [x] 2026-11-21 新增 3 个“报错信息”落地页（用户会把报错原文复制到 Google）：error-reading-package-contents（ArcMap“Invalid package / Error reading package contents.”）、qgis-gdb-not-a-valid-data-source（QGIS“… is not a valid or recognized data source”）、compressed-zipped-folder-is-invalid-lpk（把 .lpk 改名 .zip 后 Windows 提示“压缩文件夹无效”）。每条报错原文都在 Esri 支持文章 / QGIS 问题跟踪 / 社区帖子里核对过；页面写明哪些情况救不了（只有栅格、只引用服务器数据、文件下载不完整）。open-lpk-in-qgis、open-lpk-without-arcgis 也补了报错原文。
- [x] 2026-11-13 审查后的改动：`404.html`（避免软 404）；每个落地页在 `src/pages.json` 的 `body` 字段里有 110–210 词的独有内容（新增页面时必须写 `body`，不能只写导语）；`layer-package-to-shapefile` 并入 `lpk-to-shapefile`（`public/_redirects` 做 301）；分享预览图 `public/og.png`；标题超过 60 字符时自动去掉品牌后缀；sitemap 的 lastmod 用内容更新日期（`scripts/build.mjs` 里的 `CONTENT_UPDATED`，或每页的 `updated` 字段），**改了页面内容要手动更新这个日期**。
- [x] 2026-11-13 修复：引擎崩溃后按钮恢复可用；同一个文件可以重新选择；同名图层导出不再互相覆盖；导出文件名保留中文等非英文字符；隐私页写明 jsDelivr；工具下方加了“文件打不开？告诉我们”的邮件链接。

## 6. 收款与税务（开始收费前完成）
- [ ] Stripe 账号、产品和价格、Checkout 结账页、成功后的授权发放。
- [ ] 退款政策页、条款页、隐私政策页。
- [ ] **税务提醒**：直接用 Stripe，各国的销售税和增值税要自己负责。欧盟对向个人消费者销售数字服务的非欧盟卖家，从第一笔起就有增值税义务；加拿大 GST/HST 有小商户门槛。开始收费前请咨询会计，或者改用替你处理税务的平台（Paddle、Lemon Squeezy）。

## 7. 上线前检查
- [ ] 正式域名、HTTPS、站点地图。
- [ ] Search Console + Bing Webmaster。
- [ ] 结账流程实测（含退款）。
- [ ] 移动端和桌面端检查；大文件和错误提示检查。
- [ ] 隐私、免责、许可、非关联声明。
- [x] 2026-12-07 印尼语页按母语校对改 11 处句子（pages.json）；app.js 的缺 .prj / 缺 .dbf / 重建 .shx 提示加进 ID_TEXT 并经 tr() 显示，smoke-id 已能看到印尼语提示。
- [x] 2026-12-11 支持直接打开 .geojson / .json：页面里解析，按点/线/面拆成图层（混合几何也能导出 Shapefile）；文件里写了旧式 crs（如 EPSG:3857）会保留并正确换算，不会被当成 WGS 84。扩展名识别从最多 6 个字母改成 7 个（geojson）。首页格式表加一行 GeoJSON。smoke-kml-shp 加 3 个用例（混合几何、EPSG:3857、坏 JSON），样本由 make-kml-shp-samples.py 生成到 samples/gj/。没有新增页面。
- [x] 2026-12-12 落实《GeoUnpack 全面评审》里能改的部分（详见 TODO 第 13 项）。以后改动要守的几条：
  - 示例按钮：除 /lpk-to-shapefile/（HTML 里自带示例块）外，按钮由 app.js 生成（文字不进 HTML，不被索引）；用哪个示例由 build.mjs 的 `SAMPLE` 按页面的 `from` 决定，文件在 `public/examples/`，用 `scripts/make-samples.py` 生成（只用标准库）。
  - 打开文件后 `.tool` 加 `has-result`：上传框缩成一条，按钮在屏幕外时滚动到工具区。隐藏结果区时要同时去掉这个 class。
  - 导出提示分三种：成功（绿色，写在 #status）；格式自身的限制（目前只有 GPX 不能存面）算“跳过”，单独一行 `.export-note.warn`，不带“把文件发给我们”，统计记 `export_skip`，不记 `export_fail`；真正的失败单独一行 `.export-note.error`，带反馈邮件链接。换输出格式时清掉上一次导出的提示，恢复“找到几个图层”那句。新增的提示要同时加进 ID_TEXT / ID_WORDS。
  - 整个页面都接收拖放（以前拖到上传框外，浏览器会直接打开文件、离开工具）。拖进文件夹（通常是 .gdb）时在浏览器里用 fflate 不压缩打成 zip 再走原来的打开流程，统计里扩展名记 `folder`。
  - 统计：新事件要加进 `functions/api/e.js` 的白名单（这次加了 `export_skip`、`pro_click`）。网址带 `?notrack` 时不发统计，自己在线上测试时用。
  - 付费意向：结果区最下面一行“Not built yet. Which would you pay for?”（批量、选输出坐标系），超过 150 MB 时多一行“Would you pay to convert larger files?”。点击只记匿名次数（`pro_click`），不收集邮箱，不跳转。隐私页已写明。功能都没做，文案必须一直写明“还没做”。
  - 页脚 Fazier 徽章由 build.mjs 的 `FAZIER_BADGE` 控制，目前关闭；重新打开时要把隐私页那句“徽章图片从 fazier.com 加载”加回去。
  - 没做的：标题缩短、各页“drop … below”改“above”（正文在上传框下面，说法不对）都属于改已收录的文案，按冻结期留到 2027-01-09 之后；输出坐标系、邮箱收集框、收费页等 Jiayi 决定。
- [x] 2026-12-12 交接核对：全部 smoke 测试和 check-lpk-example 通过；真实 Chromium 核对了引擎预加载、页面任意处拖放、超限投票按钮、表存 CSV 说明、单图层失败红字。修：`.footer-links` 允许换行（印尼语页 320px 宽时溢出 17px）。没核对：拖 .gdb 文件夹、真实 MPK/MPKX、Firefox/Safari/真手机。
- [ ] 2026-12-13 导出后“留邮箱”框（分支 feat-email-capture，开关默认关）：开关是 `scripts/build.mjs` 里的 `EMAIL_CAPTURE = false`，改成 `true` 再构建就上线（测试时也可以用环境变量 `EMAIL_CAPTURE=1`）。关着时构建出来的网站和没有这个功能时一字不差（已用 diff 对比 mvp-v0.1 的 dist）。打开后：`src/email-capture.js` 被贴进 app.js（导出成功后在“Convert & download”下面显示一行：说明 + 邮箱框 + Notify me + Privacy 链接 + ×），`src/email-capture.css` 加到 styles.css，隐私页加 “Email (optional)” 一节（id=email，文字在 build.mjs 的 `EMAIL_PRIVACY`）。只收邮箱；提交成功或点 × 后记在 localStorage（`gu_email_capture`），这个浏览器不再出现；`?notrack` 时照常显示但不发送。服务器端 `functions/api/subscribe.js`：用和 e.js 同一个 D1（`DB`），第一次用时自动建表 `subscribers`（email、site、page、lang、created 日期），同一邮箱只存一次；只接受来自 geounpack.com 页面的请求，有隐藏的防机器人字段；新订阅另记一条匿名统计 `subscribe_ok`（只有页面和语言）。邮箱不写日志、不回显。注意：functions/ 不受开关控制，合并到 mvp-v0.1 后接口就在线上（没有表单时没人会用）。测试：`NODE_PATH=$(npm root -g) node scripts/smoke-email.cjs`（自己构建开/关两次，拦截 /api/subscribe，不联网）和 `node scripts/test-subscribe.mjs`（假数据库测接口）。查邮箱：D1 控制台 `SELECT * FROM subscribers`。
- [x] 2026-12-13 晚：留邮箱框上线（Jiayi 要求提前上）。合并 feat-email-capture，`EMAIL_CAPTURE = true`；框内文字改为“Get an email when…”；环境变量 EMAIL_CAPTURE=0 可强制关闭（smoke-email 的“关闭”一半用它）。隐私页和更新记录的 updated 改为 12-13，更新记录加 13 December 一条（留邮箱框、GeoJSON 直接打开）。D1 表 subscribers 在第一次提交时自动建；看邮箱：D1 控制台 `SELECT * FROM subscribers`；退订手动删行。全部测试 failures: 0。
- [x] 2026-12-24 线图层的长度和海拔摘要（Jiayi 同意；只改 `src/app.js`，属于打开文件后才出现的界面，冻结期可做）：预览线图层（GPX 轨迹/路线、KML 路径、shapefile 线等）后，状态行下面多一行 `#line-stats`：“Length: 2.95 km (1.83 mi).”；有海拔（GPX 的 <ele>，即 Z 坐标）时再加 “Elevation: 30 m to 210 m · Total climb: 110 m · Total descent: 0 m”。长度按球面大圆距离逐段相加（分段之间的空隙不算）；爬升/下降忽略 3 m 以下的起伏，和多数 GPS 应用一样；坐标不像经纬度（没有坐标系、投影坐标）时不显示。只按预览的前 2,000 个要素算，超过时注明。打开 GPX 时先预览 tracks（没有就 routes），摘要一打开就出现。印尼语页有翻译，数字用印尼格式。测试：smoke-kml-shp 加了两项（hike.gpx 661 m、30–210 m、爬升 110 m；roads_shp.zip 2.95 km），全部测试和 45 页溢出检查都过。为解冻后的法语/德语“打开 GPX 文件”页做准备（TODO 12-23 线索一）。
- [x] 2026-12-21 统计接口过滤爬虫（Jiayi 同意；只改 `functions/api/e.js`）：12-19 上线后发现“direct”里混了爬虫——12-19 几乎每个工具页各 1 次 direct，正好在请求收录之后，像 Googlebot 渲染页面。现在按 User-Agent 判断（Googlebot、Bingbot、Search Console 实时测试、HeadlessChrome、Ahrefs/Semrush 等，以及没有 User-Agent 的请求）：爬虫的 `view` 记成 detail = `bot`（仍能看出 Google 来抓了几次），爬虫的其他事件（open_ok 等）不记。User-Agent 只用来判断，不存。新测试 `node scripts/test-e.mjs`（假数据库，必须 failures: 0）。注意：12-19～12-21 的 view 里 direct 偏高，含爬虫，看来源分布从 12-22 起算。
- [x] 2026-12-19 访客来源统计（Jiayi 同意；后台改动，不动工具页文字）：`src/app.js` 每次打开工具页发一条 `view`，detail = `utm:<名字>` / 来源网站域名（只取域名，不带完整网址）/ `internal` / `direct`；`functions/api/e.js` 的 geounpack 事件表加了 `view`。about、privacy 等说明页不加载 app.js，所以不计。`?notrack=1` 不计。隐私页加了一句说明，updated 改 12-19。新测试 `node scripts/smoke-view.cjs`（必须 failures: 0）。线上已验证能写进 D1；12-19 有两行自测（detail 为 `utm:selftest`、`utm:selftest2`，各 1 次），统计时忽略。查法：`SELECT detail, SUM(n) FROM counts WHERE site='geounpack.com' AND event='view' AND day>='2026-12-19' GROUP BY detail`。
- [x] 2026-12-18 四周复盘（TODO 第 2、9 项）：线上不改。6 个 noindex 页继续不放（上一批 10 页有 8 页“已发现-尚未编入索引”）。B 组 4 页的新标题/描述和 4 个超长标题的缩短合成分支 `titles-2027-01`（只改 pages.json 的 title/description），1-09 解冻后记基线再合并；之后 2 周不改别的文案。
- [x] 2026-12-16 印尼语真人母语校对（Jiayi 找人改的 Claude Doc，回传 txt）落实：① 现在上线：工具界面 12 句（完成提示、两条缺 .prj 提示的 WGS84→WGS 84、缺 .dbf 提示、XLSX 的 WKT 说明、找不到经纬度列、文件夹读不了、付费投票的问题/选项/感谢语、留邮箱框说明和发送失败提示），改在 `src/app.js` 的 ID_TEXT/ID_WORDS 和 `src/email-capture.js`；3 个未收录页（kml-ke-kmz、kml-ke-excel、excel-ke-kml）的正文 12 处，updated 改 12-16。② 冻结期内不动：已收录的 4 页（/id/、kmz-ke-shp、shp-ke-kml、shp-polygon-oss）共 35 处修改放在分支 `id-proofread-2026-12`，1-09 解冻后合并并把这 4 页 updated 改成合并当天。同日 Jiayi 要求把“找不到经纬度列”报错里的别名（lon/lat、lng、x/y、bujur/lintang）加回括号里。测试 smoke-id / smoke-email / smoke-tables / smoke-kml-shp（参数 `dist samples/kmlshp samples/_out`）和 45 页窄屏溢出检查都通过。
- [x] 2026-12-26 纯事实更正（冻结期内经 Jiayi 批准的例外）：11 页正文/FAQ 里 7 处不准确的说法和 6 处 “about 2,000” 改正，出处见 TODO 当日记录；只改 `src/pages.json`，标题、H1、描述、第一段未动。构建 45 页，smoke-id / view / tables / email / browser、test-e 均 failures: 0。
- [x] 2026-12-27 CDN：Cloudflare 压缩规则让 `cdn.geounpack.com/*.data` 走 zstd（之前 11.6 MB 不压缩，现在传输约 1.9 MB）；引擎首次下载约 20.5 MB → 约 10.8 MB。升级 GDAL 版本时照常上传三个文件即可，规则按后缀匹配。核对方法：浏览器同源 fetch 看 content-encoding 和 transferSize。
- [x] 2026-12-27 用户来信（12-26，一个市政府的 .lpkx，提示 “null function”）查出并修复 4 个引擎问题，全部只改 `src/worker.js` 和提示文字，页面没动：
  1. **洞被填实（影响最大，上线以来一直有）**：导出参数里的 `OGR_ORGANIZE_POLYGONS=SKIP` 会把每个洞变成实心多边形，所有从 .gdb / 包里来的面图层、所有格式都受影响。已去掉；实测速度没差别。
  2. 带高程（Z）的弧线导出 GeoJSON / KML 时图形是空的，GDAL 只写日志不报错。现在由 errorHandler 计数，发现后用 `-dim XY -nlt CONVERT_TO_LINEAR` 重做该图层，并提示用户。
  3. 数据库带很多属性字典（domain）时 `ogrinfo -json` 崩溃。改为 `layerReport()`：崩溃时用 `getInfo` + 每层导出 1 个要素的 FlatGeobuf 副本拼出图层清单。具体是哪种 domain 触发没有查明。
  4. 两个字段别名相同时 GeoPackage 写入失败，改为失败后用 `-sql SELECT *` 重试。
  另：打开下一个文件时删掉上一个文件在引擎内存里的副本。
  验证：用户文件 8 个图层 × 7 种格式，要素数、空图形数和原始数据一致；SHP / GPKG / GeoJSON / KML / KMZ 的面积和长度误差小于万分之一（对照桌面版 GDAL 3.12 直接读取）。用户文件不进仓库。回归测试：`node scripts/make-holes-sample.mjs samples/holes` 生成自造样例，`node scripts/smoke-holes.cjs dist samples/holes_gdb.zip`；第 3、4 点没有可再分发的样例，自动测试没覆盖。
- [x] 2026-12-27 批量转换（Jiayi 12-27 同意做；页面 HTML 没动，只有选了多个文件之后的界面）：一次选多个文件、或拖进一个文件夹，列出清单，选格式，一键转成一个 .zip。
  - 逻辑在 `src/app.js` 的 `batchItems / showBatch / runBatch`：逐个打开、转换、写进 zip（`fflate.Zip` 流式写，只有压缩后的结果留在内存）。同名的 .shp/.shx/.dbf/.prj 算一个文件；全是 shapefile 零件时仍走原来的单文件界面。
  - 命名：一个文件一个图层 → 用原文件名；SHP 或多图层 → 放进同名文件夹。单个文件上限 150 MB，一批合计 300 MB（`maxBatchMB`；280 MB KML 在云端 Chromium 实测 46 秒、没有内存问题，低配电脑没测）。
  - 坏文件不影响其他文件，清单里写原因；“Stop and keep what is done” 可中途停止并下载已完成的。
  - 之前一次选多个 KML 会报 “No .shp file was selected”（D1 里的 no_vector:shpset 就是这种），现在不会了。
  - 统计：`open_ok batch:<类型>:<数量段>`、`export_ok batch:<格式>:<数量段>[:partial]`、`open_fail batch:<原因>:<扩展名>`、`too_big:batch:…`。一批只记一次，不再是一个文件一次。
  - “你愿意为哪个付费”那行去掉了批量，只留坐标系；邮箱框和隐私页去掉“批量转换上线时通知”（12-27 查过没有人留过邮箱，不用通知谁）。
  - 印尼语文案是 Claude 写的，**待母语校对**（和 id-proofread-2026-12 一起给）。
  - 测试：`node scripts/smoke-batch.cjs dist samples`。
