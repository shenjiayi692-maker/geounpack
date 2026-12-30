# GeoUnpack 待办清单

> 提新页面或改动建议之前，先看 [UNRELEASED.md](UNRELEASED.md)：已做好没上线的、以后再定的、评估过不做的、刚上线的。

这是 geounpack 唯一的待修、待办清单。任何会话开工前先读这里；做完一项，就把状态和日期写回来。
策略、扫词规则和候选词不放在这里，放在 Jiayi 的《新词工具站执行手册》（Claude 文档）里。

每条写清楚：问题、证据、状态、下一步、日期。完成的项移到“最近完成”，只保留最近一个月的。

## 待办

> **2026-12-30 复盘清单（掉流量排查 + 外链）在文末**，Jiayi 当晚全部同意。

定时提醒（都发回 GeoUnpack 对话）：周检已在 12-01 提前做，下次 12-9（PR + D1，之后每周二续）、12-6 图书馆跟进草稿、12-19 4 周标题对比。

### 1. /mpk-viewer/ 导出和预览失败
- 证据：D1 统计，2026-11-23 当天 export_fail（other）35 次、preview_fail（other）4 次，同一天打开 .mpk 13 次。
- 状态：11-23 已加容错和细分统计（a775048），一个图层失败不再中断整个导出。用 8 个真实样本测试，没能复现问题。
- 11-27 查 D1（11-22 到 11-26）：11-23 之后 /mpk-viewer/ 和 /mpk-to-shapefile/ 再没有任何记录（没人再打开 .mpk），所以还没有分类后的失败数据，无从修。11-23 的 35 次失败集中在同一天、13 次打开，很可能是同一个人反复重试。
- 同期其他打开失败（少量，供参考）：首页 too_big（超过 150 MB）3 次；/lpk-viewer/ 50–150 MB 的 .lpk 里没有矢量图层 2 次；gdb、kmz、空 zip 解包失败各 1 次。too_big 从 11-27 起按 `too_big:扩展名:超出分段` 记录（见下方最近完成）。
- 12-01 查 D1（11-26 到 11-30）：全站没有任何 export_fail / preview_fail。.mpk 打开成功 3 次（/mpk-viewer/ 2 次、首页 1 次，都是 10–50 MB）；新分段的 too_big 只有 1 次：/mpk-viewer/ 上一个超过 1 GB 的 .zip。新加的 KML/GPX/CSV/Excel 页面还没有失败记录。
- 下一步：不变，继续等 .mpk 的分类失败记录；有用户发来的文件就先用它复现。下次查 D1 时顺便看这一项。
- 日期：2026-12-01 更新

### 2. 有展示、点击很少的页面：12-19 前后做 4 周对比

> **1-09 复查入口（2026-12-27 加，Jiayi 已定：全部等 1 月 9 日，不提前上线）**：等合并的分支共 5 个，不只 12-18 那批。除了本项和第 8 项，还要读文末“GEO 自查”和“UI / 架构对标”两节。
>
> | 分支 | 内容 | 12-27 试合并到 mvp-v0.1 |
> |---|---|---|
> | `titles-2027-01` | 8 页标题/描述 | **有冲突**（`src/pages.json`，因为 12-26 事实更正改过同样的页），合并前手工解决，线上的更正句子要保留 |
> | `ui-2027-01` | 首页分类卡片、面包屑、相关链接两方向、导航、页脚分类行、两条事实 | 无冲突 |
> | `geo-2027-01` | 第一句、出处链接、对比页改写、below→above | 无冲突；和 titles 分支互相冲突，后合的那个要再解决一次 |
> | `id-proofread-2026-12` | 印尼语 4 页 35 处 | 无冲突 |
> | `copy-unify-esri-sample` | 文案统一 | **有冲突**（`src/pages.json`、`docs/DEV_NOTES.zh.md`） |
>
> **12-30 Jiayi 已同意的两条**：① 1-09 先看 Google Search Status Dashboard，1 月核心更新正在滚动就全部推迟，等它结束满一周；没开始就照常合第一批。② `/open-lpk-in-qgis/` 的改动从 titles 和 geo 两个分支里拿出来，放最后单独一批（谷歌 AI 功能的展示几乎全靠这一页）。
>
> 规则：不同一天上，每批之间隔约 2 周，先记基线再合并，合并前重跑全部测试。先后顺序那天看 GSC 数据后由 Jiayi 定。要问 Jiayi：页脚用 7 个分类链接（草稿现状）还是全站链接。

- 证据：Search Console 3 个月数据（截至 11-21）：mpkx 有 25 次展示、0 次点击；gdb to kml 约 5 次、gdb to csv 2 次、gdb to shp 2 次展示，都没有点击。
- 状态：这些词都已经有对应页面（mpkx-viewer、gdb-to-kml、gdb-to-csv、gdb-to-shapefile）。mpkx-viewer 是 11-21 才建的，大部分展示发生在建页之前，现在下结论太早。
- 下一步：12-19 前后按 DEV_NOTES 11-21 那条做 4 周对比，展示多、点击少的页面再改标题和描述。
- **12-18 四周复盘结论（GSC，数据到 12-16）**：全站 11-25 以后没有回升——11-16～24 每天 37–123 次展示、排名 6–10；12-09～15 每天 0–7 次，查询词排名都掉到 50～79（lpk file 50、lpkx file 54、mpkx file type 57）。这是全站被压，不是某几页点击率低。B 组在 11-26～12-16 的数据：open-lpk-in-qgis 20 展示 1 点击（5%）、首页 28 展示 4 点击（14%）、gdb-to-kml 0、mpkx-viewer 1、open-lpk-without-arcgis 1——“展示多、点击少”的前提已经不存在，现在改标题测不出效果，还会和冻结期冲突。
- 处理：**现在不改线上**。按 11-16～25 高峰期的查询词把 B 组标题和描述改好，和交接第 7 件的 4 个标题缩短合成同一批，放在分支 `titles-2027-01`（已推送、未合并）：mpkx-viewer（对准查询 mpkx / mpkx file type）、lpkx-viewer（lpkx file，52 展示 1 点击）、gdb-to-kml（gdb to kml converter，并把 120 字的描述补到 166 字）、open-lpk-in-qgis（对准 how to open lpk file，90 展示 2 点击）。首页（点击率 10.8%）和 open-lpk-without-arcgis（排第 10，点击率低属正常）不改。构建、smoke-id、smoke-tables、溢出检查都过，所有页标题 ≤60 字符。1-09 解冻时先记 8 页基线，再一次合并上线（方案见 docs/drafts/titles-2027-01.md）。
- 日期：2026-11-24 记录；2026-12-18 复盘

### 4. 大学图书馆外联：12-6 跟进
- 状态：11-22 已给 GWU、UNT、Manitoba、UBC、McMaster 发出 5 封（`docs/promotion/geounpack/libguides-outreach.md` 第 1–5 行，表格已记日期）。
- 下一步：12-6 查 Gmail，只给没回复的几家用文件里的跟进模板在原线程起草回复，**不发送**，交 Jiayi 检查；每家只跟进这一次。回复“no thanks”的不再联系。之后把结果（已收录 / 拒绝 / 无回复）写回表格。
- 注意：12-6 有一个提醒会发到原来那个混合对话（现在是 OpenOlder 对话）里，以这里的记录为准。GeoUnpack 对话另有 12-6 11:00 的提醒，会先查草稿箱避免重复起草。
- 12-06 定时任务执行：Chrome 插件没连上（Chrome 关着或电脑休眠），网页抓取的批准也没人回应，所以 Gmail 和 QGIS Canada 帖子都没查成，也没起草跟进。已把 5 封跟进的英文文字发给 Jiayi，请她在 Gmail 里先看哪家回过信，没回的在原线程回复。等她告诉结果再记进表格。
- 12-06 18:10 补做（在 OpenOlder 对话里，Chrome 已连上）：
  - GWU、Manitoba、UBC、McMaster 都没回复，已在各自原线程里建好跟进草稿。
  - UNT 11-23 回复了，说已把邮件转给 Deborah Caldwell（抄送了她），之后再无下文；已用“回复全部”给 Deborah 建了一封跟进草稿。
  - 5 封都没发，等 Jiayi 检查后自己发。11:00 那次已发给她的英文文字不用再用，以草稿箱为准。
- 日期：2026-12-06 更新

### 5. Awesome 列表 PR 和其他外链
- 12-10 补做周检（Chrome 恢复后）：
  - awesome-gis #333：仍开着，0 评论、无审核，挂了两周 → **记“不再追”，这个周检不再续定**。（新开的 CLI PR #375 是另一条，照常等。）
  - D1 12-01～12-10：open_ok 42 次（KML 20、zip 6、lpk 4、mpk 3、GPX 2、示例 2、shp/shp 组 2…），export_ok 31 次（SHP 12、GPKG 9、KML/KMZ/Excel 各 3、CSV 1）。**.mpk 有打开记录**（mpk 3 次 open_ok）。
  - 失败按类别：最多的 shp_parts（4）和 lpkx 的 no_vector（4）**全部发生在 12-02～03**，是 12-05 修复（6197b8b：单个 .shp 自动补 .shx/.dbf、包里没有矢量时说明原因）之前；修复后没再出现，lpkx 的失败已能分类成 raster（1）、ref_only（1）。12-05 以后零星失败：memory 2、unpack（10–50 MB zip）2、no_vector 的 csv 2 / gpx 1 / dbf 1、crash 2（12-06），没有哪一类≥3 → **本周不改代码**。
  - too_big 分段：12-01 以来 0 次。
  - KML/GPX/CSV/Excel 页：KML 打开 20 次、失败 0；GPX 打开 2、失败 1（no_vector）；CSV 失败 2（找不到经纬度列）；Excel 导出 3 次。下次看 CSV 失败是否继续，≥3 次再查列名识别。
- 状态：11-25 Jiayi 已提交两个 PR：sacridini/Awesome-Geospatial（Tools 节）和 sshuair/awesome-gis（SaaS 节），分支都是她 fork 里的 `add-geounpack`。
- 12-01 查：**Awesome-Geospatial**：11-13 的旧 PR #364 其实在 11-18 被合并了，但维护者同一天做了一次清理（提交 7e2fa77），把“新域名、没有社区、自己提交的 SaaS”全部删掉，GeoUnpack 也被删了，现在列表里没有。11-25 的 #390 还开着、没评论，内容和被删的那条一样，大概率会以同样理由被拒。**awesome-gis**：#333（11-13）和 #348（11-25）都开着、没评论，是重复的两个 PR；这个仓库 7-21 以后就没合并过任何东西，维护者不活跃。
- 建议（等 Jiayi 决定）：关掉重复的 awesome-gis #348，只留 #333；Awesome-Geospatial #390 可以关掉（维护者已明确不收这类），不再重提。等站有了 GitHub 开源仓库或社区反馈后再考虑。
- 12-01 Jiayi 同意后已关掉 awesome-gis #348 和 Awesome-Geospatial #390（没留评论），只剩 awesome-gis #333 开着。
- 下一步：12-9 再看一次 #333；没动静就不再追。Awesome-Geospatial 不再提交。
- 日期：2026-12-01 更新

### 6. 外链渠道（每周做一项，PLAYBOOK 6.2）
- **1-18 那周**：用 `docs/promotion/geounpack/outreach-ready-2027-01-18.md` 里剩下的 1 条（Mergin Maps issue），提交前给 Jiayi 看。Prolegal 那封 **12-30 23:32 已发**（Jiayi 说可以发；网页版 Gmail，直链已核对），只发这一次，不跟进，每次例行看有没有回信。TerraLab 已答应加链接，每次例行顺便看 https://terra-lab.ai/blog/arcgis-to-qgis 上线没有。
- **12-28 《九个站还能做的外链》GeoUnpack 一节**（明细：`docs/promotion/geounpack/backlinks-doc-2026-12-28.md`）：
  - 已发：TerraLab 表单、QGIS in Mineral Exploration 手册 issue #28（都是 Jiayi 12-28 自己点的）。
  - 12-28 Claude 用网页版 Gmail 发出两封（Jiayi 同意）：Geography Realm 14:58、Datawrapper 15:01（曼谷时间），直链，“已发送”里已核对。各只发一次。
  - QGIS 插件 LPK/MPK Loader 0.1.0：Windows、Linux、macOS 上用 6 个真实 Esri 包测过，全部通过，已去掉“实验版”。12-28 16:17（曼谷时间）已上传（https://plugins.qgis.org/plugins/lpk_mpk_loader/ ，编号 7684），自动安全扫描和 Qt6 检查都通过。Jiayi 12-28 说已点邮箱确认链接，现在等人工审核。
  - 1-08（已设提醒）：发 GIS SE #198474（稿子已写好：`gis-se-198474-ready.md`）；看 FileInfo 收没收 SKP Older，收了就交 .lpk/.mpk/.mpkx；看插件审核和四处回信。
  - 12-28 筛查转来的两条（Garmin .gdb → GPX、GPX → Garmin 路线）：都评估为**不做**，没动代码，依据在 tool-launchpad `ideas/CANDIDATES.md` 12-28 两行。
  - 不做：路透社指南（只面向自家员工）、Flourish（没入口）、EcoRestore（没联系方式）。
  - 1-09 解冻后：考虑在 /open-lpk-in-qgis/ 加一句 QGIS 插件（插件过审以后）。
- **12-28 外链周（定时）**：
  - 回信：近 8 天外联对象 0 封回信、0 封退信。hello@ 收到 1 位真实用户反馈（jfinork，12-26，.lpk 在 /open-lpk-in-qgis/ 报 “null function”），Jiayi 12-27 已回复说文件能打开；退订请求 0；其余是 SellWithBoost、BacklinkLog（$20/年）、Jay AI Automation（付费视频）等推销，不理。
  - 本周新外联只有 1 封：**Clackamas County**（/shapefile-to-kml/，草稿，12-28 用 Chrome 核实页面原话和邮箱都在）。`outreach-batch-2026-12-22.md` 剩下的第 7 CSU、9 Oregon、10 Case Western 是大学，按 12-27 的建议等开学（1-12 那周之后）再发；而且这次云端网页抓取没获批、Chrome 对这几个域名没有读取权限，**没能复核页面，所以没建草稿**。下次运行先复核再起草。
  - 跟进 3 封（草稿，同一邮件串，每家只这一次）：12-16 的 UT Austin、UTK、GISGeography。正文里顺带给了一次直链。12-21 那批 5 封（MBMG、UCI、UW、MIT、Duke）才 7 天、又赶上假期，1-04 满 14 天再跟。Georgia DNR 不再跟。
  - 直链：4 封草稿都已在网页版 Gmail 用键盘改回 https://geounpack.com/…，连接器读回确认新写的正文里没有 google.com/url。3 封跟进下面自动引用的 12-16 原信里仍是旧的跳转网址（那是已发出的原文），不影响新链接。
  - 论坛/清单本周 2 项写在 `docs/promotion/geounpack/weekly-2026-12-28.md`：B1 GDAL 官网 “Software using GDAL” PR、B3 awesome-no-login-web-apps PR（都已用 Chrome 看过文件，都没有 GeoUnpack）。
  - GIS SE：501823 仍 −1、无评论；502868 −1。不删链接。
  - 来源（D1 view，12-22～12-28，去掉自测）：爬虫 bot 23；真人约 36 次：direct 17、**chatgpt.com 7**、google.com 2、Bing（cn.bing.com）1、gemini 1、DuckDuckGo/Brave/Ecosia/百度各 1、internal 2、scriblihelp.com 1、kittylaunch.org 1；外联邮件对象的域名 0。同期 open_ok 78、export_ok 71。
  - **12-28 Jiayi 让 Claude 代发**：4 封（Clackamas、UT Austin、UTK、GISGeography 跟进）已在网页版 Gmail 逐封看过直链后点发送（12:28–12:29 北京时间），连接器在“已发送”里确认 4 封都在。两个 PR 也已代提（Jiayi 同意，用她的 GitHub 账号 fork 后提交，都只加 1 行、可自动合并）：**GDAL #15819**（https://github.com/OSGeo/gdal/pull/15819 ，加在 Proprietary license / Other 一节 GeoFusion 后；按 GDAL 的 PR 模板写明了 AI 协助）、**awesome-no-login-web-apps #1587**（https://github.com/aviaryan/awesome-no-login-web-apps/pull/1587 ，File Converters 末尾；模板三个勾已勾）。都不用催，下次外链周看一眼有没有合并或评论。
  - 累计（含 12-28 这 4 封）：发出外联邮件 35 封（20 家，含 15 封跟进/回复），真人回复 2 家，外联确认上线的外链域名 0 个（列表外链 1 个：Awesome-WebAssembly）。
