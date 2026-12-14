# ViewSnap

[中文](#viewsnap) · [English](#english)

用于将浏览器窗口或标签页内容调整为预设或自定义尺寸的扩展。免费，无需账号，不联网，不收集数据。

![ViewSnap 预览](assets/preview.png)

## 功能

- **两种尺寸模式**：按浏览器窗口外框尺寸调整，或按标签页内容（视口）尺寸调整；内容模式将自动扣除工具栏与窗口边框，精确至像素
- **预设调整**：默认提供电脑、平板、手机三个预设，可在设置页中增删、重命名、更换设备图标并拖动排序
- **自定义尺寸**：可在弹窗中输入宽度和高度直接调整
- **调整后自动居中**：窗口将按其所在显示器的工作区居中显示
- **深浅色适配**：弹窗与设置页可跟随系统深浅色主题，也可手动指定；强调色为紫色
- **工具栏图标随主题变色**：采用与 Edge 自带图标一致的线性风格，浅色工具栏显示深灰色线条，深色工具栏显示白色线条

## 安装

### 扩展商店（推荐）

[在 Microsoft Edge 加载项商店获取 ViewSnap](https://microsoftedge.microsoft.com/addons/detail/viewsnap/npbeacbnoblecbhcnbampccchodddllp)

### 手动安装（Edge / Chrome）

1. 下载 Release 中的 `viewsnap.zip`，并解压至固定文件夹（安装后请勿删除或移动该文件夹）
2. Edge 打开 `edge://extensions`，Chrome 打开 `chrome://extensions`
3. 打开「开发人员模式」，点「加载解压缩的扩展」，选择解压出的 `viewsnap` 文件夹
4. 单击工具栏中的拼图图标，将 ViewSnap 固定至工具栏

## 用法

- 单击工具栏图标打开面板，在顶部切换「窗口外框 / 标签页内容」模式，单击预设即可调整；与当前尺寸一致的预设将高亮显示
- 单击面板右上角的滑杆图标可打开设置页（新标签页），用于设置默认模式、外观及管理预设
- 内容模式需要在当前标签页中测量网页区域尺寸；在 Edge 设置页、新标签页等系统页面中无法测量，扩展将依据上次测量的边框尺寸进行估算，在普通网页中使用一次内容模式后即可获得准确结果
- 内容尺寸按页面 100% 缩放比例计算；超出屏幕范围或小于系统最小宽度的尺寸将被系统限制

## 权限与隐私

| 权限 | 用途 |
| --- | --- |
| `storage` | 保存预设和设置 |
| `activeTab` + `scripting` | 用户点击时测量当前标签页的内容宽度和高度（仅读取两个数值，不读取网页内容） |
| `offscreen` | 感知深浅色主题，以同步工具栏图标颜色 |

本扩展不联网，不收集任何数据，无需账号，不包含统计分析功能。

## 开发

本项目为纯 Manifest V3 实现，无构建步骤；修改后在扩展管理页单击「重新加载」即可生效。

打包商店版 zip（manifest 位于根目录，仅包含运行文件）：

```bash
python3 scripts/package.py
```

产物输出至 `dist/`。

## 许可证

[MIT](LICENSE)

---

## English

ViewSnap is a browser extension that resizes the browser window or the page viewport to preset or custom sizes. It is free, requires no account, makes no network requests, and collects no data.

### Features

- **Two size modes**: resize by the outer window frame, or by the page content (viewport) size; content mode automatically excludes toolbars and window borders, accurate to the pixel
- **Presets**: desktop, tablet and phone presets ship by default; add, rename, change device icons and drag to reorder in the settings page
- **Custom sizes**: enter any width and height in the popup and apply directly
- **Auto-centering**: after resizing, the window is centered in the work area of its current display
- **Light and dark themes**: the popup and settings page follow the system theme or can be set manually, with a purple accent color
- **Theme-aware toolbar icon**: drawn in Edge's own line-icon style, dark gray on light toolbars and white on dark toolbars
- **Bilingual interface**: English and Chinese, following your system language

### Install

#### Extension store (recommended)

[Get ViewSnap on the Microsoft Edge Add-ons store](https://microsoftedge.microsoft.com/addons/detail/viewsnap/npbeacbnoblecbhcnbampccchodddllp)

#### Manual install (Edge / Chrome)

1. Download `viewsnap.zip` from Releases and extract it to a fixed folder (do not delete or move the folder after installing)
2. Open `edge://extensions` in Edge, or `chrome://extensions` in Chrome
3. Turn on Developer mode, click "Load unpacked", and select the extracted `viewsnap` folder
4. Click the puzzle-piece icon in the toolbar and pin ViewSnap

### Usage

- Click the toolbar icon to open the panel, switch between "Window frame / Page content" at the top, and click a preset to resize; the preset matching the current size is highlighted
- Click the sliders icon in the top-right of the panel to open the settings page (new tab) for the default mode, appearance and preset management
- Content mode measures the page area in the current tab; on system pages such as Edge settings or the new tab page it cannot measure, so it estimates from the last measured frame size — using content mode once on a regular web page makes it accurate
- Content size is calculated at 100% page zoom; sizes beyond the screen or below the system minimum width are limited by the system

### Permissions and privacy

| Permission | Purpose |
| --- | --- |
| `storage` | Save presets and settings |
| `activeTab` + `scripting` | Measure the current tab's content width and height when you click (reads only two numbers, never page content) |
| `offscreen` | Detect the light/dark theme to keep the toolbar icon color in sync |

ViewSnap makes no network requests, collects no data, requires no account, and includes no analytics.

### Development

Pure Manifest V3 with no build step; after editing, click Reload on the extensions page.

Package the store zip (manifest at the root, runtime files only):

```bash
python3 scripts/package.py
```

Output goes to `dist/`.

### License

[MIT](LICENSE)
