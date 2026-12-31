import { getTeacher } from "../teachers";
import { chapter } from "./chapters";
import { questions } from "./html-css-questions";
import type { CourseContent } from "./types";

/** 設計稿的課程：使用 HTML、CSS 開發一個網站 */
export const htmlCssWebsite: CourseContent = {
  topic: "網頁前端",
  tags: ["程式開發", "小白友善", "網站設計"],
  cover: "cover",
  stats: {
    duration: "3 時 25 分",
    units: "16 個單元，4 個課後學習作業",
    ranking: "前端開發類別排名第一名",
    topRanked: true,
  },
  intro: [
    {
      image: {
        name: "path",
        alt: "學習途徑第一步：從 HTML/CSS 開始，接著學 jQuery、RWD 與 Bootstrap",
      },
      heading: "入門前端網頁設計從這裡開始，跨出你的第一步！",
      text: "如果你也想要踏入前端的世界，歡迎你來到 Hahow 與六角學院合作的「前端網頁設計」課程組合，透過一系列前端語言的基礎課程，循序漸進的帶你進入網頁開發的世界。\n而這裡——就是你的第一步！",
    },
    {
      image: { name: "html-css", alt: "HTML、CSS" },
      heading: "網頁前端的入門磚，讓我們先從學習 HTML & CSS 開始！",
      text: "如果你還沒有程式基礎背景，HTML、CSS 便是作為網頁開發的起始點。從 HTML、 CSS 入門學習會是個好主意，這裡的學習曲線不會那麼的陡峭，網頁開發的基礎知識正式從這裡開始！",
    },
  ],
  totals: "18 章 142 單元｜總時長 928 分鐘",
  chapters: [
    {
      title: "課前說明",
      count: 4,
      length: "少於 1 分鐘",
      units: [
        { title: "課程說明", duration: "00:10", kind: "video", trial: true },
        { title: "課程最終任務說明", duration: "00:10", kind: "video" },
        { title: "課程說明", duration: "00:10", kind: "video" },
        { title: "Hahow 學生如何在六角平台檢視問題", duration: "00:10", kind: "video" },
        { title: "課業作業", duration: "00:10", kind: "homework" },
      ],
    },
    chapter("2020 VS Code 網頁編輯器、HTML 基礎教學", "安裝 VS Code|介面與常用快捷鍵|推薦安裝的擴充套件|建立第一個 HTML 檔案|HTML 的基本結構|標題與段落|連結與錨點|圖片與替代文字|清單|區塊與行內元素|語意標籤|註解與縮排|用開發人員工具檢查|常見錯誤排解|章節作業", 25),
    chapter("2020 CSS 常用語法", "載入 CSS 的三種方式|選取器|文字與字型|顏色與背景|寬高與單位|邊框與圓角|權重與繼承|整理你的樣式表|章節作業", 37),
    chapter("2020 使用 CSS 變更 HTML 標籤特性", "認識盒模型|內距與外距|外距合併|box-sizing|display 的差別|行內區塊排版|把清單變成選單|把連結變成按鈕|圖片與文字對齊|相對定位與絕對定位|固定定位|CSS Reset|章節作業", 52),
    chapter("Flex 網頁排版技巧", "為什麼要用 Flex|外容器與內元件|主軸與交錯軸|justify-content|align-items|flex-wrap 換行|align-content|flex-grow 與 flex-shrink|flex-basis|用 order 調整順序|巢狀排版|實作導覽列|章節作業", 26),
    chapter("Flex 精神時光屋", "暖身：兩欄版型|三欄版型|等高卡片|圖文交錯|頁尾貼齊底部|垂直置中|綜合挑戰|章節作業", 75, "1 小時 15 分鐘"),
    chapter("章節說明", "接下來的學習方式", 1, "少於 1 分鐘"),
    chapter("網頁排版技巧 Part II", "容器與最大寬度|格線的概念|主視覺區塊|卡片列表|側欄版型|統一間距|章節作業", 24),
    chapter("切圖技巧", "看懂設計稿|量測尺寸與間距|匯出圖片|選擇圖片格式|SVG 圖示|載入網頁字型|背景圖的裁切|合併小圖示|處理高解析度螢幕|對照設計稿檢查|實作一個區塊|章節作業", 35),
    chapter("表格與表單設計技巧", "表格結構|表格樣式|合併儲存格|表單元素|輸入框樣式|單選與多選|下拉選單|表單驗證屬性|實作聯絡表單|章節作業", 30),
    chapter("CSS3 技巧", "陰影與漸層|過場效果|變形|影格動畫|章節作業", 23),
    chapter("最後，讓你的網頁變得更專業", "網站圖示|頁面標題與描述|社群分享預覽|檔案與資料夾命名|共用樣式|瀏覽器相容性|壓縮圖片|無障礙檢查|上線前的檢查清單|章節作業", 18, "少於 18 分鐘"),
    chapter("開發多頁式網站實戰講解", "規劃網站地圖|共用頁首與頁尾|製作首頁|製作內頁|部署到 GitHub Pages|章節作業", 8),
    chapter("接下來，你還可以學什麼？", "JavaScript 與互動|響應式設計|前端學習路線", 1, "少於 1 分鐘"),
    chapter("網頁編輯器、HTML 基礎教學（舊章節）", "安裝編輯器|HTML 標籤介紹|練習：自我介紹頁|常見問題", 72, "1 小時 12 分鐘"),
    chapter("CSS 常用語法（舊章節）", "CSS 語法|選取器與權重|文字樣式|背景與邊框|練習：名片|章節作業", 16),
    chapter("2020 使用 CSS 變更 HTML 標籤特性", "複習盒模型|內距與外距|行內與區塊|按鈕樣式|選單樣式|圖片處理|練習：商品卡片|章節作業", 12),
    chapter("網頁排版技巧 Part I（舊章節）", "浮動排版|清除浮動|兩欄版型|定位練習|圖層順序|練習：部落格版型|章節作業", 7),
  ],
  questions,
  teacher: {
    headline: "高雄最大線上程式開發學習單位",
    about: "打破線上課程售後不理，我們在線上等你！帶你學到會的線上課程。",
    // 設計稿在這一頁的名稱後面沒有空格
    bio: getTeacher("hexschool").bio.map((text) => text.replace("六角學院 是", "六角學院是")),
    stats: ["2 堂課程", "1,567 個學生", "1,034 則評論"],
  },
  collapsedIntro: true,
  showRelated: false,
  heights: { units: 112.5, teacher: 27.9375, questions: 116.4375 },
};