- **12-27（A 线转来的外链清单）**：
  - 清单核对：QGIS Canada 自我介绍（11-29）和演示帖（12-08）都已发过，仓库为准。演示帖 12-10 有人回复（david_legris 感兴趣），一直没回；下次会议 2027-01-21 美东 13:00，议程页还空着。Jiayi 12-27 同意讲 5 分钟演示，回帖已发出（第 3 楼）。下一步：看 jmckenna 怎么回；1-21 之前准备演示提纲。
  - 大学指南：**Jiayi 12-27 已同意这 5 封**，1-12 由 GeoUnpack 对话用网页版 Gmail 发（已设提醒）。核实并写好 5 封（Western、Trent、Penn State、Rutgers、Ottawa），在 `docs/promotion/geounpack/libguides-batch-2027-01.md`。**1-11 那周发**（Jiayi：开学后再发）。每周例行任务请把这 5 封当作 1-11 那周的 5 封，不要另找新的，也不要重复起草。
  - 12-28 那周：`outreach-batch-2026-12-22.md` 剩下的第 7、9、10（科罗拉多州立、俄勒冈、凯斯西储）也是大学，建议同样等开学再发；第 8（Clackamas 县政府）不受影响。
  - **第一个确认上线的列表外链**：Awesome-WebAssembly-Applications PR #173 已于 12-22 合并。
- **12-21 外链周（定时）**：
  - 回信：近 8 天没有外联对象回信（只有 SellWithBoost、DodoLaunch、PeerPush、BacklinkLog 等推销付费收录的冷邮件，不理）。退订请求 0。
  - 本周 5 封新外联（12-21 已发；**5 封的链接都已在网页版 Gmail 改回直链，连接器读回确认没有 google.com/url**）：Montana MBMG（/mpk-viewer/）、UC Irvine（/gdb-to-shapefile/）、UW 图书馆（首页）、MIT（首页）、Duke（/gdb-to-shapefile/，顶替 Corvallis——Corvallis 页面已跳转到 ArcGIS Hub 门户，Arc Explorer 那句没了，按预备文件不发）。
  - 跟进 5 封（12-21 已发，同一邮件串，不带新链接，每家只这一次）：12-07 的 Yale、Waterloo、Dartmouth、KU、UChicago（14 天无回信）。12-16 的 UT Austin、UTK、GISGeography 才 5 天，下周（12-28）再跟。Georgia DNR 不再跟。
  - 论坛/清单本周 2 项写在 `docs/promotion/geounpack/weekly-2026-12-21.md`：B2 Awesome-WebAssembly PR、A2 Global Mapper 回答（无链接）。两项 12-21 续都已用 Chrome 核实：Awesome-WebAssembly 里还没有 GeoUnpack，条目已按最新写法改；Global Mapper 帖只有 2 条回复、没人提 7-Zip。GIS SE 打不开，N3/N4 不排；501823 分数没查成。
  - 来源（D1 view，12-19 上线后 3 天，去掉自测）：direct 54、bing.com 2、Google 0、外链域名 0。
  - 12-21 Jiayi 让 Claude 代做：Awesome-WebAssembly PR 已开（#173，她的账号 fork 后提交）；Global Mapper 论坛她没账号，Jiayi 决定跳过（不再排）。
  - **12-21 Jiayi 说“都发”**：10 封（5 新 + 5 跟进）已在网页版 Gmail 逐封打开、确认无 google.com/url 后点发送，读回已发邮件确认链接是直链。下次（12-28）看回信，并给 12-16 的 UT Austin、UTK、GISGeography 跟进。
  - 累计（含 12-21 这 10 封）：发出外联邮件 31 封（19 家，含 12 封跟进/回复），收到真人回复 2 家（UNT 转交、Manitoba 说期末忙），外联确认上线的外链域名 0 个。
- 12-15 外链周（定时）：上周 5 封（Yale、Waterloo、Dartmouth、KU、UChicago）都没有回信、没有退信（Gmail 里的两封退信是 CadHop 的）。Chrome 连不上，改用 Gmail 直接存草稿：UT Austin、UTK（只提 layer package）、GISGeography 3 封新外联 + Georgia DNR 跟进（同一邮件串，只跟这一次），都在草稿箱等 Jiayi 发。GIS SE #28939（无链接）回答整理在 docs/promotion/geounpack/gis-se-28939-ready.md，Jiayi 自己粘贴发；501823 的分数这次没法查（浏览器不在线），下次补看。
- 12-19 已上线访客来源统计（view 事件，见 DEV_NOTES 12-19）。下周一外链周和 1-09 复查时看 D1 里 view 的来源分布：哪些外链真带来了人、Google/Bing/直接访问各占多少。
- 12-24 核对：GIS SE 的 N3（#210972，答案 502867，0 分）和 N4（#32082，答案 502868，带 /kmz-to-shapefile/，−1 分，无评论）都已在 12-22 前后发出，两条是同一天发的（原计划隔两天）。下次外链周看分数：N4 或 501823 跌到 −3、或有人评论说推广，就删链接那段。接下来两周不再发带链接的 GIS SE 回答。
- **12-23 第七、八轮筛查的三条线索（核对 + 评估，全部排到 1-09 解冻以后）**：
  1. 法语/德语“打开 GPX 文件”页（ouvrir fichier gpx / gpx datei öffnen，Ahrefs 各 1,000+/月、Easy）：站上**没有**任何 GPX 查看页（只有 /gpx-to-kml/、/kml-to-gpx/），也没有法语、德语栏目（只有 /id/）。工具现在打开 GPX 只显示地图和属性，**不算里程和海拔**——线索里“打开就看到路线、里程和海拔”要先补这个功能（打开文件后才出现的界面，冻结期可以先做）。**12-24 已补上**（见 DEV_NOTES 12-24）：打开 GPX 直接显示轨迹长度、海拔范围、累计爬升和下降。顺序：先补里程/海拔 → 解冻后排在 3 个暂缓页、标题批次之后 → 先上法语页（Jiayi 校对），德语页找到母语校对再上；上线前先看谷歌法国/德国的真实首页和搜索意图（电脑上看 vs 导进手机手表）。
  2. EUDR 地块文件检查（KML/SHP/GPX/CSV → GeoJSON + 逐项检查）：站上能把这些格式转成 GeoJSON，但**没有任何检查**。已核实：大中型企业 12-30 起适用、小微 2027-06-30（欧盟 2026-05 简化方案确认不再推迟）；六位小数、WGS84 出自法规和欧盟说明；官方 TRACES 的 GeoJSON 说明页 2026-08-17 更新过，做之前逐条对照；25 MB 是整份尽调声明的上限，不只是文件。竞品：付费合规平台（如 TraceX 的“13 项 GeoJSON 检查”）+ 一个只收 GeoJSON 的免费编辑器。做法：解冻后一页，放在现有 GeoJSON 导出之后加检查清单，先看有没有人用。
  3. 鱼探仪航点/声呐记录：**不做**。GDAL 读不了 Lowrance .sl2/.sl3 声呐记录，也读不了 Garmin/Humminbird/Lowrance 的航点格式（要另接 GPSBabel 之类），不是“顺手就能支持”。
  记进 tool-launchpad 的 ideas/CANDIDATES.md。1-09 复查时按“上一批收录过半再放下一批、每周最多 1 页”排队。
- 12-21 访客来源统计加了爬虫过滤（见 DEV_NOTES 12-21）。12-19～21 记到 59 次 view：direct 57、bing.com 2、Google 0，但 12-19 那批 direct 多半是 Googlebot 渲染，不能当真人；看来源从 12-22 起算，爬虫单独记为 detail=bot。
- 12-21 GIS SE 补查：501823 仍是 −1、没有评论，不删链接；N3 #210972（不带链接）和 N4 #32082（带 /kmz-to-shapefile/）都还开着、合适，可直接粘贴的文字在 `docs/promotion/geounpack/weekly-2026-12-21.md` 第 3、4 项，建议 Jiayi 12-23 发 N3、12-25 发 N4。
- **12-19 补查结果**：① 请求编入索引三页都已提交（/id/shp-polygon-oss/ 12-18；/kmz-to-kml/、/shapefile-viewer/ 12-19）。三页此前 Google 都没抓取过；站点地图正常（39 页，Google 12-14 读过）。② Ahrefs：DR 仍是 0；它显示 404 条外链、368 个来源网站，但抽看前 20 条，除 GIS SE 一条外全是垃圾外链站（一串数字的 .xyz/.shop 域名，页面是卖外链服务的广告，自动把各种域名写进去）——不是我们做的，新域名常见。Google 这边：Search Console“链接”报告只认 6 条外链、2 个来源（saashub.com 4、stackexchange.com 2）；“人工处置措施”和“安全问题”都是“未发现问题”。结论：不用处理、不做 disavow（Google 对这类链接通常直接忽略；只有收到人工处置才需要），1-09 和 2-13 复查时再看一眼人工处置页。DR=0 所以 Fazier 徽章继续不放。③ D1 每周打开/导出（open_ok/export_ok）：11-21 周 35/38，11-28 周 18/17，12-05 周 36/36，12-12 周 40/33（其中示例 5 次；以 mpk 为主 19 次，zip 5，kml 3）。**Google 展示掉到个位数，但工具使用量没掉**，说明使用者主要不是从 Google 来的（GeoUnpack 没记来源，无法确认是 Bing、GIS SE 回答还是直接访问）。pro_click 12-12 起：crs 1、batch 1；export_skip 2（gpx 遇到面）；留邮箱 0 人（subscribers 表还没建，说明没人提交过）。crs 只有 1 次点击，交接第 4 件（输出坐标系）先不做。④ YouTube：英文 KML→SHP 23 次观看，印尼语 14 次。
- **12-18 方针（Jiayi 同意，按哥飞手册第 0、6.2、7、9 节）**：① 1-09 前页面不改不加、不谈收费，只做外链；② 外链由新建的定时任务“GeoUnpack 每周外链例行”（每周一 9:21 北京时间）准备，Jiayi 每周最多花半小时点发送；预备对象和草稿在 `docs/promotion/geounpack/outreach-batch-2026-12-22.md`、`forum-and-listings-2026-12-22.md`（12-18 由并行 agent 找，用前要逐条复核）；③ 止损线：定时任务“上线三个月复盘”（2027-02-13）——展示仍没回升就归为“低成本维护”，停投入、站保留；④ Jiayi 自己的时间转去筛下一个词（在筛词对话做，不在本对话）；⑤ Search Console 请求编入索引：/id/shp-polygon-oss/ 12-18 已请求（之前从未被抓取过）；/kmz-to-kml/、/shapefile-viewer/ 因 Chrome 断线没做，放进 12-19 的补查任务。
- 12-17 Reddit 跟进（定时提醒）：Jiayi 查过 12-03 回的几个 Reddit 帖子，没有人回复或追问，不用再跟。帖子链接没记录。
- 12-16 已完成：4 封邮件已从 Gmail 发出（UT Austin、UTK、GISGeography 新外联 + Georgia DNR 跟进，同一邮件串）。（更正 12-20：当时以为用连接器的 send_message 重发就能保留干净链接，其实连接器同样会把链接改成 google.com/url?q=… 跳转网址，这 4 封发出去的链接都是跳转网址，旧草稿已删。以后发信一律在网页版 Gmail 里点，见每周外链例行的【改回直链】。）GIS SE #28939 回答 Jiayi 已发（无链接，正常显示）。501823 仍是 −1，按原规则先不动。新竞品：12-09 有人在 #12974 下贴了 Swage（tryswage.com，需上传文件，支持 lpk/lpkx/mpk/mpkx 转 shp），已记入 competitors.md。下一步：12-22 外链周看这 4 封有没有回信；Georgia DNR 不再跟进。
- 背景：`docs/promotion/geounpack/other-channels.md`（11-21 核实）准备好了文案：① QGIS Canada 用户组自我介绍（1A）→ 1–2 周后问能否做 5 分钟演示（1B）；② Mapstodon 注册、养一周再发工具介绍；③ Show HN（只发一次，要有 1–2 小时守着回复）；④ HANDOFF B4 的 AlternativeTo 收录。Geography Realm、Geoawesome 可选。
- 状态（11-28 核查）：④ AlternativeTo 已提交（11-13 注册，11-15 进普通审核队列，11-22 最后一封提醒：队列几千个、可能很久不审，可付一次性费用插队，1–2 个工作日审，审前可全额退款）。① QGIS Canada、② Mapstodon、③ Show HN 都没找到记录（OSGeo Discourse、Mapstodon、HN 搜不到 geounpack，Gmail 里也没有这几个网站的注册邮件），按没做处理。
- 11-28 Jiayi 决定：AlternativeTo 不付费插队，留在普通队列。其余按 ①→③ 每周一项，Claude 每次先核实文案和规则还适用，发帖由 Jiayi 点发送。
- 11-29：Jiayi 已在 QGIS Canada 介绍帖发了自我介绍。下一步：12-6 前后看有没有人回应，1–2 周后决定是否发 1B（月度会议 5 分钟演示）。
- 11-28：① 的文案 1A 已复核（帖子开放、规则没变），城市已填，另加了法语版，在 other-channels.md。等 Jiayi 用自己的 OSGeo 账号发；发了告诉 Claude，1–2 周后再看要不要发 1B。
- 12-05 外链现状和计划（按 PLAYBOOK 6.2 + 哥飞“新站也要做外链、做有用的免费小工具吸引真实外链”）：现在真正算数的引荐域名只有 QGIS Canada 论坛帖 1 个左右；Awesome-Geospatial 被删的理由是“新域名、没有社区、没有开源仓库”。建议顺序（每周 1～2 项，等 Jiayi 确认）：
  ① 开源一个小仓库（例如把“不用 ArcGIS 解开 .lpk/.mpk 并转 Shapefile”的 7-Zip + ogr2ogr 脚本做成 `esri-package-unpack`，MIT），README 和仓库 Website 链回 geounpack.com（LESSONS 51 的建仓步骤）；有了它再回 awesome-gis/Awesome-Geospatial 提交，正好回应被删的理由。
  ② GIS Stack Exchange：gis-se-and-forums.md 里 8 条草稿，每周最多 2 条，先发不带链接的（需 Jiayi 确认之前发过几条）。
  ③ 目录：Product Hunt（哥飞推荐，一次性外链 + 会被很多导航站转录，周末发）；SaaSHub、Uneed、Fazier 提交前先看是否还有免费 dofollow（LESSONS：清单常过时，DevHunt 不做）。AlternativeTo 继续排队。
  ④ 内容型外链：YouTube 两条视频（描述里的链接要先做频道验证才可点击）；QGIS Canada 1B 演示；图书馆指南页（第 4 项）。
  ⑤ 不做：PBN、买链接、几个站互相加链。爬虫和垃圾外链不用管（哥飞：谷歌早把它们打入冷宫）。
- 12-06 执行（Jiayi 要求全部做，并行 agent + Chrome）：
  ① 开源仓库 `esri-package-unpack`（MIT，26 个测试通过，真实 7-Zip + GDAL 跑通）已在云端工作区准备好；GitHub 新建仓库页已在 Chrome 预填，等 Jiayi 点 Create，之后 Claude 推代码、填 Website 和 Topics。仓库公开后再考虑重新提交 awesome 列表。
  ② GIS SE：查 API 发现 Jiayi 11-22 已回答 #29501、#64309；本周两条已在 Chrome 填好待发：#470066（无链接，0 个回答，先发）、#12974（带链接，隔天发）。最近 60 天没有新的 lpk/mpk 问题。清单见 `docs/promotion/geounpack/gis-se-2026-12-06.md`。
  ③ 目录（核实结果和英文文案见 `docs/promotion/geounpack/directories-2026-12.md`）：SaaSHub（已登录，提交框已填网址）、Launching Next（整张表已填好，只差“2+3”人机校验和提交）、Tiny Startups（第 1 步已填网址，后面要注册登录）。Fazier 免费版要在网站页脚放徽章（要改代码，等 Jiayi 决定）；Uneed 免费队列 2027-01-01 才恢复；Product Hunt 链接是 nofollow，低优先，周末发，需要 3–5 张截图；Peerlist、DevHunt、MicroLaunch 跳过。
  ④ 跟进邮件：5 家图书馆的跟进草稿已在 Gmail 草稿箱（12-06 上午 OpenOlder 对话那边起草）；UNT 11-23 回信转给了 Deborah Caldwell，草稿写给她。Georgia DNR 未回（12-15 再跟进）。QGIS Canada 帖子 12-02 Camilo 回复“very useful”，回帖草稿已写，等 Jiayi 登录 OSGeo 后填入。
