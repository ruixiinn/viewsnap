# ViewSnap 商店上架资料

## 基本信息

- 名称：ViewSnap
- 类别建议：Developer tools（开发者工具）或 Productivity（效率）
- 商店图标：`assets/store-icon-300.png`（300×300）
- 截图（1280×800，最多 6 张）：
  - `assets/screenshot-1-popup-dark.png`
  - `assets/screenshot-2-popup-light.png`
  - `assets/screenshot-3-options.png`
- 安装包：`dist/viewsnap-1.2.0.zip`（`python3 scripts/package.py` 生成，manifest 在根目录）

## 中文介绍（≥250 字）

ViewSnap 是一款简洁的窗口尺寸调整工具。单击工具栏图标，即可将浏览器窗口调整为预设或自定义尺寸，调整后窗口将自动在当前显示器居中显示。

它提供两种尺寸模式：一是按浏览器窗口外框大小调整，整个窗口变成指定尺寸；二是按标签页内容大小调整，网页区域（视口）精确变成指定尺寸，工具栏、地址栏和窗口边框不算在内，滚动条出现导致的几像素偏差也会自动修正。在响应式网页调试、截图、录屏或演示场景中，无需再手动拖动窗口调整尺寸。

默认预设为电脑、平板、手机三个常用尺寸，用户亦可自行增删：每个预设均可重命名、更换设备图标，并在设置页中拖动排序。弹窗中可直接输入任意宽度和高度进行调整；与当前尺寸一致的预设将高亮显示，弹窗顶部实时显示当前外框尺寸与内容尺寸。

外观方面，弹窗与设置页适配深色与浅色模式，可跟随系统或手动指定；强调色为紫色。工具栏图标采用与 Edge 自带图标一致的线性风格，并随深浅色主题自动切换颜色。

ViewSnap 免费提供，无需账号，不联网，不收集任何数据。预设与设置仅保存在本地浏览器中。

## English description (≥250 characters)

ViewSnap is a clean window-sizing tool. Click the toolbar icon and resize the browser window to a preset or custom size in one click; the window is centered on its current display automatically.

It offers two sizing modes. Outer mode resizes the whole browser window. Viewport mode resizes the page area itself to the exact pixel size, excluding toolbars and window borders, and automatically corrects the few-pixel difference caused by scrollbars appearing or disappearing. No more dragging window edges and guessing while testing responsive layouts, taking screenshots, recording, or presenting.

Three sensible presets ship by default (desktop, tablet, phone), and you can add your own: rename them, pick a device icon, and drag to reorder in the settings page. Any custom width and height can also be applied straight from the popup, which always shows the current outer and viewport sizes and highlights the matching preset.

The popup and settings page support light and dark themes, following the system or set manually, with a purple accent color. The toolbar icon follows Edge's own line-icon style and switches color with the theme.

ViewSnap is free, has no account, makes no network requests, and collects no data. Presets and settings stay in local browser storage.

## 权限用途说明（审核填写）

- `storage`：保存用户的预设尺寸和外观设置到本地。
- `activeTab`：用户单击扩展图标时，获取当前标签页以便调整其所在窗口。
- `scripting`：在当前标签页读取 `window.innerWidth` 与 `window.innerHeight` 两个数值，用于内容（视口）模式的尺寸计算；不读取页面内容。
- `offscreen`：通过 matchMedia 感知深浅色主题，使工具栏图标颜色与浏览器主题保持一致。

## 隐私

- 本扩展不收集、不传输、不出售任何用户数据；不包含远程代码；不包含统计分析功能。
- 隐私政策可填写：本扩展不收集任何数据，所有设置仅保存在本地。

## 提交流程（Edge）

1. 使用个人 Microsoft 账号在 Partner Center 注册 Microsoft Edge 开发者账号（免费；不支持工作或学校账号；账号类型与国家/地区在注册后不可更改）。
2. 创建新扩展，上传 `dist/viewsnap-1.2.0.zip`。
3. 填商店资料：图标、截图、中英文介绍、类别、隐私说明。
4. 提交审核，审核周期一般不超过 7 个工作日。

如需同步上架 Chrome Web Store，可使用同一安装包；其开发者账号需一次性支付 5 美元。
