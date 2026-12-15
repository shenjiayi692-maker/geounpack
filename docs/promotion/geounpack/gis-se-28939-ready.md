# GIS SE #28939 — ready to paste (no link)

Question: https://gis.stackexchange.com/questions/28939/are-there-any-free-tools-that-can-view-and-edit-arcgis-map-packages
Before posting: open the question, check it is still open and nobody has already posted the same update. Optional: in QGIS open a .gdb layer → Toggle Editing → add a point → Save; if that works you may add "and tested the steps myself" to the last line.

```
An update, since this changed a lot after the existing answers were written:

- Viewing: extract the .mpk/.mpkx with 7-Zip (it's a 7z archive) and open the `.gdb` folder from the highest version folder (`v10`/`v108`, or `p20`/`p30` for Pro packages) in QGIS — drag it in, or Add Vector Layer > Directory > OpenFileGDB.
- Editing the data: since GDAL 3.6 (QGIS 3.28 and later) the OpenFileGDB driver can also write to file geodatabases, so a third party can add points or lines directly to a feature class in QGIS (toggle editing on the layer). Domains, subtypes, relationship classes, topology and annotation aren't fully supported, so test on a copy. Alternatively, export to GeoPackage, edit there, and send that back.
- What you still can't do without ArcGIS: edit the map document itself (.mxd/.mapx: symbology, layout, labels) or re-create the .mpk. The usual workflow is that the third party edits/returns the data and the ArcGIS user re-packages it.

I drafted this with help from an AI assistant.
```