- 12-06 晚：已完成——GitHub 仓库 https://github.com/shenjiayi692-maker/esri-package-unpack 已公开（代码已推，Website=geounpack.com，12 个 Topics）；GIS SE #470066、#12974 已发（答案 501822、501823）；Launching Next 已提交（编号 194905，等审核邮件）；SaaSHub 已免费提交（下一步在其管理页做域名验证）；Tiny Startups 填完 5 步后发现上架要付 £69（没有免费选项，资料只是“已保存”），按不付费原则放弃；QGIS Canada 给 Camilo 的回复已填好，等 Jiayi 点发送。
- 12-06 晚续：Fazier 徽章已上线（页脚，宽 120px，隐私页已说明）；Fazier 免费上架还需 Jiayi 先在 Fazier 上给别人的产品写 3 条有用的评论，并且要求网站 DR>0（新站可能还是 0，到时再看），之后在 fazier.com/launch 点 Verify Badge。Product Hunt 草稿已建，12-06 Jiayi 已填完 Logo 和排期（名称、标语、描述、Free、标签 Maps/Productivity/Data Visualization、3 张截图、YouTube 视频、作者首评、“I made this”），只差 Logo（用 https://geounpack.com/logo-512.png，12-06 新加）和排期：选一个周六或周日 00:01 PT 发布。
- 12-07 核查：① 5 家图书馆跟进邮件 Jiayi 已于 12-06 全部发出（UNT 那封发给 Deborah），截至 12-07 都没回复；每家只跟进这一次，不再写。② Fazier：3 条评论已完成（3/3），徽章已上线，但 Ahrefs 查 geounpack.com 的 DR 还是 0（显示 348 个引荐域名，多是垃圾站，不算数），不满足“DR>0”条件，所以先不勾“符合条件”、不点 Verify Badge；等 DR>0 再提交（12-19 复盘时顺便查 DR）。③ Daniel Launches 这类“放徽章换收录”的小目录不做：外链价值低，页脚也不再加更多徽章。
- 12-07 晚外链第二轮（4 个并行 agent，材料都在 docs/promotion/geounpack/）：
  ① 资源页外联 `resource-outreach-2026-12.md`：11 个目标。12-07 已发 Yale、Waterloo、Dartmouth、KU 4 封，UChicago 已在 Chrome 打开待发。下周（12-14 前后）发 #8 UT Austin、#9 UTK、#10 GISGeography；#5 TerraLab（联系表单）、#6 采矿 QGIS 手册（GitHub issue）、#11 Sedgwick（先核实 ArcGIS Explorer 已停用）再往后。每家只跟进一次。
  ② GIS SE `gis-se-2026-12-07.md`：旧回答都没有评论；501823 得 −1，先不动，跌到 −3 或被说推广就删掉链接段；501822 建议加一段“这个 USGS 文件 GDAL 打不开”的说明（草稿已写）。新排期：12-08 周 N1 #30783 + #28939（都不带链接），之后每周 2 条，见文件里的表。
  ③ awesome 列表 `awesome-prs-2026-12.md`：awesome-gis 和 Awesome-Geospatial 的分支已推到 Jiayi 的 fork；awesome-open-geoscience 要她先 fork。都等 PyPI 发布后再开 PR；Awesome-Geospatial 建议等仓库有星标/用户再提。
  ④ PyPI `pypi-steps.md`：esri-package-unpack 已能打包（60cab9f），等 Jiayi 注册 PyPI、加 trusted publisher、在 GitHub 发 v0.1.0 release。
  ⑤ V2EX / Show HN 文案 `posts-v2ex-showhn.md`：两个平台都禁止 AI 写的帖子，文案只当事实清单，Jiayi 自己改写措辞后再发；Show HN 选周二到周四北京时间 21:00–22:30 发，守到 1 点左右。
- 原待定：Fazier（要加页脚徽章）、Product Hunt（要截图，周末发）、Uneed（2027-01-01 后）、QGIS Canada 回复 Camilo（等登录 OSGeo）。2 周后（12-20 前后）看 GIS SE 两条有没有追问、Launching Next/SaaSHub/Tiny Startups 是否上线。
- 日期：2026-12-06 更新

### 7. 相邻格式页面：下一批（等这 10 页收录、有点击后再做）
- 12-11 Jiayi 提出的候选词（评估记录在 tool-launchpad ideas/CANDIDATES.md）：
  - kml/kmz viewer：美国各 >100，KD Easy/Medium。**不新建页**，12-19 看 /open-kml-file/ 查询后改成“KML & KMZ Viewer”。
  - gpx viewer：>100 但 KD Hard，对手 gpx.studio/GPXSee，我们没有轨迹功能 → 等证据。
  - kml ↔ dxf：美国各 <100，KD Easy；GDAL wasm 已确认有 DXF 读写。要做出增量需加“选坐标系”（DXF 没有坐标系，KML→DXF 要投影到 UTM）。排为解冻后第一批新功能页。
  - geojson ↔ shapefile：美国各 <100，KD Easy；只差支持单独打开 .geojson/.json。竞品 mapshaper、wavespeed.ai（也是本地处理）。排在 DXF 之后。
  - 12-11 已做：工具能直接打开 .geojson / .json（不新增页面），以后做 geojson↔shapefile 页可直接用。
  - 顺序（都等解冻：主词排名恢复 + 先放出 3 个暂缓页）：① 改 /open-kml-file/ 标题 → ② 放出 kml-to-kmz/kml-to-excel/excel-to-kml → ③ kml↔dxf → ④ geojson↔shapefile → gpx viewer 观望。
- 背景：按选词线《页面路线图-geounpack-2026-11-28》，11-28/11-29 上线了 10 页，正好是 PLAYBOOK 第 5 节“新站先放 10 页”的一批：kml-to-shapefile、kmz-to-shapefile、kmz-to-kml、shapefile-to-kml、shapefile-to-kmz、kml-to-gpx、gpx-to-kml、kml-to-csv、open-kml-file、shapefile-viewer。这些词 CPC 多为 0，价值在于把站做成 GIS 文件一站式入口、带动已有页面。
- 下一批候选：csv-to-shapefile（170/10，需要读带坐标列的 CSV）、geojson 相关互转、gpx-to-shapefile 等（到时再按 Search Console 出词和选词线数据定）。“mpg to kml”是行车记录仪轨迹，不做。
- 12-02 注意：12-01 又加了 3 个英文页和 7 个印尼语页，超出了这一批 10 页，见第 9 项。
- 12-05 新候选（选词线）：kml viewer，Ahrefs KD 10，第一名 kmzview.com 约 600 流量/月，第二名约 140，优先级低于格式互转页。注意站里已有 /open-kml-file/（"How to Open a KML File: View KML Online…"，11-28 上线），意图很接近：12-19 先看 /open-kml-file/ 拿到的查询，如果多是 “kml viewer / view kml online” 类，就改它的标题和 H1 去接这个词（不新建页，避免两页抢同一个词）；如果它只拿到 “how to open kml” 类，再在下一批里新建 /kml-viewer/（KML/KMZ 查看器，重点在地图 + 属性表，和 open-kml-file 的“怎么打开”区分开）。
- 下一步：12-19 对比时看这 10 页的收录、展示、点击（Search Console 网页表 + site:geounpack.com）。按手册：10 页都收录且有点击再放 20 页；收录差就停下来查。
- 日期：2026-11-29 更新

### 8. 印尼语版 /id/：校对和观察
- 背景：12-01 上线 /id/、/id/kmz-ke-shp/、/id/shp-ke-kml/（见 DEV_NOTES 12-01）。印尼是 GeoUnpack 最大的潜在市场（kml to shp 词组 49,100/月，大多用英文搜；印尼语 kml ke shp 词组 3,570）。印尼广告单价低于美国。
- 待办：① 校对：12-01 用 GPT 校对了一遍（Claude 写提示词，列出全部 123 条印尼语文字），GPT 提出 59 处修改，已全部采纳上线（只把第 91 条“mesin konversi 已缓存”那句改得更顺），标题和 meta 描述 GPT 建议不动。真人母语者校对以后看数据再决定；② Google 请求编入索引：12-01 已在 Search Console 对 /id/、/id/kmz-ke-shp/、/id/shp-ke-kml/ 各请求一次，三页都显示“Indexing requested（已加入优先抓取队列）”。③ 12-19 对比时在 Search Console 按国家筛“印度尼西亚”，看 /id/ 和 /kml-to-shapefile/ 的展示、排名；④ 收录正常、有展示后，再考虑印尼语第二批（kmz ke kml、gpx 等）。
- 12-01 推广材料：`docs/promotion/geounpack/indonesia.md`（OSS/KKPR 的 SHP 多边形需求、两家印尼语教程作者的外联邮件、Facebook 群组回答模板）；YouTube 视频 4（KML to SHP，英文 + 印尼语版）在 `youtube-scripts.md`。OSS/KKPR 印尼语页面 Jiayi 决定先做，12-01 已上线 /id/shp-polygon-oss/。
- 12-01 外联：印尼两家博客复核后不值得联系（见 indonesia.md）；改给 Georgia DNR 环境审查（Nongame.Review@dnr.ga.gov）发邮件，建议在其 shapefile 制作说明里加 GeoUnpack，Jiayi 12-01 已发送，等回复。Facebook：12-01 Jiayi 已在内置浏览器登录；但 Facebook 被列为高风险网站，Claude 每读一次页面都要她点一次批准，而且页面文字被打乱，效率很低。只找到 1 个候选：群组“Grup Belajar Arcgis”里有人问 KML 转 SHP（发帖日期看不到，可能是旧帖）。改为 Jiayi 自己加入 2–3 个印尼 GIS 群、在群内搜 “kml ke shp”“shp oss”，用 indonesia.md 第 3 节的模板回答。Mapstodon：Jiayi 12-01 已注册，12-02 仍没收到确认邮件（注册页显示邮箱正确、已重发）；不是关键渠道，收不到就先放着。12-02 决定：Facebook 群回帖降为可选——Jiayi 也没找到那条帖子，印尼流量主要靠 Google 搜索页面，不再专门花时间找帖子。
- 注意：印尼用户多数直接用英文词搜（kml to shp），英文页 /kml-to-shapefile/ 也在竞争这些词；标题里已有“KML to SHP”。
- 12-16 真人母语校对已回：界面文字和 3 个未收录页已改好上线；已收录 4 页的 35 处修改（含标题以外的描述、副标题、正文、问答；OSS 页按真实表单改用 Tipe Gambar Peta / Point / Polygon / SHP Complete，删掉了“25 MB”的说法）在分支 `id-proofread-2026-12`，**1-09 解冻复盘时合并**（同时把这 4 页 updated 改成合并当天）。
- 日期：2026-12-01 记录

### 9. 批量上页面风险自评（12-02，只评估，改动等 Jiayi 确认）
- 依据：哥飞“新站批量上页面必死”+ 2026-03 核心更新（只换关键词的模板页被当成规模化内容滥用）；每批最多 10 页，见收录和点击再上下一批。
- 是不是新站：是。仓库 11-03 建，Search Console 数据从 11-11 开始（上线不到 1 个月）；域名 2026-11-13 在 Cloudflare 注册（到期 2027-11-13，12-05 在 Cloudflare 后台确认）；引荐域名和 DR 未知（没查 Ahrefs），已知外链只有 QGIS Canada 论坛帖，Awesome-Geospatial 已被删、AlternativeTo 还在排队，几乎可以肯定远少于 100、DR 远低于 40。
- 收录（GSC 页面报告，数据截至 11-27）：已编入索引 24；未编入 4，全部是“Page with redirect”（跳转网址，正常）；“已抓取-尚未编入索引”0；“已发现-尚未编入索引”没有出现。当时上线的约 25 页基本全部收录。
- 效果（GSC 按网页，11-11 到 11-29；站不满 28 天，所以 28 天 = 3 个月）：27 次点击、606 次展示、平均排名 8.5。11-21 前上线的 21 个工具页**每一页都有展示**，13 页有点击。11-28 以后上线的 20 页还没有数据。
- 页面分组（41 个工具页 + about/licenses/privacy/changelog 4 个说明页，共 45 个可收录网址）：
  - ① Esri 包（首页、lpk/lpkx/mpk/mpkx 各页、open-lpk-*）15 页，11-03～11-21：功能相同，差别是输入格式和默认输出；正文约 700 词，两页之间重复约 3～4 成（主要是公共的格式表）。
  - ② GDB → 各格式 5 页，11-03～11-21：同一功能只换输出格式，是全站最像模板的一组（重复约 4 成）。
  - ③ 报错信息页 3 页 + mygeodata 对比页 1 页：内容各不相同（重复约 2.5 成）。
  - ④ KML/KMZ/SHP/GPX/Excel 互转 13 页：11-28/29 的 10 页是计划中的一批；12-01 又加了 kml-to-kmz、kml-to-excel、excel-to-kml 3 页，**超出了“每批 10 页、见数据再上”的规则**。有真实新功能（新读了 KML/GPX/Excel），但页面形式就是“格式 A to 格式 B”。
  - ⑤ 印尼语 7 页，12-01：/id/、kmz-ke-shp、shp-ke-kml、kml-ke-kmz、kml-ke-excel、excel-ke-kml 是英文页的翻译（hreflang 对应）；shp-polygon-oss 是独立需求、没有英文版。
- 多语言：kml ke shp 一组印尼语搜索约 3,570/月（选词线），OSS/KKPR 要 SHP 多边形是真实的本地需求；kmz ke shp、shp ke kml 量未知；kml ke kmz / kml ke excel / excel ke kml 印尼语量未知、很可能很小。文字是 Claude 写、GPT 校对，没有母语者看过，属于翻译版而不是独立内容。
- 分类：
  - A 保留：①②③全部 21 页（都有展示）；/id/、/id/shp-polygon-oss/。
  - B 改进（不删）：展示多、0 点击的 open-lpk-in-qgis（116 展示 1 点击）、open-lpk-without-arcgis（50/0）、gdb-to-kml（42/0）、mpkx-viewer（33/0）、首页（21/0）→ 12-19 按第 2 项改标题和描述；② GDB 组如果以后要加内容，优先给每页补该格式独有的问题（如 KML 的样式、CSV 的坐标列），不再加同类页。
  - 待定（还不到 4 周，不能判 C）：④ 11-28/29 的 10 页、/id/kmz-ke-shp/、/id/shp-ke-kml/，12-19 看收录和展示，01-09 前后（上线 6 周）仍 0 展示的再判 C。
  - C 候选（建议现在就 noindex，等 Jiayi 确认）：12-01 超批次加的 kml-to-kmz、kml-to-excel、excel-to-kml，以及 /id/kml-ke-kmz/、/id/kml-ke-excel/、/id/excel-ke-kml/ 共 6 页。理由：超出本批 10 页、需求小或未知、最像只换关键词的模板页。做法是加 noindex 并移出 sitemap，页面和功能保留、站内链接不动，随时可以改回。
