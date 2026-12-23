# 观星阁 · 天工与漆夜

设计依据为用户选定的两幅概念稿。用 ImageGen 清理背景，在页面上重新排版菜单、文字、进入解盘的箭头和语言选择，原稿中的「观星阁」书法及印章从 signature.jpg 指定区域显示。两张底图已转为 JPEG。中文菜单使用宋体字库，英文使用 Cormorant。每张图的生成提示词原文如下。

## 天工

纸面蚀刻与铜制星仪作为静态底图。朱线、挂珠、铜圈反光和环行金珠由画布逐帧绘制，计算遮挡使线和轨道穿过支架后方。导航焦点的位置根据实际文字宽度确定。

```text
This is a strictly surgical clean plate removal task. Preserve the exact provided 16:9 widescreen museum hero artwork. Remove ALL TEXT and all UI, including every black and red Chinese character, all red seals, arrow and EN from the upper left, left column, lower left and upper right. Also erase the single thin vermilion RED THREAD that traverses the frame, its red dot on the left, and tiny red hanging bead on the right. Seamlessly continue the original warm unbleached paper grain under those marks and repair the few tiny points on the brass and sphere. There must be NO red elements remaining. KEEP THE ACTUAL ASTROLABE and all other original art EXACTLY AS IT IS. Preserve the original precise transition between hand-engraved monochrome linework and lit three-dimensional patinated gold brass, black obsidian sphere at x=70% y=54%, all hairline construction circles, faint star constellations and the paper fibres. Do not zoom, do not change scale, do not add elements, do not move the object, do not center or shrink the sphere. The antique astronomical instrument fills and overlaps the entire right and bottom and top edges, and the left quarter is empty warm ivory handmade paper alone. Edge to edge image, same aspect ratio, restore original high definition engraving. No text. No characters. No logos.
```

## 漆夜

金箔和黑漆笔触作为静态底图，朱砂球的漆纹由程序生成，旋转时逐像素投影到球面并保持光照方向。两条金轨和一颗卫星按球面前后关系绘制。

```text
Make the clean background plate exactly from this existing artwork; carefully ERASE only the specific foreground elements listed below. Reproduce the provided reference at identical original wide 16:9 aspect, preserving exact crop and position. 
1. REMOVE ALL WHITE OR GOLD TEXT, letters, seals, Chinese calligraphy and ALL UI everywhere. Leave the far left as pure deep black lacquer texture with no text.
2. Completely REMOVE THE ROUND RED PLANET in the middle of the gold brushstroke, erase all of its thin wire gold planetary orbits, the little satellite bead and the resulting red highlights. The central void should now be unobstructed deep ink black lacquered wood with barely visible surface texture. Do NOT put a new object there, intentionally empty. 
3. Most important: KEEP the monumental gesture of a broken GOLD LEAF brushstroke EXACTLY as in the reference, including the rough bristle ends, thick deep metallic highlights, flying flecks, warm dark bronze shadows, burst of granulation, the unique angle and balance of the original. The gold circular brushstroke sweeps through the right three quarters and off the upper edge, surrounds the large EMPTY BLACK VOID which is centered at x=64%, y=41%. Do not move or complete the brushstroke, do not re-center it, do not brighten black. Leave the darkest strip of black along the bottom. High fidelity AIGC painting with striking actual black lacquer and brilliant GOLD FOIL texture only. No red, no sun, no planet, NO letters anywhere, NO interface, do not change scale or add elements.
```

# 观星阁 · 曜石金轮

首页参考用户选定的 A 稿。dist/onyx.jpg 是从原稿中移除文字与图标后生成的静态封面，在首帧及绘图不可用时使用。dist/calibre.jpg 是另外生成的正视机械机芯纹理，用于 WebGL 模型凹槽内的底盘。两者均为 AIGC 美术素材。

WebGL 2 场景包含倒角金属表盘、独立齿轮、宝石、轨道和黑曜石球。src/engraving.mjs 生成刻度盘与球面金线星图。球面星图随球体自转，高光留在相应的反射方向。src/metalwork.mjs 管理模型和着色器。盘面纹样、行星、星图均属装饰。缺少 WebGL 2 时使用 src/orrery-lite.mjs 绘制 Canvas 2D 的实时投影。修改 src 后执行 npm run build:scene。

八角星罗盘和六枚图标见 dist/onyx-marks.js，联合解盘星芒与细线见 dist/insignia.js。首页中文选用 Noto Serif SC 的 490 字重子集，内页标题与主要按钮延用同字重宋体，英文采用 Cormorant Garamond。字体授权文本见 dist 下各 OFL 文件。

## 牌桌与器物

站内继续使用「曜石金轮」主题。首页沿用原有的可交互三维星仪。内页在原字重下加入思源宋体同系的 Noto Serif SC 字形子集 dist/song.woff2，授权见 dist/Onyx-OFL.txt。

使用内置 image_gen 生成三幅新美术素材，按原始宽高比转存为 JPEG。夜景与牌背分别由 dist/nocturne.css、dist/tarot.css 引用。器物图集由 dist/observatory.css 分成三列两行，第一排依次用于梅花易数、六爻、星盘，第二排依次用于八字、联合解盘、奇门遁甲。图集仅作装饰，盘面与解读由独立程序计算。

