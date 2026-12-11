# 窗景 / Window scenery

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DSH plugin](https://img.shields.io/badge/DSH-plugin-4f46e5.svg)](https://github.com/deepseek-ai)

> 给 DeepSeek Harness 的主会话窗口换一张背景图：五套内置动态场景，或你自己的图片 / 动图 GIF。

为 [DeepSeek Harness](https://github.com/deepseek-ai) Web 界面提供**只在主会话区**显示的窗口壁纸：五套内置动态场景，或你自己的图片 / 动图 GIF；一条滑杆控制界面压在壁纸上的罩层浓度。

零依赖、纯前端、不上传任何图片：素材只存在本机 IndexedDB 里。

**Window scenery** puts a wallpaper behind the DSH session window only — five built-in animated scenes plus your own images or GIFs, with a single veil control. Zero dependencies, no uploads: pictures stay in this browser.

![壁纸示意](docs/preview.svg)

## 功能

- **主会话区壁纸**：图片铺在 `body` 上，外层 frame 底色被清掉，侧边栏保持自己的不透明底色 —— 壁纸只出现在会话区。
- **五套内置动态场景**（纯风景、无人物，SMIL 动画、无限循环）：
  - 樱吹雪 · 暮色樱枝与飘落花瓣
  - 霓虹夜色 · 双层城市天际线与脉冲霓虹
  - 海风晨光 · 日出光晕与层叠海浪
  - 月下静夜 · 满月、星子与山脊剪影
  - 冬雪松林 · 暮色雪山、冰湖小屋与三层飘雪
- **导入自己的图片**：JPG / PNG / WebP / **动图 GIF**，存进本机 IndexedDB，不上传；可单张删除。
- **罩层控制**：「显示罩层」开关 + 0–100% 浓度滑杆，是唯一决定观感的控制项。
- **一键卸载**：设置页底部「一键卸载」，点两次确认后清空壁纸数据并从 profile 移除插件；当前连接没有插件管理权限时不会误删图片。
- **主题跟随**：导航图标用 `currentColor` 绘制，浅色 / 深色主题自动跟随。

## 安装

包名 `dsh-beauty-wallpaper`，支持三种安装方式。

**npm registry**（发布后）

```bash
dsh plugin install dsh-beauty-wallpaper
```

**Git 仓库**

```bash
dsh plugin install git@github.com:hpuhsp/dsh-beauty-wallpaper.git
```

**本地目录**

下载本仓库，打开 DSH 的 **设置 → 插件 → 添加本地插件**，选择仓库根目录（含 `package.json` 的那一层）。

安装后重启或新建会话，在 **设置 → 壁纸** 中挑选壁纸。

## 发布

包已按公开包整理好（`name` 为 `dsh-beauty-wallpaper`，`private` 已移除，`files` 只打包运行所需文件）：

```bash
npm publish
```

推 Git 分支同样可以分享：插件仓库根目录就是包根目录，`dsh plugin install <git 地址>` 可直接装。

## 使用

1. **设置 → 壁纸**，点任意卡片切换壁纸；「无壁纸」恢复默认外观。
2. **添加图片** 导入本地文件，导入后自动应用第一张。
3. 「显示罩层」+ 滑杆调整界面压住壁纸的程度：数值越高文字越清楚、画面越淡。
4. 「一键卸载」删除插件与已保存的图片。

## 实现要点

- 壁纸是 `body` 的一层 `background-image`（`background-attachment: fixed`），罩层是它的上层 `linear-gradient`。
- 外壳的 frame 默认用 `--dsw-specific-sidebar-fill` 画满整窗，因此插件用 `[class$="_frame"]` / `[class*="_frame "]` 清掉它的底色（类名由 CSS module 生成，后缀 `_frame` 稳定），并把 `--dsw-alias-bg-base` 置为透明。
- 侧边栏不参与壁纸：它的 `--dsw-specific-sidebar-fill` 保持原值，因此仍是实心。
- 冬季场景的雪分远 / 中 / 近三层：每片雪花有独立的落速、横向摆幅、尺寸与透明度，近景 12 片带轻微高斯模糊；`begin` 用负值，首帧就是满屏雪，不会从空屏开始。
- 全部逻辑在 `client.js`（浏览器端），`index.js` 只是让 bundle 有一个可挂载的 Host 行。

## 限制

- **不包含真人素材**。插件只提供原创矢量场景，真人照片 / 动图需要你自己导入，并自行确认素材授权。
- **不支持视频与 Live2D**：DSH 没有视频背景层，`shell.overlay` 又在所有列之上，无法把 `<video>` 放到窗口后面。GIF / 动画 WebP 是目前唯一能真正铺在窗口后的动态形式。
- 壁纸只覆盖主会话区；设置弹窗、右侧面板等自有不透明表面的区域不显示壁纸。

## 目录

```
package.json          bundle 清单（dsh.bundle.patch + dsh.client）
cordis.patch.yml      插入 beauty-themes 钩子行
index.js              Host 侧空实现
client.js             全部功能：场景、壁纸、导入、设置页、图标、卸载
locale/en.json        插件条目元信息（英文）
locale/zh.json        插件条目元信息（中文）
icon.svg              插件列表图标
docs/DETAIL.md        插件详情页图片说明
docs/preview.svg      详情页示意图
```

## English

**Window scenery** (`dsh-beauty-wallpaper`) is a wallpaper plugin for the DeepSeek Harness Web GUI. It paints an image behind the **main session column only** — the sidebar keeps its own opaque surface — and lets you choose between five built-in animated SVG scenes or import your own JPG/PNG/WebP/animated GIF. One "show veil" switch and its 0–100% slider decide how much interface covers the picture. Imported pictures live in IndexedDB on your machine and are never uploaded. The same settings page has a one-click uninstall that removes the bundle and deletes those pictures.

Install: `dsh plugin install git@github.com:hpuhsp/dsh-beauty-wallpaper.git`, then open **Settings → Wallpaper**.

Limits: no bundled third-party imagery; no video or Live2D backgrounds (DSH exposes no video background layer), so animated GIF/WebP is the only truly animated form that can sit behind the window.

## 关键词

`dsh` · `dsh-plugin` · `deepseek-harness` · `wallpaper` · `theme` · `background` · `gif` · `indexeddb`

## 许可证

MIT