- 结论：风险等级**中**。老页面（11-21 前）基本没风险：收录完整、页页有展示；风险来自 11-28 到 12-01 四天里一口气加的 20 页。
- 建议顺序（都等 Jiayi 确认）：① 现在对上面 6 个 C 候选页加 noindex、移出 sitemap；② 12-19 前不再加任何新页面；③ 12-19 看 11-28/29 那 10 页和 /id/ 页的收录与展示，同时按第 2 项改 B 组标题；④ 以后每批最多 10 页，上一批大部分收录且有展示才上下一批，优先做有独特功能或独特需求的页（像 shp-polygon-oss），不做只换格式名的页。
- 12-02 Jiayi 同意，已做第①步：6 个 C 候选页在 pages.json 加了 `noindex` 字段，构建时输出 `noindex, follow`、移出 sitemap 和 llms.txt、去掉 hreflang 对应；页面照常在线，站内链接不动。放开方法：删掉该页的 `noindex` 字段再构建。②③④按上面的时间做。
- 暂缓的页面（这 6 页和以后的新页）等上一批有收录和展示后再一批一批放开，每批最多 10 页。
- 12-18 Jiayi：“都按你的建议来”。12-19 复盘按数据决定这 6 个 noindex 页要不要放开（每批最多 10 页，上一批大部分收录且有展示才放）；复盘可以直接按这条执行并在本项记录结果，不用再等她确认。12-19 前不加新页面。
- **12-18 复盘结果：6 个 noindex 页继续不放。** 依据（GSC 页面报告）：已收录 30、未收录 13（4 个跳转属正常，9 个“已发现-尚未编入索引”）。这 9 个里有上一批 11-28/29 的 8 页（gpx-to-kml、kml-to-csv、kml-to-gpx、kmz-to-kml、open-kml-file、shapefile-to-kmz、shapefile-viewer 等）和 /id/shp-polygon-oss/、changelog；上一批 10 页里只有 kml-to-shapefile 有 2 次展示。按规则“上一批大部分收录且有展示才放下一批”，条件不满足。另外全站从 11-25 起展示掉到每天个位数，这时再加页风险更大。下次看：1-09 复查（上一批收录过半、开始有展示再放，第一批放 kml-to-kmz/kml-to-excel/excel-to-kml 三个英文页）。
- 日期：2026-12-02 更新

### 10. 打开失败的新分类：看 12-05 修复后的效果
- **12-27 用户来信报错：已修好并上线**。查出 4 个引擎问题，最重的是多边形的洞从上线以来一直被填实（细节见 DEV_NOTES 12-27）。更新日志已写明并请 12-27 以前转过面图层的人重转。12-27 已给来信人回信（网页版 Gmail 发出）。待办：1-09 复查时留意 open_fail 里 other / bad_data 有没有下降。
- **12-27 批量转换：已上线，免费**（Jiayi 同意）。原因：`/kml-to-shapefile/` 当天 1 次访问（chatgpt.com）却有 66 次打开、62 次导出，同一天还有 2 次“一次选多个 KML 被误报成缺 .shp”，很可能是同一个人被迫一个个转。之前不做是因为 12-12 起把它当付费功能测意愿，到 12-19 只有 1 次点击。1-09 和 2-13 看 `batch:` 的次数再定要不要对大批量收费。看趋势时 12-27 单独标出；上线后一批只记一次导出，和以前的次数不能直接比。
  - 页面文字还没提批量（冻结）：解冻后在工具页、FAQ 和对比页写上；`geo-2027-01` 对比页里的“One file at a time”已改掉。

- 背景：12-02 /lpk-to-shapefile/ 有 4 次小于 1 MB 的 .lpkx 报“没找到矢量数据”，当时的统计看不出包里有什么。12-05 起这类失败会记成 `ref_only`（只有图层样式、数据在别处）、`raster`、`tiles`，或仍是 `no_vector`（真的不认识的结构）。
- 下一步：12-19 复盘时看分类。如果 `no_vector` 仍有 .lpkx，说明有我们不认识的 ArcGIS Pro 打包结构，需要找样本；如果多是 `ref_only`，考虑在 lpk/lpkx 页面写一段“为什么包里没有数据、怎么让对方带数据打包”。
- 12-08 进展：12-07 /lpk-to-shapefile/ 出现 1 次 `raster:lpkx`，新分类已起作用（是栅格包，不是 bug）。12-07 /gdb-to-shapefile/ 有 2 次 `unpack:zip:zip:10-50mb`；旧统计把“zip 解不开”和“zip 里的 .gdb GDAL 读不了”都记成 unpack，12-08 起后者单独记 `gdb_unreadable`，再出现就能分清。
- 日期：2026-12-08 更新

### 11. 按哥飞《19 个 SEO 实战技巧》（2026-12-03）做的站内评估（12-06 评估；Jiayi 确认后 12-06 已全部改完上线，只改现有页面，没有新增）
- 数据：线上页面重新抓过（lpk-to-kml 642 词、gdb-to-kml 595 词，与外部体检 550–820 词一致），逐页统计见 `docs/seo-audit-2026-12-06.md`（本地构建与线上一致）。可收录 39 页，noindex 6 页。
- 重复文字来源（工具页的共用词占比 45–67%）：底部“Other converters”链接块占共用词 45%（每页约 45 个站内链接，其中 6 个指向 noindex 页、7 个是印尼语标签）；“Supported formats”格式表占 25%；工具界面（格式选择器 8 个长标签、拖放框、信任行）占 13%；页脚占 13%。正文只有约 100–240 词是本页独有的。
- 目标词：35 个工具页里有 24 页的目标词只出现在 title、H1 和链接块里，正文 0 次；只有 4 页的 H2 含目标词。/mygeodata-alternative/ 正文里一次都没出现 “MyGeodata”；首页 title 不含 H1 “Esri Package Converter”，首页平均排名 27。
- GSC（过去 28 天，到 12-04）：29 点击、626 展示、平均排名 8.9；收录 27 页（报告到 11-30），未收录 4 个都是跳转网址。11-28 以后上线的 KML 类页和 /id/ 页还没有展示。展示多、点击少：open-lpk-in-qgis 125/1、mpk-viewer 72/3、lpk-viewer 57/3、lpkx-viewer 51/1、open-lpk-without-arcgis 51/0、gdb-to-csv 41/1、mpkx-viewer 33/0、gdb-to-kml 42/0（查询 “gdb to kml” 8、“gdp to kml” 9、“gdb to kml converter” 3，排名约 8）。查询 “mpkx” 34 次展示 0 点击，“mpkx file type” 排名 57，“how to open mpk file” 排名 31。
- 改动清单（按优先级；都只改现有页面）：
  - P1 模板层，一次改动影响全站（哥飞第 10、11、12 条）：
    1. “Other converters”块只链同类页：Esri 包页只列 Esri 包 + 2–3 个 GDB 页；GDB 页只列 GDB 组；KML 组只列 KML 组；完整列表只留在首页。英文页去掉 7 个印尼语标签（顶栏已有 “ID” 链接）和指向 noindex 页的链接。预计每页少 25–35 个链接、约 120–150 个共用词。
    2. “Supported formats”表只在首页完整显示；其他页只保留本页输入/输出两行，或者把说明文字用 CSS content 输出（第 12 条）。“Vector layers and tables only…” 这类限制说明改写进各页自己的正文里。
    3. 格式选择器标签缩短为 “SHP”“GeoPackage”“GeoJSON”“KML”“KMZ”“CSV”“Excel”“GPX”，长说明移到 CSS content 或首页；拖放框里的扩展名列表、信任行用 CSS content。
    4. 页脚：Esri 无关联声明必须保留（CLAUDE.md 规则）；“Open and convert Esri, KML…”“Keep a copy…” 两句可移到 /about/ 或用 CSS content。
  - P2 有展示的页面先改（GSC 已有数据的）：
    5. gdb-to-kml：标题、开头说明和一个 H2 直接用 “GDB to KML”；补只属于这一对格式的坑：KML 一律 WGS84，州平面等投影会被重投影；字段变成 ExtendedData 文本；ArcGIS 符号不会带过去，Google Earth 里是默认图钉；大面层在 Google Earth 里很卡，建议 KMZ；属性域/子类型只存代码值。
    6. open-lpk-in-qgis、open-lpk-without-arcgis、lpk-viewer、lpkx-viewer、mpk-viewer、mpkx-viewer：开头一句直接回答“怎么打开”（QGIS 拖 .gdb、版本文件夹 v10x/p20/p30、.sdc 打不开、栅格不支持）；mpkx-viewer 加一个 H2 解释“What is an .mpkx file”（接 “mpkx”“mpkx file type” 查询）。
    7. gdb-to-csv：点图层是 X/Y 列，线和面只能是 WKT；Excel 打开 CSV 会吃掉编号前导零、UTF-8；时间字段格式。
    8. 首页：title 加入 “Esri Package Converter” 或把 H1 改成接近 title 的说法；/mygeodata-alternative/：正文和 H1 里写明 “MyGeodata alternative” 并做对比。
  - P3 其余格式组合页（每页补 1–2 段独有内容，目标词进开头和 1–2 个 H2）：
    9. gdb-to-shapefile / lpk-to-shapefile / lpkx-to-shapefile / mpk-to-shapefile：字段名 10 字符截断、文本 254 字符、2 GB 上限、日期丢时间、一个 shp 只能一种几何类型、.prj 坐标系。
    10. gdb-to-geojson / lpk-to-geojson：RFC 7946 规定 WGS84、经纬度顺序、坐标精度和文件大小、空几何表。
    11. lpk-to-kml、gdb-to-kmz：同第 5 条，并说明 KMZ 是压缩的 KML。
    12. KML 组（kml-to-shapefile、kmz-to-shapefile、kmz-to-kml、shapefile-to-kml/kmz、kml-to-gpx、gpx-to-kml、kml-to-csv、open-kml-file、shapefile-viewer）：点线面要分成几个 shp、KML 文件夹变图层、样式丢失、ExtendedData 字段；GPX 的航点/轨迹/航线区别、时间和高程；shapefile 缺 .shx/.dbf 的处理。这组还没展示，等 12-19 数据再动，优先级最低。
  - P4 印尼语页（第 16 条：按本地搜索词做，不只是翻译）：
    13. 现在 /id/、/id/kmz-ke-shp/、/id/shp-ke-kml/ 基本是英文页的翻译：正文里 “kml ke shp” 只在一个 H2 出现，另两页正文 0 次；常用词 “convert”“cara convert kml ke shp”“mengubah file KML ke SHP”“shp oss” 都没有；正文多用 “shapefile”，而印尼用户多写 “shp”。只有 /id/shp-polygon-oss/ 是按本地需求（OSS/KKPR）写的。
    14. 印尼语搜索结果前排是“cara mengubah file KML ke SHP”这类分步教程（QGIS 步骤 + 在线方法 + 常见问题，并提醒不要把敏感数据传到在线工具）。改法：/id/ 开头用 “Cara convert KML ke SHP” 讲清 2–3 步，H2 用 “Cara mengubah file KML ke SHP di QGIS” 和 “Tanpa upload: aman untuk data OSS/KKPR”，正文多用 “SHP”；模板 H2（Cara menggunakan GeoUnpack / Format yang didukung / Konverter lain）随 P1 一起精简。改完请母语者看一遍。
- 建议顺序：P1（模板，一次提交，跑全部测试）→ 12-19 看数据 → P2 → P3 按每次 3–5 页分批 → P4。一次只动一类，改完 2–4 周回 GSC 看展示、查询词和排名再继续（哥飞：改完回 GSC 观察，不把一次变化直接当原因）。
- 12-06 Jiayi 要求 P1–P4 一次做完（不按上面分批），已合并上线（mvp-v0.1 + main）：P1 模板（分支 seo-p1-template）、P2/P3 Esri+GDB 19 页（seo-content-esri）、P3 KML 组 10 页（seo-content-kml）、P4 印尼语 4 页（seo-id-local）。测试 smoke-kml-shp / smoke-id / smoke-tables / smoke-browser 全部 failures: 0；45 页在 360px 宽都没有横向滚动。重复文字占比（seo-audit 重跑）：Esri 包页 55% → 25%，GDB 页 61% → 19%，KML 组 55% → 20%，报错页 48% → 16%；每页站内链接约 45 → 11–19 个。顺带改正 3 处旧说法：KML→GPX 不保留高程、单个 .shp 能打开、KML→CSV 列顺序。细节见 DEV_NOTES 12-06。
- 注意：因为一次全改，12-19 的 4 周对比（第 2 项）里，标题/排名变化不能只归因到某一类改动；12-19 和 01-09 各看一次 GSC（展示、查询词、排名、收录），哪组掉了再回看那组的改动。
- 12-07 已完成：① Jiayi 请人校对的 10 句印尼语已按校对意见改上线（OSS 页小标题改为 “Kapan harus menggunakan titik atau poligon di OSS?”；正文统一用 menginstal/mengunggah，标题保留 upload/instal 等常用词）；② 印尼语页上“缺 .prj / 缺 .dbf / 重建 .shx”的提示已翻译。
- 待办：Esri 真实样本（ArcGIS Online 下载被代理拦）这次只用仓库里的 2 个样本测过，下次在能下载的环境补测。
- 日期：2026-12-06 记录

### 12. 按群友「不晚」《做老词，什么时候都不晚》（哥飞公众号 12-07）补的老词体检（12-08，只评估，改动等 Jiayi 确认；只改现有页面、不新增）
- 说明：这篇是群友个人经验，不是哥飞原话；和哥飞知识库冲突处以哥飞为准，下文用【冲突】标出。他不用 intitle/KGR 筛词，本站继续按哥飞的方法。
- **先说最要紧的发现（不在原清单里）：11-25 起曝光断崖。** GSC 按天：11-16～11-24 每天 37–123 次曝光（排名 6–10），11-25 降到 21，11-26 以后每天 1–9 次；对比 11-14～25 和 11-26～12-07，mpkx（34→0）、lpkx file（15→0）、gdb to kmz（13→0）、gdb to kml、how to open lpk file 等全部词一起消失。收录正常（Pages 报告 30 页已收录、4 个跳转），robots/sitemap 正常，11-24～26 没有相关代码改动。时间点紧跟 Google 11 月核心更新结束（11-10 开始、11-24 完成），也符合新域名（11-13 注册）上线头两周“试用排名”后回落的常见情况。12-06 的大改在掉之后，不是原因。
  - 建议：① 不为这次下跌再大改页面（哥飞：改完回 GSC 观察，不把一次变化直接当原因）；② 12-19 复盘时先看曲线有没有回升，再判断 12-06 改动的效果；③ 外链照常做（这是新站排名回不来的主要短板，DR 仍是 0）；④ 已预告 12 月还有一次核心更新，期间不动标题。
- **1. 竞品深拆（看站表，已做部分）**
  - MyGeodata Converter（mygeodata.cloud，2010 年起，自称每月 15 万次转换）：靠自然搜索 + 一格式对一页的内页矩阵（如 /converter/gdb-to-kmz）获客。Ahrefs：DR 63，约 1.4K 个引荐站、4.9K 外链、63% dofollow。外链几乎都是“自然提及”：GIS SE 回答、Lifewire 等科普文、西班牙地籍局文档、高校课程讲义（bookdown）、Flourish 帮助中心、骑行/户外站（下载 KML 转 GPX）。商业化：免费 3 次/月、5 MB/月、免登录；之后月付 $7 / $19（标“Best value”）/ $39，年付省 30%；另有按单次转换付费（上传后最后一步才报价）。文件上传到 AWS，31 天后删。
  - 我们比它多给的：文件不上传（敏感数据、单位电脑能用）、不限次数、直接打开 .lpk/.mpk 包（它要求传 GDB 文件）、每页讲清楚这个格式对的坑。可以做得更好的：它有坐标系选择（7,000+ CRS），我们只有固定输出；它有一次性付费入口。
  - AnyConv / Aspose / convert.guru / reaConverter：泛格式转换站，靠品牌和大站权重铺词，不是专门的 GIS 站，不照抄它们的外链。
  - Esri 包相关词（lpk to shapefile、mpkx file）的首页多是教程（winwaed 博客、Esri 支持文章、Geography Realm），不是工具 → 信息增量就是“教程 + 能直接用的工具”。
  - 没做成：Wayback 历史（工具里打不开 archive.org，需 Jiayi 手动看或下次换方法）；电脑/手机新用户走一遍（下次在内置浏览器做，截图记进看站表）；近 1 年新上线并排上来的竞品还没找到合适的（atlas.co/convert 出现在结果里，但页面打不开，待补）。
  - 待办：建 `docs/promotion/geounpack/competitors.md` 看站表（基本资料、获客、核心词和落地页、外链、体验、商业化、历史、下一步），每 1–2 个月回看一次 MyGeodata 的 sitemap 新增页面。
- **2. 外链：跳出 AI 圈子**（照 MyGeodata 的外链来源找同类渠道）
  - 值得做、同行少用的：① 发布 .gdb/.lpk 数据的政府/机构开放数据下载页（“下载后怎么打开”说明处）；② 数据可视化工具的帮助中心（Flourish、Datawrapper 一类讲 shapefile/KML 的文章）；③ 高校课程讲义和 GIS 课程网站（bookdown、GitHub Pages）；④ 户外/骑行/无人机社区（KML↔GPX）；⑤ 印尼 OSS/KKPR 教程站（印尼页）。
  - 内容资产：教程页（已有）、可再分发的示例文件（11-28 已加 survey 示例）、开源 CLI（已有）、对比表（mygeodata-alternative 页）。最值得被引用的是“示例文件 + 一步步打开教程”。
  - 待办：建外链资源库 `docs/promotion/geounpack/backlink-library.md`，列：来源网址、主题、能否提交、成本、有无真实访问、对应落地页、发布日期、是否收录；把已做的（图书馆、GIS SE、目录、awesome、开源仓库）先填进去，以后每条外链都记。真实访问看 Cloudflare Web Analytics 的引荐来源。
