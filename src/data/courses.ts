import type { CategoryId } from "./categories";

export interface Course {
  slug: string;
  title: string;
  category: CategoryId;
  topics: string[];
  /** src/assets/images/courses 裡的檔名 */
  image: string;
  teacher: string;
  price: number;
  original: number;
  students: number;
  rating: number;
  reviews: number;
  minutes: number;
  /** 上架年月，只用來排「最新課程」，畫面上不顯示 */
  published: string;
  summary: string;
  /** 卡片左上角的折扣標籤 */
  discount?: string;
  /** 卡片上的分類，預設為分類名稱 */
  badge?: string;
  /** 募資中的課程 */
  funding?: { topic: string; progress: number; days: number };
}

type Row = [
  slug: string,
  title: string,
  topics: string[],
  image: string,
  teacher: string,
  price: number,
  original: number,
  students: number,
  rating: number,
  reviews: number,
  minutes: number,
  published: string,
  summary: string,
  extra?: Pick<Course, "discount" | "badge" | "funding">,
];

/** 陣列順序就是程式分類「最高人氣」的排序：前四堂照設計稿，其餘依人數。 */
const programming: Row[] = [
  ["python-basics", "小白也會！從零開始學習 Python 程式設計", ["程式語言", "程式入門", "資料科學"], "python", "kelly-hsu", 2480, 3200, 420, 4, 333, 520, "2022-09", "從安裝環境開始，用十二個小練習學會變數、迴圈、函式與檔案處理。", { discount: "8 折" }],
  ["javascript-essentials", "全面掌握 JavaScript 開發技術", ["網頁開發", "網頁前端", "程式語言"], "javascript", "kelly-hsu", 2480, 3200, 420, 4, 333, 640, "2022-07", "從語法、DOM 操作到非同步處理，完成一個可以存檔的待辦清單。", { discount: "8 折" }],
  ["html-css-basics", "HTML & CSS 網頁設計基礎教程", ["網頁開發", "網頁前端", "程式入門"], "html-css", "kelly-hsu", 2480, 3200, 420, 4, 333, 480, "2022-04", "認識標籤與選取器，一步一步排出個人介紹頁。"],
  ["nodejs-backend", "更進一步！深入學習 Node.js 與後端開發", ["網頁開發", "網頁後端"], "nodejs", "kelly-hsu", 2480, 3200, 420, 4, 333, 710, "2022-11", "用 Node.js 建立 API，處理登入、檔案上傳與錯誤回應。"],
  ["html-css-website", "使用 HTML、CSS 開發一個網站", ["網頁開發", "網頁前端", "程式入門"], "html-css-website", "hexschool", 3375, 4500, 16390, 4.9, 13208, 928, "2021-10", "為你打造就算沒有程式基礎，也能夠逐步學習獲得網頁排版技巧的紮實觀念，六角學院的講師將協助你成就更好的自己！", { discount: "75 折" }],
  ["responsive-web-design", "一變應萬變：RWD 響應式網頁設計", ["網頁開發", "網頁前端"], "rwd", "hexschool", 1200, 1600, 8420, 4.8, 2140, 410, "2021-12", "學會斷點規劃、彈性圖片與格線，讓同一份版面適應手機到桌機。"],
  ["jquery-animation", "使用 jQuery 打造互動性網頁動畫效果", ["網頁開發", "網頁前端"], "jquery", "hexschool", 1200, 1600, 6310, 4.7, 1520, 360, "2021-06", "用 jQuery 製作選單、輪播與捲動效果，並理解事件的運作方式。"],
  ["vue-components", "Vue 元件化開發：打造課程後台", ["網頁開發", "網頁前端"], "javascript", "hexschool", 2980, 3800, 5180, 4.8, 1106, 690, "2022-08", "把畫面拆成元件，管理狀態與路由，完成一套課程管理後台。"],
  ["react-hooks", "React Hooks 實戰：從元件到狀態管理", ["網頁開發", "網頁前端"], "nodejs", "annie-lin", 2680, 3400, 398, 4.6, 214, 600, "2023-05", "搞懂 React 的重新渲染，學會拆分元件與共用邏輯。"],
  ["typescript-guide", "TypeScript 型別入門到應用", ["程式語言", "網頁前端"], "html-css-website", "annie-lin", 1980, 2600, 372, 4.7, 188, 430, "2023-07", "替既有的 JavaScript 專案加上型別，提早抓出錯誤。"],
  ["css-layout", "CSS 3 版面設計：Flex 與 Grid 一次學會", ["網頁開發", "網頁前端"], "rwd", "annie-lin", 1680, 2200, 366, 4.6, 175, 320, "2023-01", "用十個常見版型練習 Flex、Grid 與定位。"],
  ["sql-database", "SQL 資料庫設計與查詢實作", ["資料庫設計與開發", "網頁後端"], "python", "jenny-cooper", 2280, 2900, 351, 4.5, 162, 510, "2022-10", "從資料表規劃到多表查詢，建立一套訂單系統的資料庫。"],
  ["docker-deploy", "Docker 容器化部署入門", ["軟體開發工具", "網站架設"], "html-css-website", "jenny-cooper", 1880, 2400, 340, 4.5, 151, 350, "2023-04", "把應用程式包成容器，在自己的電腦與雲端跑出一樣的結果。"],
  ["git-workflow", "Git 版本控制與團隊協作", ["軟體開發工具", "程式入門"], "nodejs", "hexschool", 980, 1400, 336, 4.8, 420, 260, "2022-02", "學會提交、分支、合併與解衝突，跟上團隊的開發流程。"],
  ["flutter-app", "Flutter 跨平台 App 開發", ["行動版開發"], "python", "devon-lane", 2780, 3500, 322, 4.4, 138, 660, "2023-06", "一份程式碼同時產出 iOS 與 Android 的記帳 App。"],
  ["swift-ios", "Swift 與 SwiftUI：你的第一個 iOS App", ["行動版開發", "程式語言"], "jquery", "devon-lane", 2680, 3400, 310, 4.5, 126, 620, "2023-08", "用 SwiftUI 排出介面，串接天氣資料並上架測試版。"],
  ["kotlin-android", "Kotlin Android 開發實務", ["行動版開發", "程式語言"], "rwd", "devon-lane", 2680, 3400, 296, 4.4, 118, 610, "2023-03", "從 Kotlin 語法到畫面設計，做出一個待辦提醒 App。"],
  ["unity-2d-game", "Unity 2D 遊戲製作：完成你的第一款遊戲", ["遊戲開發"], "jquery", "johnny-khan", 2980, 3800, 288, 4.6, 204, 740, "2022-01", "製作角色、關卡與音效，完成一款可以分享給朋友玩的橫向捲軸遊戲。"],
  ["data-science-pandas", "Python 資料科學：用 Pandas 整理與分析", ["資料科學", "量化分析"], "python", "johnny-khan", 2580, 3300, 281, 4.7, 190, 560, "2023-02", "清理真實資料、找出趨勢，並畫出能放進報告的圖表。"],
  ["machine-learning", "機器學習入門：從線性迴歸到分類模型", ["人工智慧", "資料科學"], "html-css", "johnny-khan", 3280, 4200, 274, 4.6, 167, 780, "2023-09", "用 Python 建立預測模型，理解每個步驟背後的原因。"],
  ["quant-trading", "Python 量化分析：回測你的投資策略", ["量化分析", "資料科學"], "html-css-website", "johnny-khan", 3080, 3900, 262, 4.3, 121, 590, "2023-10", "取得歷史資料、撰寫策略並檢查回測結果的陷阱。"],
  ["web-security", "網站資訊安全：看懂攻擊，守住資料", ["資訊安全", "網頁後端"], "nodejs", "jenny-cooper", 2480, 3200, 255, 4.7, 143, 440, "2022-06", "示範常見漏洞的成因，學會檢查與修補自己的網站。"],
  ["playwright-testing", "Playwright 自動化測試：讓上線更安心", ["軟體測試", "軟體開發工具"], "javascript", "annie-lin", 1780, 2300, 243, 4.6, 98, 300, "2023-11", "替網站寫端對端測試，接上自動化流程。"],
  ["unit-testing", "單元測試與可測試的程式架構", ["軟體測試"], "jquery", "jenny-cooper", 1680, 2200, 231, 4.5, 87, 280, "2022-05", "從一支難以測試的函式開始，重構成好維護的程式。"],
  ["wordpress-site", "WordPress 架站：不寫程式也能經營網站", ["網站架設", "無程式碼開發"], "html-css", "devon-lane", 1480, 1900, 226, 4.4, 112, 310, "2022-03", "從網址、主機到佈景主題，架出自己的品牌網站。"],
  ["webflow-no-code", "Webflow 無程式碼網頁設計", ["無程式碼開發", "網頁開發"], "rwd", "annie-lin", 1880, 2400, 214, 4.5, 93, 340, "2022-12", "用視覺化工具排版、加上動態效果並發布網站。"],
];

