# 看站表（竞品）

每 1–2 个月回看一次：对比 sitemap 新增页面、定价、首页改动。最后一次：2026-12-08。

## MyGeodata Converter（mygeodata.cloud）
| 项 | 内容 |
|---|---|
| 基本资料 | 2010 年起；自称每月 15 万+ 次转换、GDAL 赞助商；捷克团队 |
| 获客 | 自然搜索为主：一格式对一页的内页矩阵（/converter/gdb-to-kmz、/converter/nmea-to-shapefile …），老站权重 |
| 核心词和落地页 | “X to Y converter” 类长尾，全部落在 /converter/x-to-y 内页；首页做品牌 |
| 外链 | Ahrefs 免费版 12-08：DR 63，约 1.4K 引荐站、4.9K 外链、63% dofollow。来源多是自然提及：GIS SE 回答、Lifewire 科普文、西班牙地籍局文档、高校讲义（bookdown）、Flourish 帮助中心、骑行/户外站、韩国 GIS 博客 |
| 产品体验 | 上传到服务器（AWS，31 天后删）；免登录可用；有 7,000+ 坐标系可选；支持 .zip/.7z 里的 GDB，但不直接认 .lpk/.mpk |
| 商业化 | 免费 3 次/月、5 MB/月；Basic $7/月、Standard $19/月（标 Best value）、Premium $39/月，年付省约 30%；另有单次付费（上传后最后一步报价） |
| 历史变化 | 未查（Wayback 在工具里打不开，待手动看） |
| 我们多给的 | 不上传、不限次数、直接打开 .lpk/.lpkx/.mpk/.mpkx、每页讲清该格式对的坑 |
| 我们可做得更好 | 输出坐标系可选（现在固定）；付费入口（单次 + 订阅） |
| 我们的下一步 | 学它的外链来源类型（见 backlink-library.md）；商业化参考它的“免费额度 + 订阅 + 单次”三档 |

## 泛格式转换站（AnyConv、Aspose、convert.guru、reaConverter）
- 获客靠大站权重和海量格式页，不是 GIS 专门站；不照抄它们的外链。
- convert.guru 的 LPK 页只“提取文本”，没真正转换。

## Esri 包相关词的首页
- lpk to shapefile、mpkx file 等词首页多是教程（winwaed 博客、Esri 支持文章、Geography Realm），不是工具 → 我们的增量：教程 + 能直接用的工具。

## 待补
- 近 1 年新上线并排上来的竞品（atlas.co/convert 出现在结果里，页面待查）。
- 电脑和手机上用新用户身份各走一遍（首屏、几步完成、何时要登录/出价格），截图记在这里。


## Swage (tryswage.com)，12-16 新发现
- 12-09 在 GIS SE #12974 下发回答推广（作者 Dmitrii Lutskov，带 ?ref=se 链接）。
- 在线转换器，需要上传文件；支持 .lpk/.lpkx/.mpk/.mpkx 转 Shapefile 等，会显示每个数据集是从哪个版本文件夹读的、跳过了哪些重复。
- 和 GeoUnpack 的区别：GeoUnpack 不上传。可在 1-09 复盘时看它有没有出现在我们的关键词结果里。