- **3. 找词：拆解法补候选（只列、不建页，冻结期遵守第 9 项）**
  - 动作：open / view / convert / extract / unpack；输入：lpk、lpkx、mpk、mpkx、gdb（zip）、kml、kmz、gpx、shp、xlsx；输出：shp、gpkg、geojson、kml、kmz、csv、xlsx、gpx；人群：GIS 学生、测绘/环评咨询、地质矿业、印尼 OSS 申请人；场景：Mac、Chromebook、单位电脑不能装软件、没有 ArcGIS 许可；约束：online、free、private/no upload、without arcgis、in browser。反向：shp to kml 已有；“gdb to lpk/打包”做不了，不列。
  - 初筛候选（都要在 Google 首页核对意图后再定）：gdb viewer online（只看不转，可能并入现有 lpk/mpk viewer 思路或首页）、geodatabase to excel（现有 gdb-to-csv 已能出 Excel，先并入该页标题/FAQ）、open gdb on mac（场景词，并入 open-lpk-without-arcgis 或 gdb 页 FAQ）、extract lpk / unzip mpk（换说法，并入现有页）、kml viewer（第 7 项已记，先看 /open-kml-file/ 的查询）。目前没有发现必须新建页的独立功能词。
  - 结构已是“首页主词 + 内页长尾”，内页和首页互链在 12-06 已做好。上新页节奏：首页主词收录、有排名、流量在涨才每周 1 个精品页——按现在的曲线，暂时不满足。
- **4. 冷启动：选 2 种**
  - ① 精准社媒（主）：人群和地方——GIS 专业学生和图书馆员（高校 LibGuides 外联在做）、GIS Stack Exchange（每周 2 条，排期见 gis-se-2026-12-07.md）、r/gis 和 r/QGIS（Reddit 账号已能发，遇到“打不开 .lpk/.gdb”的帖子才回，每天最多 1 条带链接）、印尼 OSS/KKPR 申请人（Facebook 群、Kaskus 的 OSS 讨论帖，用印尼页 /id/shp-polygon-oss/）。
  - ② 老站给新站导流 / 同人群小工具：CadHop（CAD/3D 文件转换）的用户（工程、测绘）和本站重叠，两站互放一个入口（页脚“同一开发者的其他工具”或相关格式页的一句话），About 页已有 Find Shutter Count 链接，可同样加 CadHop。【需 Jiayi 确认 CadHop 那边愿意放】
  - 不选：投广告（Google Ads 账号目前开不了）、付费导航站（已决定不付费）、免费额度（本站已经全免费）、分享送积分（没有账号体系）。
- **5. 商业化（还没收款）**
  - 生意账：会付钱的是收到 Esri 包、手上没有 ArcGIS 的咨询/工程/学术人员；用得少（一次任务一两次）；免费竞品：7-Zip + QGIS 能手动做，MyGeodata 免费 3 次/5 MB；剩下值钱的一步是“不装软件、不上传，一次把大文件里所有图层导出”；我们每次服务的边际成本几乎为 0（浏览器里算，GDAL 从 R2 下发，R2 出站免费）。
  - GSC 有明显“工作日高、周末低”：11-14（六）11、11-15（日）21、11-21（六）17、11-22（日）36 次曝光，同期工作日 37–123 次 → 低频工作任务。
  - 初步方案：免费 = 预览 + 小文件全部导出（维持现在的口碑和数据）；付费 = 单文件解锁（HANDOFF 原定 USD 7）或积分包（例如 10 个文件一包），面向大文件/多图层/批量。【冲突】「不晚」建议低频任务用一次性付费而不是订阅；哥飞（PLAYBOOK 第 8 节）主张“大胆上订阅、上年付”。按哥飞为准：两种都上——单次解锁 + 月付/年付，页面默认高亮年付；用数据看哪个卖得动。收款复用 homealoneai.app 已接好的 Creem。
  - 时机：PLAYBOOK“新站先换数据再换钱”——等曝光恢复、每天打开数稳定后再开付费，现在不开。
- **6. 埋点和 90 天节奏**
  - 现有事件（D1）：open_ok、open_fail、export_ok、export_fail、preview_fail、crash；页面浏览看 Cloudflare Web Analytics。12-06～07 每天 open_ok 6–17、export_ok 5–12。
  - 缺：landing_view（用 CF Web Analytics 代替，不另加）、sample_used（点示例文件）、下载结果单独计数（export_ok 已近似）、pricing_view / checkout_started / payment_succeeded（等接付费时一起加）。会话录屏：11-24 已决定不装 GA/Clarity（隐私承诺），维持；改用失败事件的分类找卡点。
  - 每周记录（周二周检时写进这里）：核心查询曝光/点击、真实访客（CF Web Analytics）、open_ok/export_ok、引荐来源、本周改了什么。
  - 改有排名的页面：今后一次只改一处（Title 或 H1），观察 1–2 周再改下一处。（12-06 那次是一次性大改，已发生，不再追加。）
  - 90 天节点：2027-02-12 前后（域名 11-13 注册）看 GSC 曲线，把本站归入“重点发展 / 低成本维护 / 停止投入”之一并写理由。
- 12-08 18:52 核实：PyPI 已发布 esri-package-unpack 0.1.0（GitHub Actions 自动发布成功）；GIS SE 新回答 501830（#30783，无链接）已发；501822 已编辑；QGIS Canada 新帖已发 https://discourse.osgeo.org/t/short-demo-idea-getting-data-out-of-esri-lpk-mpk-packages-into-qgis/158180 。下一步：awesome-gis PR（CLI，Python 区）待 Jiayi 点提交；awesome-open-geoscience 待 Jiayi 先 fork 再推分支；Awesome-Geospatial 继续等；GIS SE #28939 12-09 之后发。
- 12-08 晚已在 Chrome 填好、等 Jiayi 点：① PyPI pending publisher（点 Add）；② GitHub release v0.1.0（点 Publish release，触发自动发布到 PyPI）；③ GIS SE #30783 回答（N1，无链接；关系类那段已缩短、末行用不含 tested 的短版）；④ 501822 编辑（加该 USGS 文件的说明、改末行）；⑤ QGIS Canada 新帖“5 分钟演示”（文案 1B；Camilo 那条 12-06 已回）。#28939 隔一天再发。
- 12-08 Jiayi 确认：CadHop 互放入口先不做。已完成：看站表 `docs/promotion/geounpack/competitors.md`、外链资源库 `docs/promotion/geounpack/backlink-library.md`（已把做过的外链都填进去，以后每条都记）。sample_used 不用加：示例文件已在 open_ok/export_ok 里带 `sample` 标记。商业化等曝光恢复后再议。
- 建议顺序（都等 Jiayi 确认）：① 建看站表和外链资源库（文档，不改代码）；② 12-19 复盘先看 11-25 下跌有没有回升；③ 外链继续按第 6 项的周节奏；④ 加 sample_used 事件（小改代码）；⑤ CadHop 互放入口；⑥ 付费等曝光恢复后再议。

### 13. 2026-12-12 全面评审的落实（Jiayi 12-12：“能改的全部执行，不能做的列个 list”）
- 来源：Claude 文档《GeoUnpack 全面评审》。逐项结果和需要 Jiayi 做的事在 Claude 文档《GeoUnpack 评审落实结果》。
- 12-12 已改（代码在 mvp-v0.1，细节见 DEV_NOTES 2026-12-12 那条）：每页都有示例按钮（7 个示例文件）；打开文件后上传框收起并滚到结果区；表头全选；引擎提前加载；页面任何位置都能拖放文件，可直接拖 .gdb 文件夹；导出提示拆开（成功 / 跳过 / 失败）；换格式清掉旧提示；表存成 CSV 时说明；下拉框写“SHP (Shapefile)”；首页上传框列出全部格式；页脚 Fazier 徽章先关掉；付费意向点击统计；README 更新。
- Esri 示例文件已重做（12-12，Jiayi 同意安装 fiona）：survey.lpk 和 survey-gdb.zip 的两个站点和一条线换到纽约 Bryant Park，`scripts/make-lpk-example.py`、`scripts/check-lpk-example.py` 同步改了坐标。
- 12-12 线上核对（云端浏览器，网址带 `?notrack=1`，不计入统计）：首页、/gdb-to-kml/、/kml-to-gpx/、/lpk-to-shapefile/、/shapefile-to-kml/、/excel-to-kml/、/id/、/privacy/ 都是新版本。看到的结果：示例按钮能打开文件，地图落在 Bryant Park；上传框收起；全选可用；KML 转 GPX 三个图层时提示“Done: 2 of 3 layers converted”，另起一行说明跳过了面图层，没有邮件链接；换格式后旧提示清掉；印尼语页的新文字都是印尼语；付费意向按钮点击后显示感谢语；页脚没有 Fazier 徽章。
- 线上没法核对、只过了本地模拟测试的：把文件拖到上传框外面；直接拖 .gdb 文件夹；鼠标移到上传框时提前加载引擎；超过大小上限时的投票按钮。请在本机真实浏览器里各试一次。
- 没法在这边跑的：Playwright 冒烟测试（两个脚本已按新提示改好，没执行过）。请在本机跑一次 `node scripts/smoke-browser.cjs`、`node scripts/smoke-kml-shp.cjs` 和 `python3 scripts/check-lpk-example.py`。
- 还没做、等条件：
  - Fazier：徽章已关（build.mjs `FAZIER_BADGE = false`）。等 DR>0、要去点 Verify Badge 之前，先改回 true 并把隐私页那句加回去，上线后再点。
  - 2027-01-09 冻结期结束后：Esri 页标题缩到 60 字符内；约 28 个英文页的导语把“drop … below”改成与页面一致的说法；步骤里的格式名和下拉框统一。
  - 等 Jiayi 决定：导出后要不要放“留邮箱”的框（涉及收集个人信息和隐私页）；输出坐标系功能做不做（先看 `pro_click` 的 `crs` 次数）；关于页“based in Canada”要不要改。
  - （12-18 注：留邮箱框 12-13 晚已提前上线，见 DEV_NOTES 2026-12-13 晚；下面这条是上线前的记录。）
  - 2026-12-13 留邮箱框已在分支 feat-email-capture 做好，开关默认关，等 Jiayi 定上线时间（建议 1-09 解冻后）。Jiayi 已定：存在 Cloudflare D1、只收邮箱、隐私页写明只用于通知付费版或新功能、回复任意一封即退订。打开方法见 DEV_NOTES 2026-12-13。
- 12-12 下午（云端会话，按交接文档第 1–3 件）：
  - 自动化测试全部跑过：smoke-kml-shp（含 GeoJSON 3 例）failures: 0；smoke-browser（survey.lpk、survey-gdb.zip、curves_gdb.zip；ArcGIS Online 真实样本下载被网络拦住）failures: 0；smoke-id、smoke-tables failures: 0；check-lpk-example.py 通过（两层 Alpha/Beta/Connector，inspecti_1=demo）。两个按新提示改过的脚本断言都对。
  - 真实 Chromium 核对（脚本 /tmp/rc/check.cjs、fail.cjs，不在仓库）：① 鼠标移到上传框才开始下载引擎（之前 0 个请求，移上去后 gdal3.js/.data 开始下载）✅；② 把 .kml 拖到页面标题上照常列出 4 个图层、不离开页面 ✅；③ 158 MB 文件提示超限并显示“Yes, count my vote”按钮 ✅；④ 带独立表的 GDB 导出 Excel，提示末尾有 “Tables without geometry were saved as CSV.” ✅；⑤ 人为让一个图层转换出错：状态保持绿色“Done: 1 of 2”，另起一行红字说明失败图层并带 “Email us the file” 链接 ✅。
  - 没法在这边做：直接拖 .gdb 文件夹（程序模拟不了文件夹拖放，要 Jiayi 在电脑上拖一次）；真实 MPK/MPKX/大文件（arcgis.com 下载被拦）；Firefox、Safari（安装包下载被拦）、真手机。
  - 发现并修好：印尼语页在 320 像素宽的屏幕上页脚链接排不下，整页被撑宽 17 像素（7 个 /id/ 页）。`.footer-links` 加 `flex-wrap: wrap`，320 和 360 像素下 45 页都不再横向滚动。只改样式，不动文字。
- 下一步：12-19 周检时顺便看 D1 里 `open_ok=sample`、`export_skip`、`pro_click` 的次数。
- 12-12 晚 Jiayi：交接第 1–3 件已由她在电脑上测好（.gdb 文件夹拖放、真实文件、Safari/手机）。交接第 4–9 件按 PLAYBOOK（哥飞）的建议：
  - 第 4 件 输出坐标系：先看 12-19 起一周 `pro_click` 里 crs 的点击；有人点就做（属于界面，冻结期也能改）。就算点击少也建议在做 kml↔dxf 时一起做，因为 DXF 必须选坐标系，MyGeodata 也有这一项（看站表）。
  - 第 5 件 收费前准备：PLAYBOOK 第 8 节“新站先换数据再换钱”——现在每天只有几次打开、曝光还没恢复，先不收费。触发条件：曝光回升且每天打开数稳定在 20–30 次以上（以 1-09 复查为准）。到时按“大胆上付费、上订阅年付、支付模块复用”：直接复用 homealoneai 已接好的 Creem（Webhook + 服务器校验），条款和退款页起草后由 Jiayi 确认。
  - 第 6 件 Fazier 徽章：等 DR>0（12-19 复盘会查）。目录外链价值低，不为它提前放回徽章。
  - 第 7 件 Esri 标题 ≤60 字符：PLAYBOOK 第 5 节明确“标题 ≤ 60 字符”。1-09 后做，先记下这些页当时的 GSC 数据，所有 Esri 页一次改完（同一类改动），之后 2 周不动别的。
  - 第 8 件 文案统一（“drop … below”等）：和第 7 件隔开至少 2 周再改，避免两类改动混在一起看不出效果；印尼语页一起改。
  - 第 9 件 Esri 示例加面图层：和第 8 件同一批做（LPK 页“两层示例”那句话要一起改），优先级最低。
  - 顺序：12-19 看点击 → 决定第 4 件 → 1-09 解冻后：第 7 件 →（2 周后）第 8+9 件 → 第 5 件等流量条件 → 第 6 件等 DR。
- 12-13 交接（来自 OpenOlder 对话 12-12 晚）：
  - Jiayi 已定加“留邮箱框”：存 D1、只收邮箱、隐私页写明“只用来通知付费版或新功能上线，回信即可退订”。上线时间未定（建议 1-09 解冻后），12-13 起在分支 feat-email-capture 做，开关默认关。
  - 收费：还没到阶段；先看 12-19 起三个付费意向按钮的点击再定方式（偶发需求先测一次性/点数包，同时按 PLAYBOOK 第 8 节准备订阅/年付）。条款、退款页 12-13 起草稿（不上线），开始收费前 Jiayi 确认。
  - 品牌词：Google 搜 “GeoUnpack” 会被自动纠正成 “Genpact”；点“仍然搜索”后 geounpack.com 排第一。这是新品牌搜索量太小时的常见现象，品牌搜索和带 “GeoUnpack” 字样的外链多了会自己消失，不改名、不做专门处理；每月复查一次（加进 1-09 复查）。
  - Search Console（12-12 晚）：已收录 30 页，4 个“网页会自动重定向”都是网址变体，没有抓取或收录错误。
  - About 页 “based in Canada”：Jiayi 定保持不变。
- 12-13 已做好、未合并的两个分支（都已推送，全部测试 failures: 0）：
  - `feat-email-capture`：**12-13 晚已合并上线**（Jiayi 要求提前上，不等 1-09）。看邮箱：D1 控制台 `SELECT * FROM subscribers`；有人回信退订由 Claude 删掉那一行（Jiayi 12-13 定：退订都交给 Claude 处理；退订回信会到 hello@ 转发的 Gmail，周检时顺便看一眼）；以后用发信服务群发要先在隐私页写上服务商。
  - `copy-unify-esri-sample`（最后 0dffaf0）：交接第 8、9 件——33 页（英 28、印尼 5）“drop … below”改成与布局一致、步骤里的格式名统一成下拉框写法、LPK 页示例说明改成白话；Esri 示例加 Bryant Park 面图层（3 层）。计划在第 7 件标题改完 2 周后合并，合并时把这 33 页的 `updated` 改成当天，并在线上看一眼面图层和底图对不对齐。
  - 合并这两个分支时 docs/TODO.md、DEV_NOTES 可能有冲突，手动保留两边内容。
