# 瓶讀 Bottle Study

[打開網站 · Open the site](https://fuonx2-debug.github.io/bottle-study/)

透過真實酒標、產地對照與練習，學習威士忌和紅酒。可在繁體中文與英文之間切換。

Explore whisky and red wine through real labels, regional comparisons, guided pairs and quizzes. Switch between Traditional Chinese and English at any time.

## 開始學習 · Start exploring

- [八個威士忌產地 · Whisky regions](https://fuonx2-debug.github.io/bottle-study/?track=whisky&view=regions)
- [十個紅酒產區 · Red wine regions](https://fuonx2-debug.github.io/bottle-study/?track=wine&view=regions)
- [蘇格蘭與台灣的雪莉桶 · Sherry casks in Scotland and Taiwan](https://fuonx2-debug.github.io/bottle-study/?track=whisky&view=duo&pair=mac.sherryoak)
- [兩地的黑皮諾 · Pinot Noir across regions](https://fuonx2-debug.github.io/bottle-study/?track=wine&view=duo&pair=bur.nz)

## 維護 · Maintenance

GitHub Pages serves the root of the main branch. This is a static website. For local testing, run `python3 -m http.server 8000` in the repository root and visit `http://localhost:8000/`.

- `courses.js` and `labels.js` contain lessons, label references and sources.
- `cellar.js` and `origins.js` contain the bottle catalogue, regional notes and guided comparisons.
- `bottle.js` renders the two interactive bottles. The other bottles use product photography.
- `assets/` and `bottles/` contain the accompanying images, fonts, Three.js and third-party notices.

Progress and notes stay in local browser storage on the current site. Shared pair links do not include personal notes.

## 圖片與資料 · Credits

酒瓶照片用於識別系列，包裝可能因年份或市場而異。點選瓶身查看來源。風味描述只作學習參考。

Photography, labels and trademarks belong to their respective owners. Open a bottle or the label source panel for references. Third-party licence notices are in `assets/`.