塔罗正面由 dist/tarot.js 内的原创 SVG 绘制。蒙牌时仅渲染同一张无标识牌背，用户选择后翻牌，点击已翻开的正面可检查大图。dist/dice.js 的十二面体按各面方向分别计算亮度和高光。

## 内置图像生成工具使用的完整提示词

### dist/tide.jpg

Create a wide landscape cinematic environment background for a luxury nocturnal celestial instrument website. Width:height 3:2. A breathtaking atmospheric place. A very dark and completely black moonless sky with scattered tiny white-gold pinprick stars and faint soft clouds of golden dust, elegant ancient Chinese jagged mountains in silhouette descending in atmospheric layers of black and bronze mist to a luminous narrow horizon at 68% height. At the bottom third a mirror-black lake with very fine ripples and a long vertical path of brilliant liquid champagne gold light glistening at bottom CENTER like the reflection of a hidden sun behind the peaks. On either side, on the extreme bottom edges, finely detailed craggy black obsidian rocks gilded by grazing light. Wisps of golden mist. Restrained dramatic low key lighting, luxurious blacks. An ultra-wide delicate arch made of just a few haunting hair-thin antique gold long-exposure concentric star trails curves up across the sky in an arc, centered, like a celestial dome, with one very tiny glint at the top. Quiet, immersive. Black, warm umber, faint soft ivory gold. Almost monochrome. Fine art, fantastically refined cinematic VFX, Chinese ink landscape meets a Cartier watch campaign. Symmetrical composition with a large EMPTY dark open expanse of negative space in the center for a product to be added later. Do NOT draw the product. No object in the center, no moon, no sun, no bright halo, no main planet, no cards, no emblems, no elements or letters or words or UI, no buildings, no people or animals, no borders or frames. NOT a framed artwork, full bleed.

### dist/gilt.jpg

A single exquisite tarot card BACK surface artwork TEXTURE ASSET, flat orthographic straight-on 2D scan. Ultra-tall 9:16 portrait rectangular composition. Entire image IS the artwork, edge to edge, zero outer margins. Luxury black and champagne gold only. Matte midnight obsidian soft granular stock with extremely fine pressed foil gold intaglio. Centered large luminous sculpted gilded eight-point compass star with long stylized elegant tapered spear points, a small polished faceted black diamond at its center, over a lacework of fine astrolabe orbits, concentric antique watch guilloche and fine radiant gilded hairs. Exactly two large delicate beaten-gold crescent moons facing one another vertically, one directly above the central star and one exactly mirrored below it. Intricate antique engraving of night sky constellations and tiny delicate scattered golden points of light. Fine symmetrical stylized Art Nouveau flourishes in the four corners and straight very thin double-line gold borders running close to the edges. Utterly elegant restrained French Belle Epoque jewelry, stunning illuminated gleaming real metallic gold leaf with shiny highlights and antique gold shadows, recessed ink-black enamel, quality of a royal collector's item. Clean legible strong silhouette at small size, ample rich black areas, clear hierarchy. Exactly rotationally symmetrical. No text, NO numbers, no labels, no letters or words, no figures or people, no other hues. NOT a mockup, NO room, no floor, no perspective, no rotation, no space around the card; the design and black paper fill the entire image edge to edge.

### dist/relic.jpg

Create a 3 by 2 sprite sheet, landscape 1536x1024 with six separate isolated photorealistic luxury antiquarian objects on pure pitch black #000000. Three in the top row, three in the bottom row, in exactly equal square cells, no dividing lines. Each object carefully centered in its cell, occupying 75-80% of the width of the cell, surrounded by ink black safe margins. Centers at (256,256), (768,256), (1280,256), (256,768), (768,768), (1280,768). Each one is a fully rendered single collectible luxury object, antique gold and polished black obsidian miniature sculptures, fine intaglio, highly intricate engraved mechanical detailing, delicate specular rim lighting, brilliant metallic reflections against glossy obsidian. Premium black and warm champagne gold palette. Sharp, dramatic key light, incredible craftsmanship, like high-end Swiss watch and Paris jewelry collection photos in a black void, realistic 3D CGI, slight 3/4 angle. 
Top left: Chinese literati sculpture of an elegantly sweeping gnarled black branch bearing a few precious detailed gold plum flowers with 5 petals and ivory colored carved stamens growing from a black-gold scholar rock.
Top middle: three ancient shining gold Chinese coins with square holes in their centers, arranged in a triangular cluster, tilted as if suspended mid-air. 
Top right: an antique gilded brass armillary sphere, concentric metal bands with a black sphere in the center mounted on an elegant scientific instrument stand. 
Bottom left: four slender black obsidian Chinese engraved vertical square pillars in a neat row with gold crowned tips and gold bases. 
Bottom middle: a polished black celestial globe with fine gold inlaid connected stars resting in a crescent of an elegant golden dragon curling around it, like a pearl. 
Bottom right: a Chinese antique octagonal black and gold feng shui luopan geomantic compass with engraved concentric gold rings and a clear central magnetic needle, tilted slightly forward so we see it clearly.
Completely isolated; pure black safe margins between subjects. No labels, no captions, letters, words, numerals, grids, horizontal lines, UI, no surroundings, no cursors or watermarks.