- 12-13 草稿（不上线）：`docs/drafts/titles-2027-01.md`（交接第 7 件：只有 4 页标题 >60 字符——mpk-to-shapefile 67、lpk-to-kml 64、lpk-to-shapefile 62、mygeodata-alternative 62，各给了新标题和备选；1-09 先记 GSC 基线再一次改完）；`docs/drafts/terms-draft.md`、`refund-draft.md`（开始收费前用，Jiayi 要定的点都标了【待确认】；Creem 要求：条款和隐私页、价格清楚、支持邮箱与后台一致、产品内可取消订阅、3 个工作日内回复）。注意 docs/HANDOFF.md 里收款还写着 Stripe，以 Creem 为准。
- 日期：2026-12-12 记录

### 14. Cloudflare 记录里的 404 小修：根目录加 favicon.ico（12-19 已上线）
- 问题：站点根目录没有 favicon.ico（页面只声明了 favicon.svg）。
- 证据：Cloudflare 的 AI Crawl Control，12-12 至 12-19：/favicon.ico 1 次 404。
- 状态：12-19 加了 `public/favicon.ico`（16、32、48 像素，由 favicon.svg 生成）。页面本身没有改。
- Jiayi 12-19 说「上线」，已合并到 `mvp-v0.1` 和 `main`（7afce28）。已查（12-19，正式站）：geounpack.com/favicon.ico 显示图标。
- 下一步：没有。可以移到“最近完成”。
- 日期：2026-12-19 上线并确认

## 最近完成
- 2026-12-17 查错后修 KML：12-12、12-13 有 4 次 `bad_kml`（3 个 KML、1 个 KMZ）。原来用浏览器严格的 XML 解析，文件里有一点小毛病就整份拒绝，而 Google Earth 照样能开。现在先照常解析，失败时自动修一遍再试：去掉 XML 前面的杂字、给没声明的 `gx:` `xsi:` 等前缀补上声明、把名字里单独的 `&` 改成 `&amp;`、去掉控制字符；修完还不行才报“不是有效的 KML”。另外“其他原因”的崩溃（12-13 有 2 次）现在记下浏览器报错的第一个词（`crash` detail 变成 `other:<词>`），下次能看出原因。测试：样本脚本加 messy.kml / messy.kmz / garbage.kml，smoke-kml-shp 22 个用例 failures: 0，pyogrio 核对导出的 Shapefile 名字是“Fish & Chips”。没跑完整 Esri 样本（这次只改了 KML 和崩溃统计，survey.lpk 回归已过）。
- 2026-12-07 Mac 压缩的 .gdb 修复：12-06 /gdb-to-shapefile/ 有 2 次“内存不足”和 2 次引擎崩溃（1–10 MB 的 zip）。用真实 .gdb 测试，大小不是原因；带 `__MACOSX/` 的 zip（Mac 访达“压缩”常带）会让 GDAL 把 `__MACOSX/x.gdb` 当成地理数据库去读而失败，线上复现了整个文件打不开。现在跳过 `__MACOSX`、`._` 文件和 .DS_Store，一个数据库读不了也不再拖垮其他数据；wasm 的“越界”不再被误报成“内存不足”，改为提示数据读不了、建议重新压缩（统计记 `bad_data`）。用户原文件拿不到，所以没法百分之百确认就是这个原因，12-19 复盘时看 `memory`、`bad_data` 是否还出现。7 个真实样本（含 Mac 版 zip）回归 failures: 0。
- 2026-12-05 打开失败修复（11-24 至 12-04：打开失败 28 次、成功 35 次）：① 只选了 .shp（或缺 .shx/.dbf）不再拒绝，.shx 从 .shp 重建、缺 .dbf 时补一个只有记录编号的属性表，并单独一行提示少了什么（`shp_parts` 4 次，都在 /shapefile-to-kmz/）；② 压缩包里套压缩包会再拆两层，包里的 GeoPackage、GeoJSON、KML、GPX 也会读取；③ “没找到矢量数据”分开说明：只有图层样式（数据在服务器或别人电脑上，请对方带数据重新打包）、栅格包、瓦片包，这三种不再附“把文件发给我们”。缺 .prj 的提醒也改成单独一行，不再被地图预览覆盖。统计新类别：`ref_only`、`raster`、`tiles`、`shp_empty`，打开成功时补过零件记 `:rebuilt-dbf-shx`。7 种情况浏览器实测通过（导出 KMZ 坐标正确），6 个真实样本回归 failures: 0。
- 2026-12-05 看 Cloudflare 数据：域名概览 30 天“独立访客 2.85k、请求 3.2 万”绝大多数是爬虫（/ 被请求 1.07k 次，但 app.js 只加载 199 次；大量机房 IP、过时的 iPhone 13 和 Chrome 标识、Mediapartners-Google 等）。真人看 Web Analytics（排除机器人）：30 天 260 次访问（抽样，约数），来源：直接 170、Google 60、chatgpt.com 20、Yahoo 10；国家：美国 100，越南/印尼/加拿大/印度/巴西各约 20；落地页：首页 100、/mpk-viewer/ 30、/kml-to-shapefile/ 20、/mpk-to-shapefile/ 20、/id/kmz-ke-shp/ 10。D1 工具使用（不含示例）：11-21~27 打开成功 35 / 导出成功 38；12-01 以来打开成功 10、打开失败 10（shapefile-to-kmz 只拖了 .shp 缺配套文件 4 次、一个 .lpkx 里没有矢量图层 4 次等），12-9 周检处理。
- 2026-12-03 Jiayi 自己在 Reddit（r/gis、r/QGIS 等近 30 天的帖子）看完并回复了该回的帖子；帖子链接未记录。约 12-17 回去看有没有追问。
- 2026-12-02 YouTube 视频 4（KML 转 SHP，42 秒）英文版已公开发布：英文版 https://youtu.be/KqENYUtoEbg ，印尼语版 https://youtu.be/_lxA4SRJgfE 。12-19 复盘时看这两条的观看和网站来源点击。
- 2026-12-01 Excel 那 6 页已在线上实测（印尼语 Excel 转 KML 页打开 CSV 正常，统计已拦截）并推送 IndexNow。
- 2026-12-01 Excel 输出、Excel/CSV（带经纬度列）输入，新增 6 页（英文 kml-to-kmz / kml-to-excel / excel-to-kml，印尼语对应 3 页），依据 mygeodata 在印尼的流量页面顺序。
- 2026-12-01 底部转换器列表按类别分组；新增 /changelog/ 更新记录页；修了 360px 手机屏顶部导航撑出横向滚动的问题。
- 2026-12-01 印尼语版 3 页上线（第 8 项）。11-29 那 5 页的线上实测（GPX 打开和导出）和 IndexNow 已补做。
- 2026-11-29 GPX 输入/输出、KML 点转 CSV 的经纬度列，新增 5 页（kml-to-gpx、gpx-to-kml、kml-to-csv、open-kml-file、shapefile-viewer），见 DEV_NOTES 11-29。
- 2026-11-28 IndexNow 推送了 5 个新页面和改过的 about、licenses、lpk-to-shapefile、lpkx-to-shapefile（浏览器 GET）。上线时发现浏览器缓存会让新页面配旧 app.js/worker，已改成所有脚本和样式带内容哈希，线上用 KMZ 实测打开正常（拦截了统计，没写入假数据）。
- 2026-11-28 KML / KMZ / Shapefile 输入上线，新增 5 个页面（见第 7 项和 DEV_NOTES 11-28）。
- 2026-11-28 Search Console 周查（PLAYBOOK 1.5），过去 28 天：26 次点击、595 次展示、平均排名 8。25 个查询词都已有对应页面（错拼如 gdp to kml、lplx、lpkz 落在现有页面上）；唯一没有专页的是“how to open mpk file (in qgis / arcgis pro)”，合计约 5 次展示，按 11-25 的决定等 12-19 对比后再看。本周不新建页面，也不改标题。点击主要来自 mpk-to-shapefile（6）、gdb-to-kmz（4）、mpk-viewer（3）。
- 2026-11-28 main 分支同步到 mvp-v0.1（用合并提交，没有强推；main 上有一条 11-28 直接提交的 survey.lpk 示例，mvp-v0.1 上已有同样内容）。以后提交都推到 mvp-v0.1，再同步 main。
- 2026-11-27 About 页加了一行“Other tools by the same developer: Find Shutter Count …”，链接 https://findshuttercount.com/（正常 follow 链接，带 title）。只此一处，单向（findshuttercount 不回链），不是站群互链。测试：LOCAL_GDAL=1 build + smoke（本次只有生成的 curves_gdb.zip 样本，ArcGIS Online 样本下载被网络拦截）failures: 0。
- 2026-11-27 GitHub 上每次提交都有一个“Workers Builds: geounpack”检查失败：来源是 11-3 误建的同名 Worker（不是网站用的 Pages 项目），没有域名和路由，部署命令 `npx wrangler preview` 缺配置所以每次都失败。按 Jiayi 的选择断开了它的 Git 连接（Worker 保留，不再构建）。网站一直由 Pages 项目 geounpack 部署，不受影响。同日在线上确认了 too_big 新统计生效（拦截 sendBeacon 测试，未写入真实数据）。
- 2026-11-27 超过 150 MB 的打开失败改为按扩展名和超出大小分段统计（150-300mb / 300-500mb / 500mb-1gb / gt1gb），以后据此判断要不要提高上限。
- 2026-11-27 Gmail 过滤器已建好（Jiayi）：主题含 GeoUnpack / OpenOlder feedback 的邮件不进垃圾邮件、加“用户反馈”标签、标为重要。
- 2026-11-27 OpenOlder 的推广文档搬到 openolder 仓库，这里只留指路说明。以后 OpenOlder 的事只在 openolder 仓库和 OpenOlder 对话里做。
- 2026-11-25 open-mpk-in-qgis 不另建页：已核对 open-lpk-in-qgis 的步骤对 .mpk 完全适用（同样是 7-Zip 压缩包，里面是 .gdb），页面的导语、对比表和手动步骤都已写明 .lpk / .mpk。为不干扰 12-19 的 4 周标题对比，本次不改这一页；对比后如果“mpk qgis”类展示明显增长，再考虑在标题或 FAQ 里点名 .mpk。
- 2026-11-25 用 IndexNow 把站点地图里全部 24 个网址推送给 Bing（经浏览器 GET 推送，抽查 gdb-to-kmz 返回 200）。
- 2026-11-25 推广：Awesome-Geospatial（Tools 节）和 awesome-gis（SaaS 节）各准备好一个加 GeoUnpack 的 PR，分支 add-geounpack 已推到 Jiayi 的 fork，PR 页面已填好，等 Jiayi 点 Create pull request。
- 2026-11-24 决定（Jiayi）：暂不加 Google Analytics / Clarity（会用 Cookie，要改隐私页并征得欧盟用户同意）。访问量继续看 Cloudflare Web Analytics，工具使用看 D1。以后要加，连同隐私页和同意提示一起改。
- 2026-11-24 失败提示后面加“Email us the file”链接，主题带 `[GeoUnpack feedback]`，正文自动填好页面和报错；工具下方的 Tell us 链接改用同样的主题（74c19c9）。
- 2026-11-24 查看了 hello@geounpack.com 转发的 10 封邮件：都是域名推销，没有用户发来的文件。
- 2026-11-23 多图层导出：一个图层失败不再中断整个导出，失败统计按类别细分（a775048）。

## GEO 自查（2026-12-26，只评估，未改任何代码和页面）

依据：哥飞知识库 `kb/00_时效更新说明.md`“GEO 的实操顺序”（2026-12-24 大罗，嘉宾经验，前提是基础 SEO 已做好）。本站冻结到 2027-01-09，下面“写法类”动作全部排到解冻后，并且和标题批次、印尼语校对错开；等 Jiayi 确认后再动。不为 GEO 新增页面。

| 检查项 | 结果 | 证据 | 建议动作 | 要 Jiayi 操作吗 |
|---|---|---|---|---|
| 1 AI 爬虫能不能进 | robots：过；Cloudflare 开关：未知 | 线上 `https://geounpack.com/robots.txt` 只有 `User-agent: * / Allow: /` 和 Sitemap，没有 GPTBot、OAI-SearchBot、ChatGPT-User、ClaudeBot、PerplexityBot、Google-Extended、CCBot 的屏蔽，也没有 Cloudflare 自动插入的 Content-Signal 行（12-26 用非浏览器抓取和浏览器各取一次）。代码里没有拦截爬虫的逻辑：`functions/` 只有 `api/e.js`（统计，把爬虫记成 bot，不拦页面）和 `api/subscribe.js`；`public/_headers` 只给 pages.dev 预览域名加 noindex。旁证：12-22 起 D1 记到 20 次 bot 访问、4 次来自 chatgpt.com 的访问。 | 无代码动作。 | **要**：登录 Cloudflare → geounpack.com → Security（Bots）和 AI Crawl Control，看“Block AI bots / AI 训练”是不是关着，截图给 Claude。这一项 Claude 看不到。 |
| 2 正文在不在 HTML 里 | 过 | 不执行 JS 取线上 `/lpk-to-shapefile/`、`/id/shp-polygon-oss/`、`/mygeodata-alternative/`（12-26）：H1、第一段、FAQ 问答、“Where GeoUnpack is narrower”都在返回的 HTML 文本里。构建产物抽查 8 个模板（首页、转换页、教程页、报错页、对比页、印尼语首页、印尼语 OSS 页、about）：H1、副标题、开头段、FAQ、支持格式表都在 HTML，另有 FAQPage / HowTo / SoftwareApplication 结构化数据。站点是静态生成，不是前端渲染。 | 无。 | 否 |
| 3 第一句说清“做什么、支持什么” | 多数过；13 页偏弱 | HTML 里 H1 后第一句是副标题，多数副标题已说清（例：首页 “Open LPK, MPK and GDB files without ArcGIS. Preview the layers and convert them to Shapefile, GeoPackage, GeoJSON, KML or CSV.”）。偏弱的是“开头段第一句”只是操作指令或背景：见表下清单。 | 解冻后按清单各改一句（印尼语的要母语校对）。 | 解冻后确认 |
| 4 没数字的形容词 | 少量 | 全站文案里：`private` 4 处（如 lpk-to-geojson 描述 “Free and private”）、`very large numbers`（shapefile 说明）、`files larger than a browser's memory allows`（对比页）、印尼语 `paling cepat`、`mudah` 5 处、`paling aman`；没有 fast/secure/best 式的自夸（`best` 3 处都是“某情况下的最佳选项”）。150 MB 上限只在首页 FAQ 的文字里，工具页没有。 | 解冻后：`private` → “files are not uploaded (runs in your browser)”；`larger than a browser's memory allows` → “over 150 MB”；每个工具页正文加一句真实数字：“最大 150 MB；地图预览显示前 2,000 个要素，导出不受此限；文件不上传”。支持的 ArcGIS 版本、耗时**没有实测数字，先不写**（大文件“1–2 分钟”只是界面提示，不当卖点）。 | 解冻后确认 |
| 5 关键事实是否藏在图片/折叠/滑块/异步模块 | 基本过；1 处不过 | 没有图片承载的事实（每页只有 logo 类 2 张图），没有滑块和异步加载的正文。FAQ 用浏览器原生 `<details>`，文字在 HTML 里，另有 FAQPage 结构化数据。**不过的一处**：“max 150 MB” 写在 `data-t` 属性里靠 CSS 显示（`src/template.html` 第 63 行），去标签后的纯文本里没有。 | 解冻后把 150 MB 写成正文里的普通文字（和第 4 项同一句）。 | 解冻后确认 |
| 6 结论旁有没有出处 | 不过 | 全站外链只有：7-zip.org（2 页）、github.com（2 页）、gdal.org、leafletjs.com、openstreetmap.org（各 1 页，多在 licenses/about）。带结论的句子都没有出处，例如“shapefile 字段名限 10 个字符”“My Maps 每层约 2,000 个要素”“.lpk 是 7-Zip 压缩包”“MyGeodata 在服务器上转换”“OSS 要求 SHP 放在 zip 里”。 | 解冻后给每类说法配 1 个官方出处：GDAL 驱动文档（Shapefile、OpenFileGDB、LIBKML）、Esri 帮助页（layer/map package）、Google My Maps 帮助页（导入上限）、oss.go.id / 各地 DPMPTSP 指南、MyGeodata 自己的说明页。每页 1–3 个，紧跟在那句话后面。 | 解冻后确认 |
| 7 榜单 / alternative 页 | 没有榜单；对比页大体合格，有 4 点可改 | 全站没有“best / top 10”页。`/mygeodata-alternative/`：没有总排名；有“Where GeoUnpack is narrower”一节写自己的短板；FAQ 是“When should I use a cloud converter instead?”。问题：①没有数字；②说 MyGeodata 上传到服务器但没给出处；③写着 GeoUnpack “does one job”（只做 Esri 包），和现在已支持 KML/KMZ/SHP/GPX/Excel 不符；④“什么场景选谁”散在段落里。 | 解冻后改写方案见表下。 | 解冻后确认 |
| 8 真实用户问题 + AI 来源访问 | 有 | GSC 近 3 个月带疑问词的查询（全部 29 个查询里）：`how to open lpk file`（6 次展示，排 4.2）、`how to open mpk file in qgis`（3，8.3）、`how to open mpk file in arcgis pro`（1，10）、`how to open mpk file`（1，31）、`mpkx file type`（1，57）。D1 来源统计（12-22～12-26，去掉爬虫和自测，共 27 次访问）：**`utm:chatgpt.com` 4 次**（12-22、12-23），落在 `/`、`/kml-to-csv/`、`/id/shp-polygon-oss/`；perplexity.ai、claude.ai、gemini 为 0；google.com 1、direct 13、其余是 Brave、DuckDuckGo、Ecosia、Bing、百度各 1。样本只有 5 天，只能说明 ChatGPT 已经在引用本站。 | 跟踪这 5 个真实问题 + 2 个由 ChatGPT 落地页反推的场景（KML 转 CSV、OSS 的 SHP polygon；原话未知，不编）。每周外链例行里继续报 AI 来源数。解冻后可考虑只对 AI 来源访客问一句“你当时是怎么问的”（界面改动，需确认）。 | 可选：用未登录无痕窗口把这 5 个问题在 ChatGPT、Perplexity、Claude、谷歌各问几次，记是否出现 GeoUnpack |

