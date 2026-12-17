# 窗景 / Window scenery

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DSH plugin](https://img.shields.io/badge/DSH-plugin-4f46e5.svg)](https://github.com/deepseek-ai)

> 给 DSH 的主会话窗口换一种心情。

一张安静铺在会话区后面的壁纸：五套内置动态场景，或者你自己的照片与动图 GIF。侧边栏不受打扰，文字依然清楚，图片只留在你的电脑里。

![壁纸示意](docs/preview.svg)

## 五套内置场景

| 场景 | 画面 |
| --- | --- |
| **樱吹雪** | 暮色里的樱枝，花瓣慢慢飘落 |
| **霓虹夜色** | 双层城市天际线，窗灯与霓虹光带明明灭灭 |
| **海风晨光** | 日出、远处海鸟，层层海浪缓缓推移 |
| **月下静夜** | 满月、星子与山脊剪影 |
| **冬雪松林** | 暮色雪山、冰湖小屋，三层雪花安静落下 |

全部是原创矢量插画，不加载任何外部图片，也不用联网。

## 你可以做什么

- **换一张壁纸** — 设置 → 壁纸，点任意一张卡片即刻生效；不喜欢就点「无壁纸」回到原样。
- **放自己的图** — 支持 JPG / PNG / WebP，以及会自己播放的动图 GIF。拍的照片、收藏的插画、喜欢的动图都可以。
- **让文字更好读** — 一条「显示罩层」滑杆，往右调界面越实、文字越清楚，往左调画面越透。没有复杂的参数。
- **壁纸只待在会话区** — 侧边栏、设置弹窗这些地方保持原来的样子，不被打扰。
- **不想要了** — 设置页底部「一键卸载」，插件和存下的图片一起清掉。

## 安装

在 DSH 里执行：

```bash
dsh plugin install dsh-beauty-wallpaper
```

也可以直接用 Git 地址：

```bash
dsh plugin install git@github.com:hpuhsp/dsh-beauty-wallpaper.git
```

或者下载仓库，在 **设置 → 插件 → 添加本地插件** 里选中仓库根目录。

装好后打开 **设置 → 壁纸**。

## 使用

1. 打开 **设置 → 壁纸**。
2. 点一张卡片换壁纸；点「添加图片」导入自己的照片或动图。
3. 拖「罩层浓度」滑杆，找到画面和文字都舒服的位置。
4. 想恢复原貌：选「无壁纸」；想彻底移除：点「一键卸载」。

## 隐私

- 导入的图片只保存在**这台电脑的浏览器里**（IndexedDB），不会上传、不会同步到任何地方。
- 插件不联网，不收集任何数据。

## 常见问题

**为什么我放的照片看起来有点淡、有点灰？**
罩层浓度太高了。把「显示罩层」的滑杆往左拖，或者暂时关掉罩层。

**支持视频或者 Live2D 吗？**
目前不支持。DSH 没有提供视频背景层，视频放不到窗口后面；GIF 和动画 WebP 是现在能真正铺在窗口后的动态形式。如果你的素材是视频，可以先导出成循环 GIF。

**壁纸会铺满整个窗口吗？**
不会，它只在主会话区显示，侧边栏保持原本的底色 —— 这是我们特意这样设计的。

**换壁纸会丢消息或设置吗？**
不会。壁纸只是外观，和你的会话、数据没有关系。

## 开发者信息

<details>
<summary>实现细节与目录</summary>

- 壁纸是 `body` 的一层 `background-image`（`background-attachment: fixed`），罩层是它的上层 `linear-gradient`。
- 外壳的 frame 默认用 `--dsw-specific-sidebar-fill` 画满整窗，因此插件用 `[class$="_frame"]` / `[class*="_frame "]` 清掉它的底色，并把 `--dsw-alias-bg-base` 置为透明；侧边栏的 token 保持原值，所以仍是实心。
- 冬季场景的雪分远 / 中 / 近三层，每片雪花有独立的落速、横向摆幅、尺寸与透明度，近景带轻微高斯模糊；`begin` 用负值，首帧就是满屏雪。
- 全部逻辑在 `client.js`（浏览器端），`index.js` 只是让 bundle 有一个可挂载的 Host 行。

```
package.json          bundle 清单（dsh.bundle.patch + dsh.client）
cordis.patch.yml      插入 beauty-themes 钩子行
index.js              Host 侧空实现
client.js             全部功能：场景、壁纸、导入、设置页、图标、卸载
locale/zh.json        插件条目元信息（中文）
locale/en.json        插件条目元信息（英文）
icon.svg              插件列表图标
docs/DETAIL.md        插件详情页图片说明
docs/preview.svg      详情页示意图
```

</details>

## English

**Window scenery** gives the DeepSeek Harness session window a view of its own. Choose one of five hand-built animated scenes — Sakura drift, Neon night, Sea breeze, Moonlit hush and Winter pines — or bring your own photo or animated GIF. The picture stays inside the session area, the sidebar stays crisp, and a single "show veil" slider keeps text comfortable to read. Everything you import stays in this browser.

Install: `dsh plugin install git@github.com:hpuhsp/dsh-beauty-wallpaper.git` (or `dsh-beauty-wallpaper` from npm once published), then open **Settings → Wallpaper**.

Please note: no third-party imagery is bundled; video and Live2D backgrounds are not supported (DSH exposes no video background layer), so animated GIF/WebP is the only truly animated form that can sit behind the window.

## 许可证

MIT
