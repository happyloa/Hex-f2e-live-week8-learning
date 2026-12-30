import { getTeacher } from "../teachers";
import { chapter } from "./chapters";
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
    chapter("2020 VS Code 網頁編輯器、HTML 基礎教學", 15, 25),
    chapter("2020 CSS 常用語法", 9, 37),
    chapter("2020 使用 CSS 變更 HTML 標籤特性", 13, 52),
    chapter("Flex 網頁排版技巧", 13, 26),
    chapter("Flex 精神時光屋", 8, 75, "1 小時 15 分鐘"),
    chapter("章節說明", 1, 1, "少於 1 分鐘"),
    chapter("網頁排版技巧 Part II", 7, 24),
    chapter("切圖技巧", 12, 35),
    chapter("表格與表單設計技巧", 10, 30),
    chapter("CSS3 技巧", 5, 23),
    chapter("最後，讓你的網頁變得更專業", 10, 18, "少於 18 分鐘"),
    chapter("開發多頁式網站實戰講解", 6, 8),
    chapter("接下來，你還可以學什麼？", 3, 1, "少於 1 分鐘"),
    chapter("網頁編輯器、HTML 基礎教學（舊章節）", 4, 72, "1 小時 12 分鐘"),
    chapter("CSS 常用語法（舊章節）", 6, 16),
    chapter("2020 使用 CSS 變更 HTML 標籤特性", 8, 12),
    chapter("網頁排版技巧 Part I（舊章節）", 7, 7),
  ],
  questions: [
    {
      id: "brian",
      author: "Brian",
      avatar: "brian",
      date: "2024-01-30",
      text: "老師您好，想問您:\n1. 課程是用MAC作業系統，只使用Windows作業系統的同學會有學習上的問題嗎~\n2. 此課程在Udemy、好好學校、六角學院購買會有什麼不一樣嗎~",
      reply: {
        author: "六角學院",
        date: "2024-01-31",
        text: "嗨嗨 Brian\n我是六角學院助教 Bingbingboom\n\n關於同學的問題：\n1. 使用 Windows 系統是可以的，沒有問題哩\n2. 課程內容都是相同的哦 ～\n\n若有問題歡迎再次發問 :D",
      },
    },
    {
      id: "sandy",
      author: "Sandy",
      avatar: "sandy",
      date: "2023-12-29",
      text: "您好，這個課程跟六角網站上的課程是一樣的嗎?",
      reply: {
        author: "六角學院",
        date: "2024-01-31",
        text: "嗨嗨 Sandy\n我是六角學院助教 Bingbingboom\n\n對的，這部分因為字幕問題還沒有更新\n後續等字幕用好了就會更新哩！\n\n若有問題歡迎再次發問 :D",
      },
    },
    {
      id: "tim",
      author: "Tim",
      avatar: "tim",
      largeAvatar: true,
      date: "2024-01-30",
      text: "助教你好，我本身是一位插畫家，想轉往數位的方向發展。目前想做兩種網站，一個是類似這種的簡易landing page，用來介紹我的插畫品牌以及作品或故事等等：https://glory.taipei/#articleSection1\n另一個是數位繪本的形式，像是這個網站，可以利用滑鼠的點擊、拖曳、hold等功能跟網頁做互動：\nhttps://2019.makemepulse.com/\n請問這堂課學完試可以製作這兩種網頁的嗎？",
      reply: {
        author: "六角學院",
        date: "2024-01-31",
        text: "嗨嗨 Tim\n我是六角學院助教 Bingbingboom\n\n若是第一種單純呈現圖片、文字、靜態的樣式排版學習完 HTML/CSS 課程是可以成功製作出來的\n若是想要製作互動功能、滾動視差、動畫效果會建議再深入學習 jQuery、Javascript 相關的課程，瞭解如何使用程式讓使用者與網頁中的元素做互動哦\n\n若有問題歡迎再次發問 :D",
      },
    },
    {
      id: "wei",
      author: "Wei",
      date: "2023-12-18",
      text: "請問課程影片可以重複觀看嗎？有沒有觀看期限？",
      reply: {
        author: "六角學院",
        date: "2023-12-19",
        text: "嗨嗨 Wei\n購買後可以不限次數觀看，也沒有期限，可以依照自己的步調學習。",
      },
    },
    {
      id: "momo",
      author: "Momo",
      date: "2023-12-10",
      text: "完全沒碰過程式，平常只用過文書軟體，這樣跟得上嗎？",
      reply: {
        author: "六角學院",
        date: "2023-12-11",
        text: "嗨嗨 Momo\n課程從安裝編輯器開始教，沒有程式經驗也可以。每章都有作業，建議看完影片後自己做一次。",
      },
    },
    {
      id: "leo",
      author: "Leo",
      date: "2023-11-27",
      text: "想請問作業會有人批改嗎？",
      reply: {
        author: "六角學院",
        date: "2023-11-28",
        text: "嗨嗨 Leo\n作業可以貼到課程討論區，助教會在工作日回覆。",
      },
    },
    {
      id: "ivy",
      author: "Ivy",
      date: "2023-11-15",
      text: "請問舊章節還需要看嗎？",
      reply: {
        author: "六角學院",
        date: "2023-11-16",
        text: "嗨嗨 Ivy\n建議直接看 2020 的新章節，舊章節保留給先前購買的同學參考。",
      },
    },
  ],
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