### 第 3 项清单：开头段第一句偏弱的页面和改写建议（解冻后）
- `/`：现 “Drop an Esri package or a zipped file geodatabase below.” → “GeoUnpack opens Esri .lpk, .lpkx, .mpk, .mpkx and zipped .gdb files in your browser and converts their layers to Shapefile, GeoPackage, GeoJSON, KML or CSV; files up to 150 MB, nothing is uploaded.”
- `/mygeodata-alternative/`：现是反问句 → “GeoUnpack converts Esri packages, KML/KMZ, shapefiles and GPX inside your browser, so the file is never uploaded; MyGeodata Converter converts on its servers and covers more formats.”
- `/kmz-to-shapefile/`：现 “A .kmz is a zipped KML…” → “This page converts a .kmz to zipped shapefiles (.shp, .shx, .dbf, .prj) in your browser, one shapefile per folder and geometry type.”
- `/kmz-to-kml/`：现 “Some apps and websites accept KML but not KMZ.” → “This page extracts the .kml from a .kmz, or rebuilds a clean KML from its placemarks, in your browser.”
- `/shapefile-to-kml/`：现 “A shapefile is several files with the same name.” → “This page converts a shapefile (.shp with .shx, .dbf, .prj, or a .zip of them) to KML or KMZ for Google Earth, reprojecting to WGS 84.”
- `/kml-to-kmz/`、`/kml-to-excel/`、`/excel-to-kml/`（未收录的 3 页）：现 “Drop a … below.” → 第一句改成“这页把什么转成什么、得到什么”（如 “This page converts KML or KMZ placemarks to an Excel .xlsx with name, description, attributes and longitude/latitude columns.”）。
- 印尼语 `/id/kmz-ke-shp/`、`/id/shp-ke-kml/`、`/id/kml-ke-kmz/`、`/id/kml-ke-excel/`、`/id/excel-ke-kml/`：同样问题（第一句是背景或操作指令）。印尼语句子由母语校对人写，不由 Claude 直接定稿；`/id/` 和 `/id/shp-polygon-oss/` 第一句已合格。

### 第 7 项：`/mygeodata-alternative/` 改写方案（解冻后，不改 URL、不加新页）
1. 不给总排名，改成一张“什么情况选谁”的 HTML 表：数据不能外传 / 只有 Esri 包 / 文件 ≤150 MB → GeoUnpack；要栅格、要选输出坐标系、文件 >150 MB、要批量 → MyGeodata 或桌面 QGIS。
2. 每格写可验证的数字和事实：GeoUnpack 150 MB 上限、支持的输入输出格式清单、不上传（可在浏览器 Network 面板自己验证）、不支持栅格、不能选输出坐标系、不能批量。MyGeodata 一栏只写它官网写明的内容，并链接到它的原页面；价格等会变的数字写“截至某日”。
3. 把 “does one job” 那句改成现状（也支持 KML/KMZ、Shapefile、GPX、GeoJSON、Excel/CSV）。
4. 短板一节保留并放在表后；FAQ 保留。
5. 大罗的建议是这类对比尽量发在第三方平台：可以把同一张表整理成 GIS SE / 论坛回答的素材，但发不发由 Jiayi 定，且遵守“两周内不再发带链接的 GIS SE 回答”。

### GEO 自查后续（2026-12-26，Jiayi 已确认方案）
- **第 1 项补查完成：过。** Claude 用 Jiayi 的 Chrome 看了 Cloudflare 后台（geounpack.com，只看没改）：Security → Settings → Bot traffic 里“AI Crawler and Agent access policies”的 Search、Training、Agents 三项都是 Allow (do not block)，各家 Personal Agents 也都是 Allow；AI Labyrinth 关；Bot fight mode 关；AI Crawl Control 的 Bot Preference Sync 关（所以 robots.txt 没被插入内容）。近 24 小时 AI 爬虫请求 61 次全部放行，其中 OpenAI（ChatGPT-User 等）10 次；ClaudeBot、PerplexityBot、CCBot 为 0 次是“没来”，不是被拦。
- **草稿分支 `geo-2027-01`（已推送，未合并，线上没动）**：① 8 个英文页第一句改成“这页做什么、支持什么”；首页和 kmz-to-shapefile 写进 150 MB 和不上传；② 3 处描述里的 private 换成 no upload；③ `/mygeodata-alternative/` 改成“什么情况选谁”的表，MyGeodata 一列全部来自它官网并挂原页面链接（资料在该分支 `docs/drafts/geo-2027-01-mygeodata-sources.md`，12-26 读取）；④ `scripts/build.mjs` 的 `rich()` 支持 `[文字](https://…)` 链接，对比表格子也走 `rich()`。
- 说明：“max 150 MB”那行是 12-06 按哥飞“减少全站重复文字”特意用样式显示的，所以不在每页加同一句，只把数字写进各页自己的第一句。
- 合并前还要做：对比页描述 161 字符压到 160 内；QGIS 一列补 QGIS 文档出处或删掉拿不准的格子；合并当天重读 MyGeodata 价格页并改“read 26 Dec 2026”的日期；改 `updated`；5 个印尼语页第一句交母语校对；其余页面的出处链接（两个查出处的 agent 结果回来后加进本分支）。
- 合并顺序在 1-09 复查时定：和 `titles-2027-01`、`id-proofread-2026-12` 不要同一天上，同一页不要同时改标题和正文，否则看不出是哪次改动起的作用。

### GEO 出处核查结果（2026-12-26，三个 agent 查完；改动都在草稿分支 `geo-2027-01`，线上没动）
资料表在草稿分支 `docs/drafts/geo-2027-01-{esri,kml-id,mygeodata}-sources.md`。核查是通过网页抓取的摘要做的，合并前每个链接要人工点开再看一眼。
- **已在草稿分支加出处链接**：17 个英文页共 29 处（GDAL、Esri、Google、Microsoft、QGIS 文档、RFC 7946），加上对比页和 My Maps 上限，全站共 46 个外链。FAQ 答案里不放链接（FAQ 同时进结构化数据）。
- **核查中发现线上有 7 处说法不准（草稿分支已改，线上要等解冻；是否提前改由 Jiayi 定）**：
  1. `/lpk-to-shapefile/` FAQ 说把 .lpk 改名 .zip “Often yes”，和其他 4 页“改名不行”矛盾 → 改为 “Usually not”。
  2. `/gdb-to-kmz/` FAQ 说 KMZ 小有助于过 My Maps 的 5 MB 上限；Google 的 5 MB 按解压后算 → 已改。
  3. `/lpkx-to-shapefile/` 用了 Esri 没有的选项名 “reference all data” → 改成描述性说法。
  4. `/error-reading-package-contents/` 把“文档文件夹重定向/不可写”归到这个报错，Esri 那篇文章其实是另一条报错（Error loading package contents）→ 改为“Packages 文件夹损坏”（Esri 000011862，合并前要点开确认）。
  5. `/gpx-to-kml/` FAQ 说 My Maps 只吃 KML/KMZ；Google 帮助页写明 My Maps 可直接导入 GPX → 已改。
  6. `/open-kml-file/` Google Earth 网页版的导入步骤是旧界面 → 改成 New > Import file > Upload from device。
  7. `/shapefile-viewer/` 说 Google Earth Pro 导入 shapefile “只显示形状”；Google 帮助说字段可用于标签和描述 → 已改。
  另：My Maps 每层上限是整 2,000，不是 “about 2,000”，英文 6 处已改；印尼语 2 处 “sekitar 2.000” 留给母语校对。
- **找不到官方出处、暂不加链接也不改的说法**：“.lpk/.mpk 是 7-Zip 压缩包”（11 页；Esri 只说“压缩文件”，这是本站自己实测的结论，可改成“we tested”式表述）；包内 v10/v108/p20/p30 文件夹名；“几乎总是 file geodatabase”；Windows 那句报错原文；Google Earth “默认存 KMZ”；Garmin/Gaia 等 App 的导入清单。
- **印尼语 OSS/KKPR 页**：ATR/BPN《Juknis 6/Juknis-PF.01/VIII/2023》确认了 SHP polygon、至少 .shp/.shx/.dbf/.prj、打成 .zip、不超过 25 MB、WGS 84。页面把 25 MB 写成“部分地区指南”，其实是全国性技术指引（但它早于 PP 28/2025，没找到新规重申）。坐标系：Juknis 只写 WGS 84 没写 EPSG 代码，2026 年 2 月一份 ATR/BPN 讲义写 “EPSG 9518 – WGS 84”，本站写 EPSG:4326，**有出入，需要印尼语校对人或实际用户确认，先不改**。“zip 顶层放文件”“文件名不带空格”“非 UMK 必须 polygon”没有官方出处，应写成经验建议。这些都要母语校对后再动。

### 2026-12-26 纯事实更正已上线（Jiayi 批准：冻结期内只放行这一类，其他照旧等 1-09）
- 上线前 Claude 逐条重新打开出处核对：My Maps 导入页（可导入 GPX；KML/KMZ 的 5 MB 按解压后算）、My Maps 图层页（每层 2,000、每张地图 10,000）、Google Earth 网页版导入文档（New > Import file > Upload from device；不支持 GPX）、Google Earth Pro 导入帮助（矢量用 File > Open；字段可做标签和样式，**没说可做描述**，所以写成 “labels and styles”）、Esri 图层包帮助（选项名是 Include Enterprise and UNC Path Data）、Esri 000011862（Packages 文件夹损坏）和 NIM068057（Documents 重定向到网络路径时报 Invalid Package）。
- 更正了上一条里的第 4 点：线上原句“文档文件夹重定向”其实有出处（NIM068057），没出处的只是“文件夹不可写”（那是另一条报错 000011267）。现在写成“Documents 重定向到网络路径，或 Packages 文件夹损坏”。
- 改动只在 `src/pages.json` 的正文和 FAQ 句子，共 11 页（10 个已收录页 + 未收录的 kml-to-kmz），`updated` 改为 2026-12-26；标题、H1、描述、第一段都没动，没加链接，没加页面。7 处更正见上一条清单；另把英文 6 处 “about 2,000” 改为 “2,000”。
- 没动：印尼语两处 “sekitar 2.000”（等母语校对，和 `id-proofread-2026-12` 一起）；出处链接、第一句改写、对比页改写仍在 `geo-2027-01`，等 1-09。
- 1-09 复查看展示数据时注意：这 10 个已收录页在 12-26 有过正文小改。

## UI / 架构对标（2026-12-27，对标站 mygeodata.cloud）—— 1 月 9 日冻结结束后执行，现在不动页面
来源：Jiayi 12-27 的对标结论。属于页面改动，全部排到 2027-01-09 冻结结束后；执行前在 1-09 复查里和 `titles-2027-01`、`id-proofread-2026-12`、`geo-2027-01` 一起排先后，不要同一天上。
**不要动**：本地处理、不上传；首屏简洁。

- [ ] 1. **内页入口太深**：sitemap 39 页，顶部导航 5 个、页脚 5 个，其余全靠页底 “Other converters”。做法：首页工具区下方加分类卡片目录（Esri 包 / GDB / KML·KMZ / Shapefile / GPX·CSV）；页脚按类别列全站链接。
- [ ] 2. **上传框下加一行真实信任数字**：对标站在上传框正下方写运营年份、月转换次数、成功率。我们只写能核实的。
- [ ] 3. **评估**是否给每个格式对页面加输入/输出格式规格表和样例文件下载（对标站每页都有）。
- [ ] 4. **评估**首次加载转换引擎（约 11 MB，等待 4 秒以上）能否预加载或显示进度条。

Claude 备注（执行时参考，不是 Jiayi 的原话）：第 1 项里未收录的 noindex 页进不进目录，按第 9 项的放开情况定；第 2 项要和 12-06 “减少全站重复文字”的做法协调，候选数字有上线时间、D1 里的实际打开/导出次数、150 MB 上限，成功率先确认统计口径；第 3 项样例文件要用自己生成或可再分发的数据；第 4 项先实测首次和缓存后的等待时间再定方案。

### UI / 架构对标：12-27 先做了不上线的部分（草稿分支 `ui-2027-01`，线上没动）
- **第 1 项（草稿已做）**：首页介绍段下方加了“All converters”分类卡片，7 张卡共 30 个已收录英文页（Esri 包 11、GDB 5、KML·KMZ 6、Shapefile 3、GPX·Excel·CSV 1、报错 3、对比 1；未收录的 noindex 页不进目录，放开后自动出现）；首页底部原来的“Other converters”长列表去掉，避免重复。页脚加了一行 7 个分类链接，指向首页对应卡片。构建 45 页，1280 和 390 宽度无横向溢出，smoke-id / view / tables / email / kml-shp 均 failures: 0。
  - **待 Jiayi 定**：原话是“页脚按类别列全站链接”。现状是 12-06 按哥飞 SEO 提示 10–11（减少全站重复文字）特意让内页只链自己那一类。页脚放全部 30 个链接会和这条相反，所以草稿先做成“7 个分类链接”，任何页面两次点击可到任何页面。要改成全量链接只需改一处。