const others: Partial<Record<CategoryId, Row[]>> = {
  humanities: [
    ["creative-writing", "創意寫作工坊：從靈感到出版的全過程", ["中文創作"], "creative-writing", "kelly-hsu", 2480, 3200, 420, 4, 333, 460, "2024-01", "從每天十分鐘的隨筆練習開始，寫完一篇完整的短篇故事。", { discount: "8 折", badge: "中文創作", funding: { topic: "創意寫作", progress: 81, days: 10 } }],
    ["english-essay", "英文寫作：寫出清楚有力的段落", ["英文寫作", "語言學習"], "javascript", "kelly-beck", 1980, 2600, 281, 4.8, 281, 380, "2023-01", "練習主題句、轉折與舉例，讓文章更好讀。", { badge: "英文寫作" }],
    ["english-speaking", "開口說英文：旅行與工作情境會話", ["語言學習"], "nodejs", "kelly-beck", 1580, 2200, 318, 4.7, 205, 330, "2024-02", "二十個日常情境，跟著錄音練習發音與語調。", { badge: "語言學習", funding: { topic: "語言學習", progress: 132, days: 14 } }],
  ],
  lifestyle: [
    ["vegetarian-kitchen", "健康廚房：營養均衡的素食料理指南", ["烹飪料理"], "vegetarian-kitchen", "xi-jie", 1680, 2980, 1397, 4.7, 206, 300, "2024-01", "三十道蔬食食譜，搭配一週採買與備料計畫。", { funding: { topic: "烹飪料理", progress: 281, days: 17 } }],
    ["home-bento", "週末備料：一次做好五天便當", ["烹飪料理"], "cooking", "xi-jie", 1280, 1880, 642, 4.6, 118, 210, "2024-02", "兩小時準備五份便當，學會保存與加熱的訣竅。", { funding: { topic: "烹飪料理", progress: 94, days: 6 } }],
    ["home-coffee", "在家沖一杯好咖啡", ["咖啡"], "vegetarian-kitchen", "xi-jie", 980, 1400, 512, 4.5, 97, 160, "2022-08", "認識豆子、水溫與研磨度，找到自己喜歡的味道。"],
  ],
  music: [
    ["music-production", "音樂製作入門：從零開始創作你的音樂", ["音樂製作"], "music-production", "k-dee", 2680, 3200, 420, 4.6, 148, 540, "2024-01", "用免費軟體編曲、錄音到混音，完成第一首作品。", { funding: { topic: "音樂製作", progress: 76, days: 9 } }],
    ["piano-for-adults", "給成人的鋼琴入門課，一小時教你彈奏上手！", ["樂器演奏"], "piano", "mr-robert", 1980, 2600, 1860, 4.6, 333, 420, "2021-11", "不需要看懂五線譜，從一首熟悉的歌開始學彈琴。"],
    ["guitar-band", "電吉他與樂團合奏基礎", ["樂器演奏"], "music-production", "k-lee", 2280, 2900, 1245, 4.8, 1245, 460, "2022-05", "練習節奏、和弦與常用音色，學會和其他樂手配合。"],
    ["songwriting", "詞曲創作：把日常寫成歌", ["詞曲創作"], "creative-writing", "k-lee", 1880, 2400, 736, 4.7, 312, 350, "2023-06", "從一句歌詞出發，練習旋律發展與歌曲結構。"],
  ],
  photography: [
    ["commercial-photography", "掌握商業攝影：打造你的專業攝影事業", ["商業攝影"], "commercial-photography", "mikeeee", 1980, 3200, 290, 4.6, 173, 390, "2023-12", "從布光、構圖到報價，拍出客戶能直接使用的商品照。", { funding: { topic: "藝術創作", progress: 98, days: 1 } }],
    ["mobile-photography", "手機攝影：隨手拍出有故事的照片", ["手機攝影"], "photography", "mikeeee", 1280, 1800, 864, 4.5, 142, 240, "2022-10", "認識光線與構圖，用手機完成一組主題照片。"],
    ["video-editing", "影片剪輯：從素材整理到成片", ["影片剪輯", "後製調色"], "photography", "mikeeee", 1880, 2400, 615, 4.5, 131, 410, "2023-05", "練習節奏、轉場與上字幕，剪出三分鐘的旅行短片。"],
  ],
  data: [
    ["spreadsheet-analysis", "試算表數據分析：三步驟做出決策報表", ["試算表", "商業分析"], "python", "johnny-khan", 1580, 2100, 903, 4.6, 224, 280, "2024-02", "用樞紐分析與圖表，把銷售資料整理成一頁報表。", { funding: { topic: "數據分析", progress: 118, days: 12 } }],
    ["data-visualization", "資料視覺化：讓數字自己說故事", ["資料視覺化"], "javascript", "johnny-khan", 1880, 2400, 548, 4.6, 136, 310, "2023-08", "選對圖表、控制顏色與標註，讓人三秒看懂重點。"],
    ["business-metrics", "商業分析指標：從流量到留存", ["商業分析"], "nodejs", "kelly-hsu", 1680, 2200, 431, 4.4, 102, 260, "2023-03", "定義指標、拆解問題，學會判斷數字變化的原因。"],
  ],
  art: [
    ["digital-illustration", "電繪插畫：畫出自己的角色", ["插畫"], "creative-writing", "kelly-hsu", 2180, 2800, 772, 4.6, 187, 430, "2024-01", "從草稿、線稿到上色，完成一張角色插畫。", { funding: { topic: "藝術創作", progress: 87, days: 5 } }],
    ["graphic-design", "平面設計基礎：字體、配色與排版", ["平面設計"], "javascript", "kelly-hsu", 1980, 2600, 693, 4.5, 154, 370, "2022-07", "練習海報與名片，建立判斷版面好壞的標準。"],
    ["ui-design", "介面設計實作：從線框圖到設計規範", ["介面設計"], "html-css", "annie-lin", 2480, 3200, 584, 4.7, 176, 450, "2023-09", "用 Figma 建立元件與樣式，交付工程師看得懂的設計稿。"],
  ],
  marketing: [
    ["social-media", "社群經營：三個月養出忠實讀者", ["社群經營"], "nodejs", "kelly-hsu", 1680, 2200, 1042, 4.5, 231, 290, "2022-04", "規劃內容主題與發文節奏，學會看懂後台數據。"],
    ["ads-campaign", "廣告投放入門：小預算也能測出方向", ["廣告投放"], "javascript", "devon-lane", 2080, 2700, 617, 4.4, 143, 330, "2023-07", "設定受眾、素材與預算，讀懂成效報表再調整。"],
    ["content-marketing", "內容行銷：寫出客戶想看的文章", ["內容行銷"], "creative-writing", "kelly-hsu", 1580, 2100, 588, 4.6, 129, 270, "2022-12", "從關鍵字與讀者問題出發，建立一季的內容計畫。"],
  ],
  finance: [
    ["personal-finance", "理財入門：從記帳到第一筆投資", ["理財入門"], "python", "kelly-hsu", 1280, 1800, 1318, 4.6, 302, 240, "2021-09", "整理收支與緊急預備金，認識常見的投資工具。"],
    ["financial-statements", "看懂財報：用三張表認識一家公司", ["財報閱讀"], "rwd", "johnny-khan", 1880, 2400, 702, 4.5, 165, 320, "2022-11", "拆解損益、資產負債與現金流量，練習比較同業。"],
    ["asset-allocation", "資產配置：分散風險的長期計畫", ["資產配置"], "jquery", "johnny-khan", 1780, 2300, 526, 4.4, 118, 280, "2023-04", "認識風險承受度與再平衡，寫下自己的投資計畫。"],
  ],
  growth: [
    ["habit-building", "習慣養成：每天進步一點點", ["習慣養成"], "creative-writing", "kelly-hsu", 980, 1400, 1486, 4.7, 356, 180, "2021-12", "用最小的行動開始，設計提醒與紀錄方式。"],
    ["emotion-management", "情緒管理：和壓力好好相處", ["情緒管理"], "javascript", "kelly-hsu", 1180, 1600, 921, 4.6, 214, 200, "2022-09", "辨認情緒來源，練習表達需求與設定界線。"],
    ["mindfulness", "正念練習：十分鐘安定下來", ["正念練習"], "creative-writing", "kelly-hsu", 880, 1200, 768, 4.5, 163, 150, "2023-10", "二十段語音引導，學會把注意力帶回當下。"],
  ],
  career: [
    ["presentation-skills", "簡報表達：十分鐘說服你的聽眾", ["簡報表達"], "nodejs", "kelly-beck", 1580, 2100, 1127, 4.7, 268, 260, "2022-02", "從架構、投影片到台風，完成一份十分鐘的提案。"],
    ["project-management", "專案管理：讓團隊準時交付", ["專案管理"], "python", "jenny-cooper", 1980, 2600, 689, 4.5, 157, 340, "2022-06", "拆解任務、估時與追蹤進度，處理臨時變更。"],
    ["career-planning", "職涯規劃：履歷、面試到轉職", ["職涯規劃"], "html-css", "hexschool", 1380, 1900, 954, 4.6, 243, 230, "2023-02", "盤點經歷、改寫履歷並模擬面試，準備下一份工作。"],
  ],
};

