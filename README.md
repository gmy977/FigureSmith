# FigureSmith | 科研组图

An offline, dependency-free editor for arranging existing scientific images into a labeled PNG. Open **index.html** directly in a modern Chromium browser. No server, package installation, build or network is required. Keep the source files together.

FigureSmith 是一款离线科研组图工具。用户可以直接用新版 Chromium 内核浏览器打开 **index.html**，把已有图片排成带编号的 PNG 图版。各源文件需要放在同一目录，运行时不需要安装依赖、启动服务器或联网。

![FigureSmith preview](preview.png)

## Workflow

1. **Import images** accepts multiple PNG, JPEG and WebP files. Desktop users can also drop files onto the editor. The first successful batch replaces an all-sample figure. Later batches append. **Replace** changes just the selected panel.
2. Select a panel on the paper or in the list. Drag it to another position or use the arrows. Delete removes the selection. Undo and redo support 25 changes, including Clear all and Load sample figure. On phones, switch between **Panels** and **Settings**.
3. Choose 1 to 4 columns, figure width in mm, image aspect ratio, gap and margin. Columns are capped at the panel count. **Fit inside** keeps the whole image. **Fill & crop** crops around its center, which can remove axes or scale bars. The label strip sits outside the image. Numbering follows position.
4. Set the resolution and choose **Export PNG**. The desktop filename is editable in the header. Zoom is relative to the fitted preview and never affects the file. The output uses the original decoded images, a white background and PNG pHYs density metadata. Some viewers ignore physical density; check the pixel dimensions.

## 操作流程

1. 用户可以通过 **Import images** 批量导入 PNG、JPEG 和 WebP，也可以在桌面端拖入文件。若当前全是示例，首批有效图片会替换示例。后续导入会追加图片。**Replace** 只替换选中的一张。
2. 用户可以在画布或列表中选择图版，拖动换序或使用上下箭头。删除键移除当前图版。编辑器保留最近 25 次操作的撤销记录，包括清空和恢复示例。手机用户可切换 **Panels** 和 **Settings**。
3. 用户可以设置 1 至 4 列、图宽、图片比例、间距与外边距。实际列数不会超过图版数。**Fit inside** 保留原图，**Fill & crop** 居中裁切，可能截掉坐标轴或比例尺。编号区域独立于图片，编号随位置更新。
4. 用户选择分辨率后点击 **Export PNG**。桌面端顶部可修改文件名。预览缩放不改变导出结果。应用用解码后的原图重新绘制白底 PNG，并写入 pHYs 物理分辨率信息。部分查看器会忽略该信息，用户可以核对像素尺寸。

## Limits | 限制

- This is a regular grid, not a freeform drawing tool. A partial final row stays left-aligned. No PDF, TIFF, SVG, editable project files, CMYK or automatic journal checks. Only one frame of an animated image is used. Upscaling cannot recover missing detail.
- Up to 36 panels and 40 million decoded pixels per image. Output is capped at 40 million pixels and 16,384 pixels per side. Memory limits can be lower, particularly on phones. Reduce dpi, source size or panel count if needed.
- Work stays in browser memory. Reloading closes the edit session. The four reproducible sample plots are synthetic illustrations, not measurements. Their bands and ellipses are illustrative, not confidence intervals. Replacing just one sample leaves other samples in the export.
- 编辑器使用规则网格，末行左对齐。应用不支持自由拼贴、PDF、TIFF、SVG、工程存档、CMYK 或期刊规范自动检查。动图只取一帧，提高 DPI 不能恢复原图细节。
- 每次最多排 36 张图片，单张解码后和最终输出各限 4000 万像素，输出单边最多 16384 像素。手机可用内存可能更少。遇到内存限制时，用户可以降低 DPI、缩小原图或减少图版。
- 编辑状态只保存在内存，刷新页面会丢失修改。四张示例图来自固定种子的模拟数据，不代表实验结果。色带和椭圆不表示置信区间。单独替换一张示例后，其他示例仍会参与导出。

## Exercise | 学习练习

Import two landscape images. Set one column, 89 mm width, 3:2 ratio, 6 mm margin, 4 mm gap, 11 pt labels and 300 dpi. Move the second image up and switch to `(a)` labels. Predict the width using `round(mm / 25.4 * dpi)` and check the download: **1051 × 1525 px**. Change only zoom and export again. Why are the dimensions identical? Now try 600 dpi and compare the source resolution warning.

用户可以导入两张横图，设置单列、89 mm 图宽、3:2 比例、6 mm 外边距、4 mm 间距、11 pt 编号和 300 dpi。将第二张图上移，编号切换为 `(a)`。用 `round(mm / 25.4 * dpi)` 预测宽度，再核对导出尺寸 **1051 × 1525 像素**。只调整预览缩放后再次导出，为什么像素尺寸没有变化？改成 600 dpi 后，观察原图放大提示。

## Tests | 测试

Run `node --test` in this directory with Node.js 20+ for layout, numbering, ordering, fitting, export limits and PNG density tests. Node is only needed for testing. For a browser smoke test, repeat the exercise offline at desktop and phone widths, undo the reorder, clear the figure, and verify that export is disabled until an image is added.

开发者可在本目录用 Node.js 20 或更新版本运行 `node --test`，检查布局、编号、排序、适配、导出上限和 PNG 分辨率。应用本身不依赖 Node。浏览器验收时，在桌面和手机宽度下离线重复练习，再撤销换序、清空画布，检查导出按钮是否禁用，并重新导入图片。
