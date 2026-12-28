# GIS SE #198474：现成回答（1 月 8 日以后发）

问题：https://gis.stackexchange.com/questions/198474/viewing-esri-file-gdb-features-without-installing-software
12-28 看过：问题开着，1 分，2 个回答（MangoMap 要订阅；leaflet.filegdb 是给开发者用的代码库）。没有人给出打开就能用的网页。

发之前：① 1 月 8 日以后；② 打开问题看有没有人刚写了同样的内容；③ 501823 或 502868 已跌到 −3 就先不发。

```
Three options that need only a browser. In all of them, zip the whole `.gdb` folder first (the zip must contain the folder itself, not just the files inside it).

1. **ArcGIS Online**, if your organisation has it: Content > New item, choose the .zip, select *File geodatabase* and publish it as a hosted feature layer. Open the result in Map Viewer. You need publishing rights, and the data is stored on Esri's servers.
2. **An online converter** that accepts zipped geodatabases. These upload the file, so check whether that is allowed for your data. You get GeoJSON or KML, which most web map viewers can show.
3. **A page that reads the file locally.** GDAL can now be compiled to WebAssembly, so a web page can read a file geodatabase without sending it anywhere. That may suit a locked-down network best. I made one, so this is a biased suggestion: [GeoUnpack](https://geounpack.com/gdb-to-geojson/) lists the layers in the zipped .gdb, shows them on a map and exports GeoJSON or other formats. It handles vector layers and tables, not rasters, and files up to 150 MB. The first visit downloads the engine (about 11 MB), so the network must allow that.

I drafted this with help from an AI assistant.
```