const toCourse =
  (category: CategoryId) =>
  ([slug, title, topics, image, teacher, price, original, students, rating, reviews, minutes, published, summary, extra]: Row): Course => ({
    slug, title, category, topics, image, teacher, price, original, students, rating, reviews, minutes, published, summary, ...extra,
  });

export const byStudents = (a: Course, b: Course) => b.students - a.students;

export const courses: Course[] = [
  ...programming.map(toCourse("programming")),
  ...Object.entries(others).flatMap(([category, rows]) =>
    rows.map(toCourse(category as CategoryId)).sort(byStudents),
  ),
];

export function getCourse(slug: string): Course {
  const course = courses.find((item) => item.slug === slug);
  if (!course) throw new Error(`找不到課程：${slug}`);
  return course;
}

export const pickCourses = (...slugs: string[]) => slugs.map(getCourse);
export const fundingCourses = [
  ...pickCourses("creative-writing", "vegetarian-kitchen", "music-production", "commercial-photography"),
  ...courses.filter(
    (course) =>
      course.funding &&
      !["creative-writing", "vegetarian-kitchen", "music-production", "commercial-photography"].includes(course.slug),
  ),
];
/** 設計稿「熱銷課程」與會員頁共用的四堂課 */
export const featuredSlugs = ["python-basics", "javascript-essentials", "html-css-basics", "nodejs-backend"];
