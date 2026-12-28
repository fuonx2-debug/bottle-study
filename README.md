# 瓶讀 Bottle Study

[打開網站 · Open the site](https://fuonx2-debug.github.io/bottle-study/)

從一張酒標認識一款酒，沿著地圖探索產地，或選兩瓶比較原料、熟成方式和風味。網站可切換繁體中文和英文。

Read the label, explore the region on the globe, or compare two bottles side by side. Switch between Traditional Chinese and English at any time.

## 開始學習 · Start exploring

- [立體產地地圖 · Interactive globe](https://fuonx2-debug.github.io/bottle-study/?view=map) — 126 個產地，另有 54 個酒莊與酒廠的座標及來源。
- [世界酒庫 · Bottle library](https://fuonx2-debug.github.io/bottle-study/?view=library) — 175 款酒，其中 174 款附實物瓶圖。
- [酒款對照 · Guided comparisons](https://fuonx2-debug.github.io/bottle-study/?view=pairs) — 27 組對照練習，也可以自行選兩瓶。
- [拉菲正副牌 2019 · Lafite and Carruades](https://fuonx2-debug.github.io/bottle-study/?view=pairs&guide=q_f69a0dfb52cf)
- [雞尾酒與基酒 · Cocktails](https://fuonx2-debug.github.io/bottle-study/?view=mixes) — 29 款雞尾酒及相關基酒。

## 入門課程 · Introductory courses

- [八個威士忌產地 · Whisky regions](https://fuonx2-debug.github.io/bottle-study/?track=whisky&view=regions)
- [十個紅酒產區 · Red wine regions](https://fuonx2-debug.github.io/bottle-study/?track=wine&view=regions)
- [蘇格蘭與台灣的雪莉桶 · Sherry casks in Scotland and Taiwan](https://fuonx2-debug.github.io/bottle-study/?track=whisky&view=duo&pair=mac.sherryoak)
- [兩地的黑皮諾 · Pinot Noir across regions](https://fuonx2-debug.github.io/bottle-study/?track=wine&view=duo&pair=bur.nz)

## 維護 · Maintenance

GitHub Pages serves the root of the main branch. This is a static website. For local testing, run `python3 -m http.server 8000` in the repository root and visit `http://localhost:8000/`.

- `courses.js` and `labels.js` contain lessons, label references and sources.
- `cellar.js` and `origins.js` contain the course bottles and regional notes.
- `world.json` contains the full catalogue, map coordinates, cocktail references and comparison questions. `answers.js` contains the bilingual explanations.
- `world.js`, `globe.js`, `land.js` and `world.css` power the library, maps and comparisons.
- `bottle.js` renders the two interactive bottles. The other bottles use product photography.
- `assets/` and `bottles/` contain the accompanying images, fonts, Three.js and third-party notices.

Bookmarks, progress and notes stay in local browser storage on the current site. Shared pair links do not include personal notes.

## 圖片與資料 · Credits

酒瓶照片用於識別系列，包裝可能因年份或市場而異。點選瓶身查看來源。風味描述只作學習參考。

Photography, labels and trademarks belong to their respective owners. Open a bottle or the label source panel for references. Third-party licence notices are in `assets/`.
