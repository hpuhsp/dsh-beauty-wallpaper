/**
 * Window scenery — browser half.
 *
 * Puts a picture behind the main session window only:
 *  - the picture is painted once on `body`, with the veil as its first layer;
 *  - the shell frame that would paint over it is cleared;
 *  - base surfaces stop painting their own fill, so the single veil is the only
 *    thing between the picture and the content, while the sidebar keeps its own
 *    opaque fill and stays solid.
 *
 * Wallpapers: four built-in animated vector scenes (SMIL) plus any picture the
 * user imports (JPEG/PNG/WebP/animated GIF), kept in IndexedDB on this machine.
 *
 * One control decides how much interface veils the picture: a "show veil"
 * switch and its opacity slider. A second switch uninstalls the plugin.
 */
window.__ModuleLoader__.load({
  id: 'dsh-beauty-wallpaper',
  factory(require) {
    'use strict'
    const React = require('react')
    const h = React.createElement

    const NS = 'beauty-themes'
    const PACKAGE_NAME = 'dsh-beauty-wallpaper'
    const LS_KEY = 'dsh.beauty-wallpaper.v1'
    const DB_NAME = 'dsh-beauty-wallpapers'
    const DB_STORE = 'items'

    /* ------------------------------------------------------------------ */
    /* Built-in scenes                                                     */
    /* ------------------------------------------------------------------ */

    const SKINS = [
      { id: 'sakura', accentLight: '#b8346a', accentDark: '#ff9dbe' },
      { id: 'neon', accentLight: '#5b3ce0', accentDark: '#b39bff' },
      { id: 'breeze', accentLight: '#0f7d77', accentDark: '#5fe3d0' },
      { id: 'moon', accentLight: '#3f4fbf', accentDark: '#b9c4ff' },
      { id: 'winter', accentLight: '#2f5f8f', accentDark: '#a8d0f0' },
    ]

    const ART = {
      sakura: {
        bg1: '#2a1220', bg2: '#7a3050', glow: '#ff9dbe',
        accent: '#ffc6d8', deep: '#150a12', line: '#3b1d2c',
      },
      neon: {
        bg1: '#08071a', bg2: '#2a1d5e', glow: '#a86bff',
        accent: '#39e6ff', deep: '#08061a', line: '#8ce9ff',
      },
      breeze: {
        bg1: '#04202a', bg2: '#0f5a66', glow: '#5fe3d0',
        accent: '#bff6ea', deep: '#06303a', line: '#0a404c',
      },
      moon: {
        bg1: '#04081a', bg2: '#1d2c5c', glow: '#cfd9ff',
        accent: '#cfd8f5', deep: '#0a1128', line: '#0b1330',
      },
      winter: {
        bg1: '#050e1c', bg2: '#33546f', glow: '#cfe0f2',
        accent: '#dbe9f7', deep: '#0b1a2b', line: '#9fc0dd', snow: '#eef6fc',
      },
    }

    function twinkle(cx, cy, r, begin) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ffffff">'
        + '<animate attributeName="opacity" values="0.15;0.95;0.15" dur="4.5s" begin="' + begin
        + 's" repeatCount="indefinite"/></circle>'
    }

    function petal(cx, cy, r, color, delay) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 1.7) + '" fill="' + color + '">'
        + '<animateTransform attributeName="transform" type="translate" values="0 -80; -140 1180" dur="15s" begin="'
        + delay + 's" repeatCount="indefinite"/>'
        + '<animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.08;0.9;1" dur="15s" begin="'
        + delay + 's" repeatCount="indefinite"/></ellipse>'
    }

    function blossom(x, y, r, a) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + a.accent + '"/>'
        + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.42) + '" fill="' + a.glow + '" opacity="0.8"/>'
    }

    function sceneSakura(a) {
      const petals = [
        petal(180, 90, 7, a.accent, 0), petal(430, 30, 5, a.accent, 2.4),
        petal(690, 160, 8, a.accent, 4.8), petal(940, 60, 5.5, a.accent, 1.2),
        petal(1210, 200, 6.5, a.accent, 3.6), petal(1470, 80, 5, a.accent, 6.2),
        petal(1700, 180, 7, a.accent, 5.1), petal(1840, 40, 5.5, a.accent, 7.4),
        petal(280, 320, 4.5, a.accent, 8.2), petal(1560, 340, 4, a.accent, 9.1),
      ].join('')
      return [
        '<circle cx="620" cy="420" r="430" fill="url(#glow)"/>',
        '<circle cx="620" cy="420" r="150" fill="' + a.glow + '" opacity="0.2"/>',
        '<path d="M-40 180 C320 310 640 260 1000 40" fill="none" stroke="' + a.line
          + '" stroke-width="22" stroke-linecap="round" opacity="0.85"/>',
        '<path d="M1000 40 C1060 18 1112 26 1164 -18" fill="none" stroke="' + a.line
          + '" stroke-width="13" stroke-linecap="round" opacity="0.85"/>',
        blossom(300, 276, 22, a), blossom(520, 306, 16, a), blossom(760, 220, 26, a),
        blossom(920, 132, 15, a), blossom(1120, 12, 18, a),
        '<path d="M0 820 C300 760 620 840 940 800 C1260 760 1600 830 1920 790 L1920 1080 L0 1080 Z" fill="'
          + a.deep + '" opacity="0.78"/>',
        '<path d="M0 918 C340 866 700 936 1040 896 C1380 856 1660 926 1920 884 L1920 1080 L0 1080 Z" fill="#0e050b"/>',
        petals,
      ].join('')
    }

    function sceneNeon(a) {
      const far = [[0, 700, 170, 380], [200, 640, 140, 440], [370, 720, 160, 360], [560, 670, 130, 410],
        [720, 730, 150, 350], [900, 650, 170, 430], [1100, 710, 140, 370], [1270, 660, 160, 420],
        [1460, 730, 130, 350], [1620, 680, 150, 400], [1800, 720, 130, 360]]
      const near = [[60, 800, 200, 280], [320, 760, 180, 320], [560, 820, 220, 260], [840, 770, 190, 310],
        [1090, 830, 210, 250], [1360, 780, 180, 300], [1600, 820, 220, 260]]
      let markup = ''
      for (let index = 0; index < far.length; index += 1) {
        const b = far[index]
        markup += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3]
          + '" fill="#140f30" opacity="0.85"/>'
        for (let row = 0; row < 6; row += 1) {
          if ((index + row) % 3 === 0) continue
          markup += '<rect x="' + (b[0] + 20) + '" y="' + (b[1] + 30 + row * 56) + '" width="12" height="20" fill="'
            + ((index + row) % 2 ? a.line : a.accent) + '" opacity="0.55"/>'
        }
      }
      for (const b of near) {
        markup += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3]
          + '" fill="' + a.deep + '"/>'
      }
      return [
        '<circle cx="760" cy="400" r="420" fill="url(#glow)"/>',
        markup,
        '<rect x="0" y="556" width="1920" height="5" fill="' + a.accent + '" opacity="0.45">'
          + '<animate attributeName="opacity" values="0.15;0.6;0.15" dur="7s" repeatCount="indefinite"/></rect>',
        '<rect x="0" y="612" width="1920" height="3" fill="' + a.line + '" opacity="0.3">'
          + '<animate attributeName="opacity" values="0.08;0.5;0.08" dur="9s" repeatCount="indefinite"/></rect>',
        '<circle cx="260" cy="250" r="4" fill="' + a.line + '"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5s" repeatCount="indefinite"/></circle>',
        '<circle cx="1180" cy="180" r="5" fill="' + a.accent + '"><animate attributeName="opacity" values="0.2;0.85;0.2" dur="6s" begin="-2s" repeatCount="indefinite"/></circle>',
        '<circle cx="1660" cy="330" r="3" fill="' + a.glow + '"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="4.2s" begin="-1s" repeatCount="indefinite"/></circle>',
      ].join('')
    }

    function sceneBreeze(a) {
      return [
        '<circle cx="640" cy="380" r="380" fill="url(#glow)"/>',
        '<circle cx="640" cy="380" r="120" fill="' + a.glow + '" opacity="0.22"/>',
        '<rect x="0" y="712" width="1920" height="368" fill="#0b4550"/>',
        '<path d="M0 760 C320 720 660 786 980 752 C1300 718 1600 782 1920 748 L1920 1080 L0 1080 Z" fill="' + a.deep + '" opacity="0.9">'
          + '<animateTransform attributeName="transform" type="translate" values="0 0; 28 0; 0 0" dur="17s" repeatCount="indefinite"/></path>',
        '<path d="M0 826 C340 788 700 852 1020 820 C1340 788 1640 848 1920 814 L1920 1080 L0 1080 Z" fill="#0a3f4a" opacity="0.95">'
          + '<animateTransform attributeName="transform" type="translate" values="0 0; -24 0; 0 0" dur="20s" repeatCount="indefinite"/></path>',
        '<path d="M0 892 C360 858 720 916 1060 886 C1400 856 1700 908 1920 882 L1920 1080 L0 1080 Z" fill="#0d4d59">'
          + '<animateTransform attributeName="transform" type="translate" values="0 0; 16 0; 0 0" dur="23s" repeatCount="indefinite"/></path>',
        '<path d="M0 962 C380 930 760 984 1100 958 C1440 932 1720 976 1920 954 L1920 1080 L0 1080 Z" fill="#11606d"/>',
        '<path d="M150 300 q22 -16 44 0 M210 268 q18 -13 36 0" fill="none" stroke="' + a.accent
          + '" stroke-width="4" stroke-linecap="round" opacity="0.5"/>',
        twinkle(980, 300, 5, 0.4), twinkle(1260, 220, 4, 1.6), twinkle(1580, 330, 5, 2.8),
        twinkle(340, 220, 4, 1.1), twinkle(1780, 200, 4, 0.2),
      ].join('')
    }

    function sceneMoon(a) {
      const stars = [
        twinkle(180, 150, 6, 0), twinkle(420, 90, 4, 1.4), twinkle(700, 220, 5, 2.6),
        twinkle(980, 120, 4, 0.8), twinkle(1240, 300, 5, 3.4), twinkle(860, 420, 3, 1.9),
        twinkle(300, 340, 3, 2.2), twinkle(1560, 520, 4, 0.6), twinkle(1760, 260, 5, 1.1),
      ].join('')
      return [
        '<circle cx="1480" cy="250" r="320" fill="url(#glow)"/>',
        '<circle cx="1480" cy="250" r="112" fill="#eef2ff" opacity="0.95"/>',
        '<circle cx="1446" cy="222" r="19" fill="' + a.accent + '" opacity="0.55"/>',
        '<circle cx="1516" cy="286" r="12" fill="' + a.accent + '" opacity="0.45"/>',
        '<circle cx="1520" cy="206" r="8" fill="' + a.accent + '" opacity="0.4"/>',
        stars,
        '<path d="M0 760 L260 640 L430 720 L620 620 L820 730 L1010 660 L1220 750 L1420 690 L1640 760 L1820 700 L1920 740 L1920 1080 L0 1080 Z" fill="'
          + a.deep + '" opacity="0.85"/>',
        '<path d="M0 880 L220 800 L400 870 L600 790 L820 880 L1040 810 L1260 890 L1500 820 L1720 890 L1920 840 L1920 1080 L0 1080 Z" fill="#0b1330"/>',
        '<circle cx="420" cy="700" r="3" fill="#ffffff"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="5.5s" repeatCount="indefinite"/></circle>',
        '<circle cx="1180" cy="660" r="2.5" fill="#ffffff"><animate attributeName="opacity" values="0.15;0.85;0.15" dur="6.5s" begin="-2s" repeatCount="indefinite"/></circle>',
      ].join('')
    }

    /* ---- winter: three depth layers of falling snow ------------------- */

    /** Small deterministic PRNG so one scene always looks the same. */
    function seededRandom(seed) {
      let value = seed >>> 0
      return () => {
        value = (value * 1664525 + 1013904223) >>> 0
        return value / 4294967296
      }
    }

    /**
     * One flake: a vertical fall loop with an independent horizontal sway so no
     * two flakes trace the same path, plus a negative begin so the field is
     * already populated on the first frame.
     */
    function snowflake(x, radius, opacity, duration, delay, sway, blurred) {
      return '<g transform="translate(' + x.toFixed(1) + ' 0)"><g>'
        + '<animateTransform attributeName="transform" type="translate" values="0 -80; 0 1160" dur="'
        + duration.toFixed(1) + 's" begin="-' + delay.toFixed(1) + 's" repeatCount="indefinite"/>'
        + '<g><animateTransform attributeName="transform" type="translate" values="0 0; ' + sway.toFixed(1)
        + ' 0; 0 0; -' + sway.toFixed(1) + ' 0; 0 0" dur="' + (duration * 0.55).toFixed(1)
        + 's" begin="-' + delay.toFixed(1) + 's" repeatCount="indefinite"/>'
        + '<circle r="' + radius.toFixed(2) + '" fill="#ffffff" opacity="' + opacity.toFixed(2) + '"'
        + (blurred ? ' filter="url(#snowBlur)"' : '') + '/>'
        + '</g></g></g>'
    }

    function snowField(seed, count, radiusFrom, radiusTo, opacityFrom, opacityTo, durationFrom, durationTo, sway, blurred) {
      const random = seededRandom(seed)
      let markup = ''
      for (let index = 0; index < count; index += 1) {
        markup += snowflake(
          random() * 1920,
          radiusFrom + random() * (radiusTo - radiusFrom),
          opacityFrom + random() * (opacityTo - opacityFrom),
          durationFrom + random() * (durationTo - durationFrom),
          random() * durationTo,
          sway * (0.55 + random() * 0.9),
          blurred,
        )
      }
      return markup
    }

    function sceneWinter(a) {
      const stars = [
        twinkle(160, 130, 3.2, 0), twinkle(380, 220, 2.4, 1.1), twinkle(620, 90, 2.8, 2.3),
        twinkle(840, 260, 2.2, 0.7), twinkle(1060, 140, 2.6, 1.7), twinkle(1240, 310, 2, 2.9),
        twinkle(300, 360, 2, 2.1), twinkle(760, 400, 1.8, 0.9), twinkle(1760, 430, 2.2, 1.4),
      ].join('')

      let pines = ''
      const random = seededRandom(2024)
      for (let index = 0; index < 30; index += 1) {
        const x = -30 + index * 66 + random() * 24
        const height = 92 + random() * 76
        const base = 812 - random() * 24
        const tip = base - height
        const capBase = tip + height * 0.42
        pines += '<path d="M' + x.toFixed(0) + ' ' + base.toFixed(0) + ' L' + (x + 19).toFixed(0) + ' '
          + tip.toFixed(0) + ' L' + (x + 38).toFixed(0) + ' ' + base.toFixed(0) + ' Z" fill="#0b1d2e"/>'
        pines += '<path d="M' + (x + 19).toFixed(0) + ' ' + tip.toFixed(0) + ' L' + (x + 27).toFixed(0) + ' '
          + capBase.toFixed(0) + ' L' + (x + 11).toFixed(0) + ' ' + capBase.toFixed(0) + ' Z" fill="'
          + a.snow + '" opacity="0.5"/>'
      }

      const glints = [
        '<rect x="180" y="884" width="220" height="3" rx="1.5" fill="#dfeefb" opacity="0.22"/>',
        '<rect x="620" y="922" width="300" height="3" rx="1.5" fill="#dfeefb" opacity="0.16"/>',
        '<rect x="1120" y="890" width="180" height="3" rx="1.5" fill="#dfeefb" opacity="0.2"/>',
        '<rect x="1500" y="944" width="260" height="3" rx="1.5" fill="#dfeefb" opacity="0.14"/>',
        '<ellipse cx="1470" cy="880" rx="70" ry="9" fill="#e9f3fc" opacity="0.18"/>',
      ].join('')

      const cabin = '<g transform="translate(1396 872)">'
        + '<path d="M0 62 L0 120 L152 120 L152 62 Z" fill="#081624"/>'
        + '<path d="M-16 64 L76 4 L168 64 Z" fill="#0b1c2c"/>'
        + '<path d="M-16 64 L76 4 L168 64" fill="none" stroke="' + a.snow + '" stroke-width="8" opacity="0.85"/>'
        + '<circle cx="42" cy="92" r="54" fill="url(#warmGlow)" opacity="0.5"/>'
        + '<rect x="26" y="78" width="28" height="26" rx="2" fill="#ffcf8a"/>'
        + '<rect x="86" y="78" width="26" height="26" rx="2" fill="#ffd79b" opacity="0.65"/>'
        + '</g>'

      return [
        stars,
        '<circle cx="1470" cy="196" r="180" fill="url(#glow)" opacity="0.8"/>',
        '<circle cx="1470" cy="196" r="62" fill="#eaf3ff" opacity="0.95"/>',
        '<circle cx="1448" cy="180" r="11" fill="#cddcec" opacity="0.5"/>',
        '<circle cx="1490" cy="214" r="7" fill="#cddcec" opacity="0.4"/>',
        '<path d="M0 726 L150 520 L286 636 L424 468 L566 664 L706 548 L846 706 L986 566 L1126 692 L1266 516 '
          + 'L1406 672 L1546 594 L1706 704 L1836 616 L1920 686 L1920 1080 L0 1080 Z" fill="#122b46"/>',
        '<path d="M0 726 L150 520 L286 636 L424 468 L566 664 L706 548 L846 706 L986 566 L1126 692 L1266 516 '
          + 'L1406 672 L1546 594 L1706 704 L1836 616 L1920 686" fill="none" stroke="#dbe9f7" stroke-width="5" '
          + 'opacity="0.5" stroke-linejoin="round"/>',
        '<path d="M0 800 L210 690 L392 782 L560 700 L742 806 L940 726 L1120 812 L1300 742 L1920 806 '
          + 'L1920 1080 L0 1080 Z" fill="#0d2033"/>',
        '<path d="M0 800 L210 690 L392 782 L560 700 L742 806 L940 726 L1120 812 L1300 742 L1920 806" '
          + 'fill="none" stroke="#cfe0f0" stroke-width="4" opacity="0.35" stroke-linejoin="round"/>',
        '<rect x="0" y="806" width="1920" height="230" fill="url(#ice)"/>',
        glints,
        '<rect x="0" y="700" width="1920" height="230" fill="url(#haze)"/>',
        pines,
        '<path d="M0 986 C240 950 470 1006 706 980 C944 954 1180 1010 1420 984 C1620 962 1780 998 1920 980 '
          + 'L1920 1080 L0 1080 Z" fill="#c9dcee" opacity="0.92"/>',
        cabin,
        '<path d="M0 1030 C250 1004 520 1048 760 1028 C1000 1008 1260 1052 1500 1030 C1700 1012 1830 1038 '
          + '1920 1024 L1920 1080 L0 1080 Z" fill="#eef6fe"/>',
        snowField(11, 44, 1, 2.1, 0.3, 0.58, 16, 27, 5, false),
        snowField(29, 24, 1.9, 3.2, 0.45, 0.75, 10, 17, 11, false),
        snowField(73, 12, 3.4, 5.6, 0.5, 0.88, 7, 12, 18, true),
      ].join('')
    }

    function buildScene(skinId) {
      const a = ART[skinId]
      if (!a) return ''
      let scenery = ''
      if (skinId === 'neon') scenery = sceneNeon(a)
      else if (skinId === 'breeze') scenery = sceneBreeze(a)
      else if (skinId === 'moon') scenery = sceneMoon(a)
      else if (skinId === 'winter') scenery = sceneWinter(a)
      else scenery = sceneSakura(a)
      return '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'
        + '<defs>'
        + '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
        + '<stop offset="0%" stop-color="' + a.bg1 + '"/><stop offset="100%" stop-color="' + a.bg2 + '"/></linearGradient>'
        + '<radialGradient id="glow"><stop offset="0%" stop-color="' + a.glow + '" stop-opacity="0.5"/>'
        + '<stop offset="100%" stop-color="' + a.glow + '" stop-opacity="0"/></radialGradient>'
        + '<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1">'
        + '<stop offset="0%" stop-color="#2f5477"/><stop offset="100%" stop-color="#0d2438"/></linearGradient>'
        + '<radialGradient id="warmGlow"><stop offset="0%" stop-color="#ffcf8a" stop-opacity="0.85"/>'
        + '<stop offset="100%" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>'
        + '<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#cfe2f5" stop-opacity="0"/>'
        + '<stop offset="100%" stop-color="#cfe2f5" stop-opacity="0.16"/></linearGradient>'
        + '<filter id="snowBlur" x="-40%" y="-40%" width="180%" height="180%">'
        + '<feGaussianBlur stdDeviation="1.3"/></filter>'
        + '</defs>'
        + '<rect width="1920" height="1080" fill="url(#sky)"/>'
        + scenery
        + '</svg>'
    }

    const sceneCache = Object.create(null)
    function sceneUri(skinId) {
      if (!sceneCache[skinId]) {
        sceneCache[skinId] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(buildScene(skinId))
      }
      return sceneCache[skinId]
    }

    /* ------------------------------------------------------------------ */
    /* Copy                                                                */
    /* ------------------------------------------------------------------ */

    const ZH = {
      'page.title': '壁纸',
      'page.description': '把一张图铺在主会话窗口后面。可以添加自己的图片或 GIF；下面的开关和滑杆控制界面把壁纸压住多少。',
      'page.none': '无壁纸',
      'page.add': '添加图片',
      'page.addHint': 'JPG / PNG / WebP / 动图 GIF',
      'page.veil': '显示罩层',
      'page.veilHint': '在壁纸上盖一层界面底色，越浓文字越清楚、画面越淡。关闭后壁纸完全透出。',
      'page.veilOpacity': '罩层浓度',
      'page.pick': '选择壁纸',
      'page.pickFirst': '先选一张壁纸，罩层才会生效。',
      'page.veilHidden': '未启用',
      'page.image': '图片',
      'page.remove': '删除这张壁纸',
      'page.limit': '动图 GIF / WebP 会自动播放；Live2D、视频（mp4/WebM）无法铺在窗口后面，DSH 没有提供视频背景层。',
      'page.storage': '图片保存在本机浏览器存储里，不会上传。',
      'page.unsupported': '这个文件不是图片，已跳过：',
      'page.tooLarge': '图片太大（上限 40 MB），已跳过：',
      'page.readFailed': '读取图片失败：',
      'skins.sakura': '樱吹雪',
      'skins.neon': '霓虹夜色',
      'skins.breeze': '海风晨光',
      'skins.moon': '月下静夜',
      'skins.winter': '冬雪松林',
      'page.uninstall': '一键卸载',
      'page.uninstallHint': '删除本插件和已保存的壁纸图片，立即恢复默认外观。',
      'page.uninstallConfirm': '再点一次确认卸载',
      'page.uninstalling': '正在卸载…',
      'page.uninstallManual': '壁纸数据已清除。当前连接没有移除插件的权限，请在「设置 → 插件」中移除「窗景」完成卸载。',
      'page.uninstallFailed': '卸载失败，请在「设置 → 插件」中移除：',
    }

    const EN = {
      'page.title': 'Wallpaper',
      'page.description': 'Puts an image behind the main session window. Add your own pictures or GIFs; the switch and slider below decide how much interface veils the picture.',
      'page.none': 'No wallpaper',
      'page.add': 'Add picture',
      'page.addHint': 'JPG / PNG / WebP / animated GIF',
      'page.veil': 'Show veil',
      'page.veilHint': 'Puts an interface tint over the picture: stronger keeps text crisp, lighter shows more of the image. Off shows the picture fully.',
      'page.veilOpacity': 'Veil strength',
      'page.pick': 'Choose a wallpaper',
      'page.pickFirst': 'Pick a wallpaper first; the veil only applies on top of one.',
      'page.veilHidden': 'off',
      'page.image': 'Picture',
      'page.remove': 'Remove this wallpaper',
      'page.limit': 'Animated GIF/WebP plays on its own; Live2D and video (mp4/WebM) cannot sit behind the window because DSH exposes no video background layer.',
      'page.storage': 'Pictures stay in this browser\u2019s local storage; nothing is uploaded.',
      'page.unsupported': 'Not an image, skipped: ',
      'page.tooLarge': 'Too large (40 MB limit), skipped: ',
      'page.readFailed': 'Could not read: ',
      'skins.sakura': 'Sakura drift',
      'skins.neon': 'Neon night',
      'skins.breeze': 'Sea breeze',
      'skins.moon': 'Moonlit hush',
      'skins.winter': 'Winter pines',
      'page.uninstall': 'Uninstall',
      'page.uninstallHint': 'Removes this plugin and the saved wallpaper pictures, restoring the default look immediately.',
      'page.uninstallConfirm': 'Click again to uninstall',
      'page.uninstalling': 'Uninstalling\u2026',
      'page.uninstallManual': 'Wallpaper data cleared. This connection cannot remove plugins; remove Window scenery in Settings > Plugins to finish.',
      'page.uninstallFailed': 'Uninstall failed; remove it in Settings > Plugins: ',
    }

    const DICTS = { zh: ZH, en: EN }
    let localeRef = null

    function currentLang() {
      try {
        if (localeRef && typeof localeRef.getLocale === 'function') {
          const snapshot = localeRef.getLocale()
          const active = snapshot && snapshot.active
          const id = String(active && typeof active === 'object'
            ? (active.id || active.locale || '')
            : (active || ''))
          if (id) return id.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
        }
      } catch (error) { /* fall through */ }
      const nav = typeof navigator === 'undefined' ? '' : String(navigator.language || '')
      return nav.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
    }

    function localT(key) {
      const dict = DICTS[currentLang()] || EN
      return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key
    }

    function translator(props) {
      return typeof props.t === 'function' ? props.t : localT
    }

    /* ------------------------------------------------------------------ */
    /* State                                                               */
    /* ------------------------------------------------------------------ */

    const DEFAULT_STATE = {
      active: { kind: 'builtin', id: 'sakura' },
      veilOn: true,
      veilOpacity: 18,
    }

    const clampPercent = value => {
      const number = Number(value)
      if (!Number.isFinite(number)) return 0
      return Math.max(0, Math.min(100, Math.round(number)))
    }

    function readState() {
      const next = {
        active: Object.assign({}, DEFAULT_STATE.active),
        veilOn: DEFAULT_STATE.veilOn,
        veilOpacity: DEFAULT_STATE.veilOpacity,
      }
      try {
        const raw = window.localStorage.getItem(LS_KEY)
        if (!raw) return next
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return next
        if (parsed.active === null) next.active = null
        else if (parsed.active && parsed.active.kind === 'builtin') next.active = { kind: 'builtin', id: String(parsed.active.id) }
        else if (parsed.active && parsed.active.kind === 'custom') next.active = { kind: 'custom', id: String(parsed.active.id) }
        if (typeof parsed.veilOpacity === 'number') {
          next.veilOpacity = clampPercent(parsed.veilOpacity)
          next.veilOn = parsed.veilOn !== false
        } else if (typeof parsed.mask === 'number') {
          // Older state: the surface mask was the whole control.
          next.veilOpacity = clampPercent(parsed.mask)
          next.veilOn = next.veilOpacity > 0
        }
        return next
      } catch (error) {
        return next
      }
    }

    const media = new Map()
    let mediaReady = false

    const store = {
      state: readState(),
      listeners: new Set(),
      get() { return this.state },
      set(patch) {
        const next = Object.assign({}, this.state, patch)
        if (next.veilOpacity !== undefined) next.veilOpacity = clampPercent(next.veilOpacity)
        const sameActive = next.active === this.state.active
          || (!!next.active && !!this.state.active
            && next.active.kind === this.state.active.kind && next.active.id === this.state.active.id)
        if (sameActive
          && next.veilOn === this.state.veilOn
          && next.veilOpacity === this.state.veilOpacity) return
        this.state = next
        try { window.localStorage.setItem(LS_KEY, JSON.stringify(next)) } catch (error) { /* private mode */ }
        for (const listener of Array.from(this.listeners)) {
          try { listener(next) } catch (error) { console.error('[beauty-themes] listener failed', error) }
        }
      },
      subscribe(listener) {
        this.listeners.add(listener)
        return () => { this.listeners.delete(listener) }
      },
    }

    let mediaRevision = 0

    function useWallpaperState() {
      const [snapshot, setSnapshot] = React.useState(store.get())
      const [revision, setRevision] = React.useState(mediaRevision)
      React.useEffect(() => {
        const off = store.subscribe(next => setSnapshot(next))
        const mediaOff = onMedia(() => setRevision(mediaRevision))
        return () => { off(); mediaOff() }
      }, [])
      return [snapshot, revision]
    }

    const mediaListeners = new Set()
    function onMedia(listener) {
      mediaListeners.add(listener)
      return () => { mediaListeners.delete(listener) }
    }
    function notifyMedia() {
      mediaRevision += 1
      for (const listener of Array.from(mediaListeners)) {
        try { listener() } catch (error) { console.error('[beauty-themes] media listener failed', error) }
      }
    }

    /* ------------------------------------------------------------------ */
    /* IndexedDB                                                           */
    /* ------------------------------------------------------------------ */

    let dbPromise = null

    function openDb() {
      if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
          const request = window.indexedDB.open(DB_NAME, 1)
          request.onupgradeneeded = () => {
            const db = request.result
            if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE, { keyPath: 'id' })
          }
          request.onsuccess = () => resolve(request.result)
          request.onerror = () => reject(request.error)
        }).catch(error => {
          dbPromise = null
          throw error
        })
      }
      return dbPromise
    }

    function closeDb() {
      const pending = dbPromise
      dbPromise = null
      if (!pending) return Promise.resolve()
      return pending.then(db => { db.close() }).catch(() => {})
    }

    function dbRun(mode, run) {
      return openDb().then(db => new Promise((resolve, reject) => {
        const transaction = db.transaction(DB_STORE, mode)
        const request = run(transaction.objectStore(DB_STORE))
        transaction.oncomplete = () => resolve(request ? request.result : undefined)
        transaction.onerror = () => reject(transaction.error)
      }))
    }

    const dbList = () => dbRun('readonly', store_ => store_.getAll())
    const dbPut = item => dbRun('readwrite', store_ => store_.put(item))
    const dbDelete = id => dbRun('readwrite', store_ => store_.delete(id))

    function dbDrop() {
      return closeDb().then(() => new Promise(resolve => {
        try {
          const request = window.indexedDB.deleteDatabase(DB_NAME)
          request.onsuccess = () => resolve(true)
          request.onerror = () => resolve(false)
          request.onblocked = () => resolve(false)
        } catch (error) {
          resolve(false)
        }
      }))
    }

    function loadMedia() {
      return dbList().then(items => {
        for (const item of items || []) {
          if (!item || !item.blob) continue
          if (media.has(item.id)) continue
          try {
            media.set(item.id, {
              id: item.id, name: item.name, mime: item.mime, blob: item.blob,
              url: window.URL.createObjectURL(item.blob),
            })
          } catch (error) { /* ignore one broken record */ }
        }
      }).catch(error => {
        console.error('[beauty-themes] wallpaper store unavailable', error)
      }).then(() => {
        mediaReady = true
        notifyMedia()
      })
    }

    /* ------------------------------------------------------------------ */
    /* CSS                                                                 */
    /* ------------------------------------------------------------------ */

    const UI_CSS = [
      '.bt-page{display:flex;flex-direction:column;gap:14px;padding:4px 0 8px}',
      '.bt-title{margin:0;font-size:14px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-primary)}',
      '.bt-desc{margin:3px 0 0;font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-secondary)}',
      '.bt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}',
      '.bt-cell{position:relative;display:flex}',
      '.bt-tile{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:6px;padding:6px;text-align:left;font:inherit;',
      'color:inherit;border-radius:12px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);',
      'cursor:pointer;transition:border-color .15s ease,box-shadow .15s ease}',
      '.bt-tile:hover{border-color:var(--dsw-alias-border-l2)}',
      '.bt-tile[data-active="true"]{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary)}',
      '.bt-tile:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.bt-thumb{position:relative;display:block;border-radius:8px;overflow:hidden;aspect-ratio:16/10;background:#101218}',
      '.bt-thumb img{display:block;width:100%;height:100%;object-fit:cover}',
      '.bt-thumb.empty{display:flex;align-items:center;justify-content:center;font-size:11.5px;',
      'color:var(--dsw-alias-label-secondary);border:1px dashed var(--dsw-alias-border-l2);background:transparent}',
      '.bt-name{display:block;font-size:11.5px;line-height:16px;color:var(--dsw-alias-label-primary);overflow:hidden;',
      'text-overflow:ellipsis;white-space:nowrap}',
      '.bt-del{position:absolute;top:5px;right:5px;z-index:2;width:24px;height:24px;padding:0;border:none;border-radius:50%;',
      'background:rgba(0,0,0,.55);color:#fff;font-size:13px;line-height:24px;cursor:pointer}',
      '.bt-del:hover{background:rgba(0,0,0,.78)}',
      '.bt-del:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.bt-check{position:absolute;top:10px;left:10px;z-index:2;width:16px;height:16px;border-radius:50%;font-size:10px;',
      'background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-layer-2);line-height:16px;text-align:center}',
      '.bt-options{display:flex;flex-direction:column;gap:14px;padding-top:14px;',
      'border-top:1px solid var(--dsw-alias-border-l1)}',
      '.bt-row{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}',
      '.bt-row-text{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.bt-row-label{font-size:12.5px;line-height:18px;color:var(--dsw-alias-label-primary)}',
      '.bt-row-hint{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.bt-setting{display:flex;flex-direction:column;gap:6px}',
      '.bt-setting-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}',
      '.bt-range{width:100%;height:16px;margin:0;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}',
      '.bt-range:disabled{cursor:default;opacity:.45}',
      '.bt-range:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}',
      '.bt-value{flex:none;font-size:11.5px;line-height:16px;color:var(--dsw-alias-label-secondary);',
      'font-variant-numeric:tabular-nums}',
      '.bt-switch{position:relative;flex:none;width:36px;height:20px;padding:0;border-radius:999px;cursor:pointer;',
      'background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);transition:background .15s ease}',
      '.bt-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}',
      '.bt-switch:disabled{opacity:.5;cursor:default}',
      '.bt-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.bt-knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;',
      'box-shadow:0 1px 2px rgba(0,0,0,.28);transition:transform .15s ease}',
      '.bt-switch[aria-checked="true"] .bt-knob{transform:translateX(16px)}',
      '.bt-note{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.bt-warn{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-state-warn-primary)}',
      '.bt-danger{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:2px;',
      'padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1)}',
      '.bt-danger-text{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.bt-btn{flex:none;padding:5px 11px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);',
      'background:transparent;color:var(--dsw-alias-state-error-primary);font:inherit;font-size:12px;',
      'line-height:17px;cursor:pointer}',
      '.bt-btn:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent)}',
      '.bt-btn:focus-visible{outline:2px solid var(--dsw-alias-state-error-primary);outline-offset:2px}',
      '.bt-btn.armed{background:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);color:#fff}',
    ].join('')

    function sourceOf(active) {
      if (!active) return null
      if (active.kind === 'builtin') return ART[active.id] ? sceneUri(active.id) : null
      const item = media.get(active.id)
      return item ? item.url : null
    }

    function wallpaperCss(state) {
      const src = sourceOf(state.active)
      if (!src) return ''
      const mask = (state.veilOn ? clampPercent(state.veilOpacity) / 100 : 0).toFixed(2)
      const lightVeil = 'linear-gradient(rgba(255,255,255,' + mask + '),rgba(255,255,255,' + mask + '))'
      const darkVeil = 'linear-gradient(rgba(7,9,14,' + mask + '),rgba(7,9,14,' + mask + '))'
      return [
        // The picture is the page background; the veil is the first background
        // layer, so it sits above the picture and below every interface surface.
        'html body{background-color:transparent!important;background-attachment:fixed;',
        'background-image:' + (mask > 0 ? lightVeil + ',' : '') + 'url("' + src + '");',
        'background-position:center;background-repeat:no-repeat;background-size:cover}',
        'html body[data-ds-dark-theme]{background-image:'
          + (mask > 0 ? darkVeil + ',' : '') + 'url("' + src + '")}',
        // Base surfaces stop painting their own layer, so the one veil is the
        // only thing between the picture and the content.
        'html body{--dsw-alias-bg-base:transparent!important}',
        'html body[data-ds-dark-theme]{--dsw-alias-bg-base:transparent!important}',
        // Clear the shell frame so nothing paints over the picture; the sidebar
        // keeps its own opaque fill and stays solid. The frame's runtime class is
        // `<hash>_frame` (CSS-module name from AppFrame), so the attribute match
        // survives hash changes between builds.
        '#root{background:transparent!important}',
        '#root>*{background-color:transparent!important;background-image:none!important}',
        '[class$="_frame"],[class*="_frame "]{background-color:transparent!important;background-image:none!important}',
      ].join('')
    }

    /* ------------------------------------------------------------------ */
    /* Self uninstall                                                      */
    /* ------------------------------------------------------------------ */

    let ctxRef = null

    function remotePluginManager() {
      if (!ctxRef) return null
      try {
        const remote = ctxRef.get('remote')
        if (remote && remote.pluginManager && typeof remote.pluginManager.removeBundle === 'function') {
          return remote.pluginManager
        }
      } catch (error) { /* this connection exposes no plugin management */ }
      return null
    }

    /** Drop everything this plugin stored, before the package disappears. */
    function clearOwnData() {
      // Revert the live appearance first, then drop the stored copy: `store.set`
      // writes the key back, so the removal has to come after it.
      store.set({ active: null })
      for (const item of media.values()) {
        try { window.URL.revokeObjectURL(item.url) } catch (error) { /* already revoked */ }
      }
      media.clear()
      notifyMedia()
      try { window.localStorage.removeItem(LS_KEY) } catch (error) { /* private mode */ }
      return dbDrop()
    }

    /**
     * Remove this bundle from the profile.
     * Resolves `{ ok: true }` after the Host accepted the removal (this module is
     * usually unloaded before the promise settles), or a reason to show instead.
     */
    function uninstallSelf() {
      const manager = remotePluginManager()
      // Only clear the user's pictures once removal is actually possible: a
      // connection without plugin management must not destroy them.
      if (!manager) return Promise.resolve({ ok: false, reason: 'manual' })
      return clearOwnData().then(() => manager.removeBundle(PACKAGE_NAME).then(result => {
        if (result && result.ok) return { ok: true }
        const code = result && result.value && result.value.error && result.value.error.code
        return { ok: false, reason: 'failed', code: code || '' }
      }, error => ({
        ok: false, reason: 'failed', code: String((error && error.message) || error || ''),
      })))
    }

    /* ------------------------------------------------------------------ */
    /* Surfaces                                                            */
    /* ------------------------------------------------------------------ */

    /** Invisible occupant that keeps the wallpaper rules mounted. */
    function WallpaperStyle() {
      const [snapshot] = useWallpaperState()
      return h('style', { 'data-beauty-wallpaper': '' }, UI_CSS + wallpaperCss(snapshot))
    }

    /**
     * Sidebar/settings navigation glyph: a 16px outline picture, drawn in the
     * host icon language (16 grid, 1.3 stroke, currentColor, round joins).
     */
    function WallpaperIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('rect', { key: 'b', x: 2.1, y: 2.9, width: 11.8, height: 10.2, rx: 1.8 }),
        h('circle', { key: 's', cx: 10.4, cy: 6.4, r: 1.15 }),
        h('path', { key: 'm1', d: 'M3.4 12.1 L6.3 9.2 a1.05 1.05 0 0 1 1.48 0 L10 11.4' }),
        h('path', { key: 'm2', d: 'M8.6 12.2 L10.7 10.1 a1.05 1.05 0 0 1 1.48 0 L13 12.1' }))
    }

    function Switch(props) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': props.checked,
        'aria-label': props.label,
        className: 'bt-switch',
        disabled: props.disabled === true,
        onClick: props.onChange,
      }, h('span', { className: 'bt-knob' }))
    }

    function Tile(props) {
      const { active, label, src, onSelect, onRemove, removeLabel, empty } = props
      return h('div', { className: 'bt-cell' },
        h('button', {
          type: 'button',
          className: 'bt-tile',
          'data-active': String(active),
          'aria-pressed': active,
          'aria-label': label,
          title: label,
          onClick: onSelect,
        },
          h('span', { className: 'bt-thumb' + (empty ? ' empty' : '') },
            src ? h('img', { src, alt: '', draggable: false }) : label),
          h('span', { className: 'bt-name' }, label),
          active ? h('span', { className: 'bt-check', 'aria-hidden': 'true' }, '\u2713') : null),
        onRemove ? h('button', {
          type: 'button',
          className: 'bt-del',
          'aria-label': removeLabel,
          title: removeLabel,
          onClick: onRemove,
        }, '\u00d7') : null)
    }

    function SettingsPage(props) {
      const t = translator(props)
      const [snapshot, revision] = useWallpaperState()
      const inputRef = React.useRef(null)
      const [notice, setNotice] = React.useState('')
      const [armed, setArmed] = React.useState(false)
      const [status, setStatus] = React.useState('')

      React.useEffect(() => {
        if (snapshot.active && snapshot.active.kind === 'custom' && !media.has(snapshot.active.id) && mediaReady) {
          store.set({ active: null })
        }
      }, [snapshot, revision])

      function pick() {
        if (inputRef.current) inputRef.current.click()
      }

      function importFiles(files) {
        const list = Array.from(files || [])
        if (!list.length) return
        const messages = []
        let firstId = null
        const tasks = list.map(file => {
          if (!file.type || file.type.indexOf('image/') !== 0) {
            messages.push(t('page.unsupported') + file.name)
            return Promise.resolve()
          }
          if (file.size > 40 * 1024 * 1024) {
            messages.push(t('page.tooLarge') + file.name)
            return Promise.resolve()
          }
          const id = 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
          return dbPut({ id, name: file.name, mime: file.type, blob: file, addedAt: Date.now() })
            .then(() => {
              media.set(id, { id, name: file.name, mime: file.type, blob: file, url: window.URL.createObjectURL(file) })
              if (!firstId) firstId = id
            })
            .catch(error => {
              console.error('[beauty-themes] import failed', error)
              messages.push(t('page.readFailed') + file.name)
            })
        })
        Promise.all(tasks).then(() => {
          notifyMedia()
          if (firstId) store.set({ active: { kind: 'custom', id: firstId } })
          setNotice(messages.join('  '))
        })
      }

      function handleUninstall() {
        if (!armed) {
          setArmed(true)
          setStatus('')
          return
        }
        setArmed(false)
        setStatus(t('page.uninstalling'))
        uninstallSelf().then(result => {
          if (result.ok) return
          setStatus(result.reason === 'manual'
            ? t('page.uninstallManual')
            : t('page.uninstallFailed') + (result.code || ''))
        }, error => {
          setStatus(t('page.uninstallFailed') + String((error && error.message) || error || ''))
        })
      }

      const builtinTiles = SKINS.map(skin => {
        const active = !!(snapshot.active && snapshot.active.kind === 'builtin' && snapshot.active.id === skin.id)
        return h(Tile, {
          key: 'b-' + skin.id,
          active,
          label: t('skins.' + skin.id),
          src: sceneUri(skin.id),
          onSelect: () => store.set({ active: { kind: 'builtin', id: skin.id } }),
        })
      })

      const customTiles = Array.from(media.values()).map(item => {
        const active = !!(snapshot.active && snapshot.active.kind === 'custom' && snapshot.active.id === item.id)
        return h(Tile, {
          key: 'c-' + item.id,
          active,
          label: item.name || t('page.image'),
          src: item.url,
          removeLabel: t('page.remove'),
          onSelect: () => store.set({ active: { kind: 'custom', id: item.id } }),
          onRemove: () => {
            const wasActive = active
            media.delete(item.id)
            try { window.URL.revokeObjectURL(item.url) } catch (error) { /* already revoked */ }
            dbDelete(item.id).catch(error => console.error('[beauty-themes] delete failed', error))
            notifyMedia()
            if (wasActive) store.set({ active: null })
          },
        })
      })

      const noneTile = h(Tile, {
        key: 'none',
        active: !snapshot.active,
        label: t('page.none'),
        empty: true,
        onSelect: () => store.set({ active: null }),
      })

      const addTile = h('button', {
        key: 'add',
        type: 'button',
        className: 'bt-tile',
        onClick: pick,
      },
        h('span', { className: 'bt-thumb empty' }, '+ ' + t('page.add')),
        h('span', { className: 'bt-name' }, t('page.addHint')))

      return h('div', null,
        h('style', { key: 'style', 'data-beauty-wallpaper': '' }, UI_CSS + wallpaperCss(snapshot)),
        h('div', { key: 'page', className: 'bt-page' },
          h('header', { key: 'head' },
            h('h2', { className: 'bt-title' }, t('page.title')),
            h('p', { className: 'bt-desc' }, t('page.description'))),
          h('input', {
            key: 'file',
            ref: inputRef,
            type: 'file',
            accept: 'image/*',
            multiple: true,
            style: { display: 'none' },
            onChange: event => {
              importFiles(event.target.files)
              event.target.value = ''
            },
          }),
          h('div', { key: 'grid', className: 'bt-grid', role: 'group', 'aria-label': t('page.pick') },
            noneTile,
            ...builtinTiles,
            ...customTiles,
            addTile),
          notice
            ? h('p', { key: 'notice', className: 'bt-warn', role: 'status' }, notice)
            : null,
          h('div', { key: 'opts', className: 'bt-options' },
            h('div', { key: 'veil', className: 'bt-setting' },
              h('div', { className: 'bt-row' },
                h('div', { className: 'bt-row-text' },
                  h('span', { className: 'bt-row-label' }, t('page.veil')),
                  h('span', { className: 'bt-row-hint' }, snapshot.active ? t('page.veilHint') : t('page.pickFirst'))),
                h(Switch, {
                  label: t('page.veil'),
                  checked: snapshot.veilOn,
                  disabled: !snapshot.active,
                  onChange: () => store.set({ veilOn: !snapshot.veilOn }),
                })),
              h('div', { className: 'bt-setting-head' },
                h('span', { className: 'bt-row-label' }, t('page.veilOpacity')),
                h('span', { className: 'bt-value' }, snapshot.veilOn && snapshot.active ? snapshot.veilOpacity + '%' : '\u2014')),
              h('input', {
                type: 'range',
                min: 0,
                max: 100,
                step: 1,
                value: snapshot.veilOpacity,
                disabled: !snapshot.active || !snapshot.veilOn,
                className: 'bt-range',
                'aria-label': t('page.veilOpacity'),
                'aria-valuetext': snapshot.veilOn ? snapshot.veilOpacity + '%' : t('page.veilHidden'),
                onChange: event => store.set({ veilOpacity: Number(event.target.value) }),
              }))),
          h('p', { key: 'limit', className: 'bt-note' }, t('page.limit')),
          h('p', { key: 'storage', className: 'bt-note' }, t('page.storage')),
          status ? h('p', { key: 'status', className: 'bt-warn', role: 'status' }, status) : null,
          h('div', { key: 'danger', className: 'bt-danger' },
            h('div', { className: 'bt-danger-text' },
              h('span', { className: 'bt-row-label' }, t('page.uninstall')),
              h('span', { className: 'bt-note' }, t('page.uninstallHint'))),
            h('button', {
              type: 'button',
              className: 'bt-btn' + (armed ? ' armed' : ''),
              onClick: handleUninstall,
              onBlur: () => setArmed(false),
            }, armed ? t('page.uninstallConfirm') : t('page.uninstall')))))
    }

    /* ------------------------------------------------------------------ */
    /* Plugin body                                                         */
    /* ------------------------------------------------------------------ */

    function apply(ctx) {
      ctxRef = ctx
      try {
        localeRef = ctx.get('locale') || null
      } catch (error) {
        console.error('[beauty-themes] service lookup failed', error)
      }

      if (localeRef && typeof localeRef.register === 'function') {
        try {
          ctx.effect(() => localeRef.register(NS, DICTS), 'beauty-themes: dictionaries')
        } catch (error) {
          console.error('[beauty-themes] dictionary registration failed', error)
        }
      }

      loadMedia()

      ctx.effect(() => () => {
        for (const item of media.values()) {
          try { window.URL.revokeObjectURL(item.url) } catch (error) { /* already revoked */ }
        }
        media.clear()
      }, 'beauty-themes: wallpaper layers')

      try {
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'beauty-wallpaper-style', order: 41,
        }, WallpaperStyle))
      } catch (error) {
        console.error('[beauty-themes] wallpaper layer registration failed', error)
      }

      try {
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'beauty-themes',
          order: 25,
          locale: NS,
          label: () => localT('page.title'),
        }, SettingsPage))
      } catch (error) {
        console.error('[beauty-themes] settings registration failed', error)
      }

      try {
        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: 'beauty-themes',
          order: 25,
        }, WallpaperIcon))
      } catch (error) {
        console.error('[beauty-themes] settings icon registration failed', error)
      }
    }

    return { inject: ['slots'], apply }
  },
})
