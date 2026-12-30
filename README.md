# Learning 線上課程

六角學院切版直播班第八週作業。Learning 是線上課程網站的示範作品，可以依分類找課程、認識講師，並走完購物車、登入、結帳到完成訂購的流程。

[線上展示](https://hex-f2e-live-week8-learning.piafyoyo06.workers.dev/) · [Figma 設計稿](https://www.figma.com/design/Dw2s5UO0VnMz587q1k1ytp/) · [課程素材](https://github.com/hexschool/2022-web-layout-training/tree/main/week8-learning) · [UI Kit](https://hex-f2e-live-week8-learning.piafyoyo06.workers.dev/ui-kit/)

## 功能特色

- 從頁首的探索選單或搜尋框找課程。列表可以篩選主題、排序和換頁，條件會記在網址，重新整理或分享都會保留。
- 課程介紹頁可以試看、收藏、看大綱與評價，也能在問答區提問。
- 購物車可以勾選要結帳的課程，手機的金額明細收在畫面下方，點開才展開。
- 結帳支援信用卡一次付清與分期、LINE Pay、街口支付、ATM 轉帳和超商付款，表單會依付款方式與發票類型切換欄位。
- 登入後可以查看我的課程、收藏、作品成果、訂單記錄、個人檔案和通知。
- 主視覺左右滑動並自動輪播，手機可以直接用手指拖曳。課程列按箭頭或圓點也會滑動。
- 花朵裝飾緩慢擺動，區塊捲動到畫面時淡入，換頁有過場。
- 下拉選單、搜尋框、勾選框、開關和錯誤提示都是自己設計的樣式，可以用鍵盤操作。
- 捲軸和文字反白配合網站的藍色。

## 使用技術

| 項目 | 使用 |
| --- | --- |
| 框架 | Astro 7，建置為靜態網頁 |
| 互動元件 | Svelte 5，只用在購物車、結帳、登入、問答等需要狀態的區塊 |
| 樣式 | Tailwind CSS 4 |
| 語言 | TypeScript 6 |
| 字型 | 自行提供 Poppins，以及只包含網站用字的 Noto Sans TC |
| 部署 | Cloudflare Workers Static Assets，以 Wrangler 4 部署。找不到的網址由一支小 Worker 回應 |
| 型別檢查 | `@astrojs/check` 與 `svelte-check` |

## 頁面與流程

| 路由 | 內容 |
| --- | --- |
| `/` | 首頁：主視覺、募資課程、熱銷課程、課程分類與講師 |
| `/category/programming/` | 程式課程列表。其他分類共用同一個版型，內容為設計稿外補做 |
| `/courses/html-css-website/` | 課程介紹。其他課程的內容為設計稿外補做 |
| `/teachers/hexschool/` | 講師介紹。其他講師的內容為設計稿外補做 |
| `/cart/` | 購物車，刪光課程後會顯示空購物車 |
| `/checkout/`、`/checkout/complete/` | 結帳與完成訂購 |
| `/login/`、`/register/` | 登入與註冊 |
| `/account/` | 我的課程 |
| `/account/favorites/`、`works/`、`orders/`、`profile/`、`settings/` | 收藏、作品成果、訂單記錄、個人檔案與帳號設定（設計稿外補做） |
| `/courses/`、`/teachers/`、`/funding/` | 所有課程、所有講師與募資課程（設計稿外補做） |
| `/notifications/`、`/forgot-password/` | 通知與忘記密碼（設計稿外補做） |
| `/faq/`、`/about/`、`/privacy/`、`/terms/` | 頁尾連結的四個頁面（設計稿外補做） |
| `/ui-kit/` | 色彩、字級、圓角、陰影、元件與圖示（設計稿外補做） |
| 其他網址 | 404 頁（設計稿外補做） |

建議的試用順序：首頁 → 程式課程列表 → 課程介紹 → 加入購物車 → 登入 → 結帳 → 完成訂購 → 訂單記錄。登入時輸入任何格式正確的信箱和 8 個字以上的密碼即可，不要使用真實的密碼。

## 本機開發

Node.js 版本記錄在 `.nvmrc`，可用的範圍請看 `package.json` 的 `engines`。

```sh
npm ci
npm run dev
```

| 指令 | 作用 |
| --- | --- |
| `npm ci` | 依 `package-lock.json` 安裝套件 |
| `npm run dev` | 啟動開發伺服器 |
| `npm run check` | 檢查型別 |
| `npm run font:check` | 檢查字型檔是否包含網站用到的所有文字 |
| `npm run build` | 建置到 `dist/` |
| `npm run verify` | 依序檢查型別、字型和建置 |
| `npm test` | 用 Playwright 測試建置結果，需先建置，並安裝 Chrome |
| `npm run preview` | 在本機預覽建置結果，需先建置 |

GitHub Actions 會執行 `npm run verify` 和 `npm test`。Workers Builds 部署前只執行 `npm run verify`，不會等測試結果。

### 流程測試

`tests/` 涵蓋購買流程、登入與會員功能、課程列表、課程介紹、選單和輪播，分成桌機與手機兩組。測試時會在本機啟動 Worker，也可以用 `BASE_URL` 指定已部署的網址：

```sh
BASE_URL=https://hex-f2e-live-week8-learning.piafyoyo06.workers.dev npm test
```

### 新增文字後更新字型

Noto Sans TC 只保留網站用到的字，並分成四份：首頁用到的字、至少四頁用到的字、購物車與結帳等介面頁才有的字，以及其餘的字。每份再依一般和粗體分成兩個檔案，畫面出現那些字時才下載。改了文案而 `font:check` 沒通過時，執行下面的指令。它會從 Google Fonts 的 GitHub 下載原始字型，再重新產生字型檔。

粗體的中文筆畫是 700，和設計稿一致。價格的粗體是 600，另外放在 `price-600.woff2`。

```sh
npm run font:subset
```

## 專案結構

| 路徑 | 內容 |
| --- | --- |
| `src/pages/` | 各路由的頁面 |
| `src/layouts/` | 全站、登入註冊、會員中心與文章的版型 |
| `src/components/` | Astro 元件，分為 `layout`、`home`、`course` 和 `ui`。課程介紹頁的各區塊在 `course/detail/` |
| `src/islands/` | 需要在瀏覽器執行的 Svelte 元件，結帳頁的在 `checkout/` |
| `src/data/` | 課程、講師、分類、常見問題與圖示的資料。設計稿那堂課的內容在 `course-content/html-css-website.ts` |
| `src/lib/` | 網址、金額格式、表單檢查與 localStorage 狀態 |
| `src/scripts/` | 選單、輪播、列表篩選與進場動畫，導覽列的在 `header/` |
| `src/styles/` | 設計變數、字型與共用元件樣式 |
| `src/assets/` | 課程素材與字型 |
| `tests/` | Playwright 流程測試 |
| `worker/index.ts` | 找不到檔案時回應 404 頁，並禁止快取 |
| `public/_headers` | 靜態資源的快取設定 |

## 設計與實作說明

### 設計變數

顏色、字級、圓角和陰影集中在 `global.css` 的 `@theme`，名稱對應 Figma 的 Design System，可以在 UI Kit 頁查看。設計稿提供桌機和手機兩種寬度，中間的寬度依內容調整欄數。

### 與設計稿的差異

- 購物車圖示的數字在設計稿固定為 2，實作時顯示購物車裡的課程數。
- 課程列表的筆數和頁數依實際資料計算，設計稿寫 520 筆、10 頁。
- HTML 與 CSS 課程的問答補到設計稿的 10 頁，第一頁是設計稿的內容，其餘是示範資料。
- HTML 與 CSS 課程在設計稿的購物車是 NT$1,200，在課程介紹是 NT$3,375，統一使用 NT$3,375。
- 設計稿的募資進度寫 81%，進度條卻畫到約 96%，實作時依數字顯示。
- 手機結帳頁的步驟文字改成目前所在的「訂單資訊」。
- 手機選單的角落加了搜尋和關閉圖示，點搜尋才會展開欄位。設計稿沒有這兩個功能。
- 手機登入頁和註冊頁的標誌平常不顯示，用鍵盤操作時才會出現。
- 填寫卡片欄位時會出現提醒，請使用者不要輸入真實的卡號。
- 結帳頁填寫前和填寫後的兩張設計稿，區塊間距差了約 8px，實作以填寫前的為準。
- 熱門標籤和募資主題的表情圖示照設計稿重畫成向量圖，在各種裝置上看起來都一樣，細節比原本的 Apple 圖案簡單。
- 中文使用台灣字形的 Noto Sans TC，設計稿有些字的筆畫寫法不同，例如言字旁的第一筆。
- 手機的首頁主視覺、課程封面、創意寫作與商業攝影的募資卡片，以及講師列表的四位講師，設計稿顯示的範圍超出提供的素材，改用從設計稿截下的圖片。解析度受截圖限制，會比原始素材稍微模糊。
- 六角學院標誌的素材只有 48px，放大會模糊，改用向量重畫。
- 部分講師只有小頭像素材，在講師頁以接近原本的大小顯示。
- 標籤與輔助文字沿用設計稿的配色，部分文字的對比度低於 WCAG AA。

### 示範資料的限制

- 沒有後端。登入不會驗證帳號，密碼不會儲存。第三方登入按鈕也只是示範，不會連到 Google、Facebook 或 Apple。
- 付款不會扣款，請勿輸入真實的卡號。卡號不會儲存。
- 購物車、收藏、訂單、提問和登入狀態存在瀏覽器的 localStorage，可以在帳號設定清除。
- 忘記密碼不會寄信。

### 載入效能

- 手機的首頁、課程列表和課程介紹，以及桌機的首頁、課程列表的分類區塊與各頁頁尾，畫面外的區塊用 `content-visibility` 延後排版，捲到附近才計算。預留的高度，手機寫在 `--height`，桌機寫在 `--height-lg`，調整版面後要一起更新。
- 每頁一開始就看得到的主要圖片優先下載，手機另有較小的圖片。首頁主視覺的第二、三張圖片在頁面載入後才下載。
- 課程頁的問答元件捲到附近才載入。

### 動態效果

系統設定為「減少動態效果」時，動畫、換頁過場和自動輪播都會停用。

### 套件版本

- TypeScript 停在 6。`@astrojs/check` 還不支援 TypeScript 7。
- `package.json` 的 `overrides` 將 SVGO 使用的 `css-select` 與 `css-what` 換成已修復漏洞的版本。移除前請先確認 `npm audit` 沒有回報漏洞。

## 部署

GitHub Actions 會驗證推送到 `main` 的提交，以及以 `main` 為目標的 Pull Request。推送 `main` 後，Cloudflare Workers Builds 也會執行 `npm run verify` 並部署。需要手動部署時，先執行 `npm run build`，再執行 `npm run deploy`，這個指令需要登入 Cloudflare。