- **第 2 项（评估结论：现在不加次数类数字）**：D1 实际数字（11-21 至 12-26）：成功打开 141 次、成功导出 135 次、打开失败 61 次、导出失败 40 次（早期为主，近 30 天 5 次）、崩溃 4 次。月转换约 100 次、打开成功率约 70%，写出来只会减分。上传框下已有“Files stay on your device · No sign-up · Free”和“max 150 MB”。建议：月导出过 1,000 次再加次数；现在先查那 61 次打开失败的原因（D1 里有分类），这比加一行字更值。
- **第 3 项（评估结论：大部分已有，不需要新做）**：每页已有“Supported formats”规格表（首页全表，内页只列本页相关行）；每种输入格式已有样例文件（`public/examples/`：survey.lpk、survey-gdb.zip、sample.kml/.kmz、sample-shapefile.zip、sample.gpx、sample-points.csv），页面有“试用样例”按钮，但只有 `/lpk-to-shapefile/` 有可见的下载链接。可做的小改：解冻后给其余页面也加一个样例下载链接。
- **第 4 项（实测 + 发现一个不涉及页面的问题）**：
  - 已有：鼠标移到上传框、键盘聚焦或拖文件进页面时就开始预加载引擎（省流量模式除外）；加载时有文字提示。没有百分比进度条。
  - 12-27 在 Jiayi 的 Chrome 实测（不走缓存）：三个文件并行下载约 2.6 秒。
  - **问题**：引擎首次下载实际约 20.5 MB，不是界面写的“约 11 MB”。`gdal3WebAssembly.wasm` 28.2 MB 被 Cloudflare 压缩到 8.84 MB；但 `gdal3WebAssembly.data` 11.6 MB **没有被压缩**（类型是 application/octet-stream，Cloudflare 默认不压这类）。本地测这个文件 gzip 后只有 2.1 MB。让它也压缩后首次下载约 11 MB，慢网用户等待时间接近减半。
  - 修法（后端/CDN 设置，不改页面，冻结期可做，**需 Jiayi 同意后操作 Cloudflare**）：给 cdn.geounpack.com 加一条压缩规则（路径以 .data 结尾时启用压缩）；做完用浏览器核对 content-encoding 和传输大小，再跑一次真实转换。备选：重新上传该文件并换一个会被默认压缩的 Content-Type。
  - 另：这两个大文件的 cf-cache-status 是 DYNAMIC（边缘没缓存），可加一条缓存规则；次要。
  - 进度条：压缩修好后再评估；要显示百分比需要自己接管引擎文件的下载，改动和风险都比压缩大，排在后面。

### 12-27 下午：引擎数据文件压缩已修好（已生效）；对标文档里可采纳的已做进草稿分支
**已上线（CDN 设置，不是页面改动，Jiayi 12-27 同意）**
- Cloudflare → geounpack.com → Rules → Compression Rules 新增一条 “Compress GDAL engine data file”：`http.request.full_uri wildcard "https://cdn.geounpack.com/*.data"` → 启用 Zstd（不支持时回落 Brotli/Gzip）。
- 核对：`gdal3WebAssembly.data` 现在 content-encoding 为 zstd，传输 1.93 MB（之前 11.6 MB），解压后 11,595,145 字节，抽样校验和与 npm 包里的原文件一致；线上 `/lpk-to-shapefile/` 跑内置两图层样例正常出图层和地图。
- 结果：引擎首次下载从约 20.5 MB 降到约 10.8 MB，界面上“about 11 MB”的说法现在属实。版本升级时新文件夹里的 .data 也会被这条规则覆盖。
- 未做（次要）：两个大文件 cf-cache-status 为 DYNAMIC，可再加缓存规则。

**对标文档《九个站和同类好站对比》（Claude doc，12-27）中 GeoUnpack 部分的采纳情况**（文档本身写明“现在只做准备，不上线”）
| 文档建议 | 处理 | 位置 |
|---|---|---|
| 1 每类格式做汇总页，导航指向它们 | **部分采纳**：不新建汇总页（7 个只有链接的页违反本仓库“每个 SEO 页必须是能用的工具页”和每批放页的规则），改为首页分类卡片当汇总层；导航去掉 Formats 锚点，改成 LPK / MPK / GDB / KML / SHP / All converters | `ui-2027-01` |
| 2 内页加面包屑 | 采纳：Home › 分类（指向首页对应卡片）› 本页，并输出 BreadcrumbList 结构化数据；印尼语页暂不加 | `ui-2027-01` |
| 3 “Other converters” 拆成两个方向 | 采纳：第一块“同来源格式的其它转换”，第二块“其它格式转成同一目标”（如 Other formats to Shapefile）。教程页、报错页正文加上下文链接：未做，等 `geo-2027-01` 合并后（那里才支持正文链接）再加 | `ui-2027-01` |
| 4 首页加按格式的目录 | 采纳（上午已做的分类卡片） | `ui-2027-01` |
| 5 上传框下加一行事实 | 采纳：原有三项后加 “GDAL 3.8.4 engine”（gdal3.js 2.8.1 自带说明）和 “Reads 12 file types, writes 8”（按上传框接受的类型和输出下拉核对）；使用次数不放。印尼语页暂不加（要母语校对） | `ui-2027-01` |
| 6 补齐引擎支持但没有页面的格式对 | **不采纳为现在的动作**：是新增页面，受冻结和“上一批大部分收录后才放下一批”的规则约束；候选（GeoJSON、GPX、CSV、GeoPackage 作来源）留到 1-09 之后按关键词证据逐个评估，记入 tool-launchpad `ideas/CANDIDATES.md` 时再定 | — |
| 7 “drop … below” 和工具位置对不上 | 采纳并扩大：不只两页，全站 30 处开头段和步骤写了 below（工具其实在文字上方）→ 全部改成 above；副标题里的 below 是对的（副标题在工具上方），没动 | `geo-2027-01` |
| 首页 H1 / 标题放宽到 Esri 以外 | 不在这批做：属于标题类改动，放到 `titles-2027-01` 那批一起评估 | — |
| 示例入口 | 已有（每页“Try a sample file”），不用做 | — |
| 上传框里放结果样图、铺几百页、8–30 种语言 | 不采纳：分别和“首屏简洁”、不批量上模板页的规则冲突 | — |

**`ui-2027-01` 现状**：首页分类卡片、页脚分类行、面包屑、两方向相关链接、导航调整、两条事实。构建 45 页；360 / 390 / 1280 宽度 45 页无横向溢出；smoke-id / view / tables / email / browser / kml-shp、test-e 均 failures: 0。
**上线安排（Jiayi 12-27 已定：等 2027-01-09）**：`ui-2027-01` 不提前上线，1-09 复查时和 `titles-2027-01`、`id-proofread-2026-12`、`geo-2027-01` 一起排先后，不同一天上。合并前重跑全部测试。页脚默认用草稿里的 7 个分类链接；Jiayi 还没说要不要改成全站链接，1-09 时再问一次。

## 2026-12-29 · 批量转换的图层完整性与统计

12/29 第一批生产修复。转换器选批记 batch_selected，各文件实际解析后记 open_ok。跳过面、转换失败或中途停止时明确列出已处理文件及图层数量，部分输出的 ZIP 内附 conversion-report.txt，export_ok 加 :partial。印尼语结果也已同步，手机导航点击区加高。

真实引擎验证混合 KML + GDB 输出 3/4 层、全部成功、全跳过及中途停止。1 月 9 日复查前保持线上结构、标题与正文不变。合并 ui-2027-01 时检查导航 CSS。

本地复测先执行 `LOCAL_GDAL=1 NOINDEX=0 npm run build`，再在可加载 Playwright 的环境运行 `CHROME_CHANNEL=chrome node scripts/review-regression.cjs`。脚本只读取 dist 并拦截统计请求。

## 2026-12-30 · 上线后复盘 + 外链检查（只评估，没改代码和页面）

用的 skill：post-launch-review（“曝光突然下跌”一节）、backlink-building。

**一行结论**：2026-12-30 ｜ GSC 28 天（12-01～12-28）12 次点击、113 次展示，其中 AI 功能占 6 次点击、61 次展示 ｜ 症状：曝光突然下跌，排查完全部 8 步 ｜ 普通搜索没有恢复，没查出技术问题或处罚，时间上和谷歌 11 月核心更新完成（11-24）对得上，但这不能证明就是它造成的 ｜ 下一步：修导出报错；回信 TerraLab；1-09 先看谷歌更新状态再定合并 ｜ 下次复盘 2027-01-09

### 必须修
1. **单个文件转换成功后，页面显示红字 “skippedLayers is not defined”** —— **已修，12-30 晚上线（Jiayi 同意）**。
   - 原因：b444a31（12-29 08:11）在 `src/app.js` 的 `doExport()` 里用了只有 `runBatch()` 才有的变量。文件能下载，但绿色提示被红色报错盖掉。批量转换不受影响。
   - 修法：删掉那一行。旧代码跑 `smoke-kml-shp` 每次导出都报错，说明现成的测试能抓到，是那次上线没跑全套；修好后 kml-shp / tables / id / view / email / batch / holes、test-e、test-subscribe 均 failures: 0。`smoke-batch` 有两处 12-29 前的旧预期，已更新。
   - **以后改 `src/app.js`，上线前必须跑全套 smoke，不能只跑 review-regression。**
   - 看数时注意：12-29 到 12-30 的 `js:*:app`、`other:*:app` 共 4 次不是真失败。

### 建议做
2. **给 TerraLab 的 Yvann 回谢信** —— **12-30 晚已发**（网页版 Gmail，Jiayi 同意）。他 12-28 回信：已把 GeoUnpack 加进 layer package 那节，英文、法文都加，下次网站更新时上线。这是邮件和表单外联里第一个答应加链接的。1-08 的提醒里顺便看链接上线没有。
3. **1-09 先看谷歌更新状态，再定合并**（Jiayi 12-30 已同意，写进第 2 项的 1-09 复查入口）。 谷歌 12-16 预告了 2027 年 1 月核心更新，没给开始日期。建议：1-09 时如果正在滚动，5 个分支都再等，等它结束满一周；没开始就按原计划合第一批。
4. **/open-lpk-in-qgis/ 放到最后改**（Jiayi 12-30 已同意）。 28 天里 AI 功能的展示它占 56 次，全站就靠它。`titles-2027-01`（标题）和 `geo-2027-01`（第一句）都改了这一页，建议先合其他页，这页单独一批，一次只改一处。
5. **外链按“TerraLab 类型”继续找**：讲 ArcGIS 换 QGIS、正文提到 .lpk/.gdb、近期还在更新、有人看信箱的公司博客或文档。不用 Jiayi 现在做。
   - 新候选 1 个：Mergin Maps 文档 “Migrate from ArcGIS”（https://merginmaps.com/docs/migrate/arcgis/ ）。讲 File Geodatabase 转 GeoPackage，页面有 GitHub 编辑入口，已链到 SLYR 等第三方工具；没提 .lpk，可建议补一句。排进 1-18 那周，仍是每周最多 2 封。
   - 12-30 晚：1-18 那周的 2 条已写好（Prolegal 印尼语邮件、Mergin Maps issue），在 `docs/promotion/geounpack/outreach-ready-2027-01-18.md`。Prolegal 当晚已发（见第 6 项）；Mergin Maps 留到 1-18 那周。
6. **印尼语来源排前面**：12-19 以来 ChatGPT 带来 20 次访问，11 次落在 /id/shp-polygon-oss/。每周外链例行里优先找印尼 OSS/KKPR 教程站。不用 Jiayi 现在做，发送前照旧给她看。
7. **Ahrefs 外链数**：要过人机验证，今天没测。月度复盘要新数字的话，**要 Jiayi 勾一下验证**，我再读。

### 可不做
8. AlternativeTo：提交页写明拒收单一用途的在线转换器（12-20 核实），别再等它，也不付费插队。
9. Clackamas County：12-28 回信婉拒（说新门户已能选格式），不跟进。
10. giswiki.ch 在线转换器清单（页面锁定，2016 年后没改）、Manifold 手册 .lpk 页（没有联系入口，自家就是竞品）：不做。
11. 带链接的 GIS SE 回答：12-19 以来统计里没看到从 stackexchange.com 来的访问，还有两条是 −1。已写好的 #198474 照发，之后不再新增带链接的。
12. 转化和定价：日访客远不到 300，先不调。

### 逐项结果：曝光突然下跌
| 步骤 | 结果 | 证据（2026-12-30 读） |
|---|---|---|
| 1a 最近外链变化 | 过 | 掉之前没有删链或买链；GSC 外链 6 条，和 12-19 相同（saashub 4、stackexchange 2） |
| 1b 谷歌更新 | **不过** | 核心更新 11-10～11-24、12-02～12-18，垃圾更新 12-08～12-09，1 月还有一次。11-24 后展示从每天 37–123 掉到个位数 |
| 1b 同行是否一起波动 | 没测 | 没有同行的排名数据 |
| 1c 词的热度 | 没测出 | Trends 90 天：lpk file、lpkx file、gdb to kml 量太小没有读数；kml to shp 时有时无，看不出趋势 |
| 1d 被自己的内页抢词 | 过，有轻微分散 | 3 个月里含 lpk 的词共 43 次展示，分在 8 页，最多的一页 13 次；掉的是全站，不是换了页 |
| 1e 服务器报错、拦爬虫 | 过 | GSC 抓取统计：503 次请求，200 占 92%、301 占 6%、404 占 1%，没有 5xx；主机状态正常；robots.txt 全部允许 |
| 1f 标题和代码改坏 | 过 | 掉的那几天没改代码（12-18 已查）；/lpk-to-shapefile/ 抓到的标题、描述、规范网址都对 |
| 2 对照更新日期 | 对得上 | 见 1b；只是时间吻合，不是证明 |
| 3 新站先高后低 | 符合 | 域名 11-13 注册，才 47 天 |
| 4 用户几秒就走 | 没测 | 站上不记停留时间（隐私承诺） |
| 5 谷歌看到的是不是空页 | 过 | GSC 网址检查：/lpk-to-shapefile/ 12-20 抓取，HTML 完整、已收录 |
| 6 三条红线 | 过 | 45 页都是能用的工具页或说明页；没有外包子目录；域名是新注册的 |
| 7 靠买外链补救 | 过 | 没买 |
| 8 是不是被罚 | 过 | 人工处置：没有问题 |
| 收录 | 过 | 已提交 39；已编入索引 33（12-18 是 30）；未编入 10：跳转 4、已发现未收录 6（原 9） |
| 有展示的页 | — | 28 天 18 页 |
| 两次点击到达内页 | 过 | 站点地图 39 页：一次点击 34 页，两次 4 页，首页 1 页 |

**恢复得怎样**：每周展示 25（12-01～07）、23（08～14）、34（15～21）、32（22～28）。看着略涨，但 12 月下半月的平均排名变好主要来自 AI 功能里的展示。去掉 AI 功能，28 天只有 52 次展示、6 次点击。所以不能说已经回升。

**来源（D1 view，12-22～12-30，去掉爬虫 35）**：direct 70（12-28 有约 25 页各 1 次，像没识别出的爬虫，偏高）、ChatGPT 19、google.com 13、Bing 8、github.com 2，gemini、DuckDuckGo、Brave、Ecosia、百度、Yandex 各 1，scriblihelp.com、kittylaunch.org 各 1。AI 来源合计 20，多过谷歌。

**使用（同期）**：打开 94、导出 84，其中 12-27 一个人就占 67 和 62；打开失败 15，导出失败 8（含上面 4 次假失败）。

**归类：低成本维护**。理由：运行几乎不花钱；普通搜索没恢复；老词站要看满约三个月，现在才 47 天。有真人在用、AI 在推荐，不到停的时候。2027-02-13 按已定的止损线再判。

### 逐项结果：外链
| 检查 | 结果 | 证据 |
|---|---|---|
| 真实上线的来源 | 5 个域名 | GIS Stack Exchange、GitHub、PyPI、SaaSHub、OSGeo 论坛。另有 TerraLab 答应加、还没上线 |
| 对方站流量、自然搜索占比 | 没测 | Ahrefs 要人机验证 |
| 有没有带来访问 | 只有 GitHub 2 次 | 12-19 以来 Stack Exchange、SaaSHub、PyPI、OSGeo 都是 0；对方不传来源时会算进 direct |
| 锚文本多样 | 过 | GSC：geounpack com、geounpack、网址、visit website |
| 目标页的页面 SEO | 过 | 12-06、12-12 已查，冻结期不动 |
| 外联效率 | 偏低 | 邮件 37 封，答应加链接 0；TerraLab 走的是网站表单。大学和政府页回得最少 |
| 待审 | 都没动静 | QGIS 插件 7684（审核中）、GDAL #15819、awesome-no-login #1587、awesome-gis #333/#375、awesome-open-geoscience #258、矿产手册 issue #28 |
| 垃圾外链 | 不用管 | Ahrefs 12-28：419 个域名几乎都是垃圾站，DR 0 |
| 来源页是否被收录 | 没测 | — |

### 月度复盘用的四个数（2026-12-30）
- **近 28 天点击和曝光**：12 次点击，113 次展示（GSC 报告顶部总数，12-01～12-28）
- **收入**：0（站上没有收费）
- **外链域名数**：GSC 显示 2 个；能确认真实上线的 5 个（Ahrefs 12-28 显示 419 个，几乎全是垃圾站，不算）
- **上线天数**：47 天（从 2026-11-13 注册域名算起）
