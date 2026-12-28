# 《九个站还能做的外链》GeoUnpack 一节：执行记录（2026-12-28）

来源：Claude doc《九个站还能做的外链：按站清单》（Jiayi 12-28 让执行）。

| 条 | 渠道 | 状态 | 下一步 |
|---|---|---|---|
| 1 | QGIS 官方插件库 | 插件 **LPK/MPK Loader 0.1.0** 已做好，代码在 esri-package-unpack 仓库 `qgis_plugin/`（main，798e25b） | Jiayi 登录 plugins.qgis.org 后上传 `lpk_mpk_loader.zip` |
| 2 | FileInfo 的 .lpk、.mpk 页，file.org 的 .mpkx 页 | **先不交**。清单建议等 SKP Older 那条有结果；12-28 看 FileInfo 的 .skp 页还没有更新 | 1-08 再看，文案在下面 |
| 3 | TerraLab 博客 | **12-28 Jiayi 已提交**（联系表单，显示 Message sent，对方会回 hello@geounpack.com） | 看回信 |
| 4 | QGIS in Mineral Exploration 手册 | **12-28 Jiayi 已提交**：issue #28 | 看回复；对方要的话写一小段 PR |
| 5 | Datawrapper Academy | Gmail 草稿（support@datawrapper.de，直链） | Jiayi 同意后在网页版 Gmail 发 |
| 5 | 路透社 Datawrapper 指南 | **不做**：贡献页写的是欢迎路透社图形部员工来改，没说收外部投稿 | — |
| 5 | Flourish | 没有反馈入口，不做 | — |
| 6 | Geography Realm | Gmail 草稿（editor@geographyrealm.com，直链）。联系页没有表单，只有邮箱。mpkx 那篇 11-19 刚大改过 | 同上，只发一次 |
| 7 | 加州 EcoRestore | **不做**：页面在，但没有联系人、邮箱或日期 | — |
| 8 | GIS SE #198474（不装软件看 File GDB） | 冷却期内 | 1-08 起草 |

mapshaper 反查出的三类（制图资源清单、在线 GIS 教材、免费软件清单）排在上面之后，1-18 那周起由每周外链例行接着做，每周最多 2 封。

## 插件的事实（以后别再查一遍）
- 官方要求：主页要写的是这个插件本身，否则会被拒。所以 `homepage` 指向 GitHub 上插件的说明页，**不能像清单里写的那样指向 /open-lpk-in-qgis/**（那一页现在没提插件）。GeoUnpack 的链接放在插件介绍（about）和 README 里。
- 其他要求：开源许可兼容 GPLv2+、不能带二进制文件、Windows 和 Linux 都能用、上传后先自动安全扫描再人工审核。
- 解包不带程序：先找 7-Zip，再用 Windows/macOS 自带的 tar，再用 GDAL 的 /vsi7z/。三种都在测试里比对过，解出的文件逐字节一致。
- 测试：`qgis_plugin/tests/run_in_qgis.py`，QGIS 3.44（Linux、Windows）和 QGIS 4（Linux）failures: 0。测试包是脚本自己生成的，**没有用真实的 Esri 包测过**（云端连不上 arcgis.com）。macOS 没测：GitHub 的 macOS 机器一直排队。因此先标“实验版”（experimental=True，用户要在 QGIS 里勾“显示实验性插件”才看得到）。
- 样式、标签不转换；瓦片包、.ppkx 不支持。

## FileInfo / file.org 备用文案（等 SKP Older 有结果再交）
- .lpk 页（ArcGIS Layer Package，2010-09 更新，只列 ArcGIS for Desktop，没有 Web 一栏）、.mpk 页（2010-09，只列 ArcGIS）。file.org 的 .mpkx 页有 “Suggest a program”，也可写 submit@file.org。

> Program: GeoUnpack (Web, free). https://geounpack.com/lpk-viewer/ (for .mpk: /mpk-viewer/, for .mpkx: /mpkx-viewer/)
> Opens ArcGIS layer packages in the browser without ArcGIS, shows the layers on a map and saves them as Shapefile, GeoPackage, GeoJSON or KML. The file is processed on the user's computer and is not uploaded. Vector data only; symbology is not converted. I am the developer.
> The package is a 7-Zip archive, so 7-Zip can also extract it, and QGIS can open the .gdb folder inside.
