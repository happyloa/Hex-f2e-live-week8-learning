/** 會員頁的示範資料 */

/** 已完成的課程；其他買過的課程算上課中，還在募資的等開課。 */
export const finishedSlugs = ["html-css-basics"];

export const works: { id: string; title: string; course: string; image: string; date: string; note: string }[] = [
  { id: "portfolio", title: "個人作品集首頁", course: "html-css-basics", image: "html-css", date: "2023-12-02", note: "第一次自己排完一整頁，手機版花最多時間。" },
  { id: "expense", title: "記帳小程式", course: "python-basics", image: "python", date: "2024-01-18", note: "可以依月份加總，資料存成 CSV。" },
  { id: "todo", title: "會記住內容的待辦清單", course: "javascript-essentials", image: "javascript", date: "2024-02-09", note: "重新整理後資料還在，也能拖曳排序。" },
  { id: "api", title: "讀書會報名 API", course: "nodejs-backend", image: "nodejs", date: "2024-03-21", note: "加上名額檢查，額滿時回傳清楚的錯誤訊息。" },
  { id: "menu", title: "咖啡店菜單", course: "html-css-basics", image: "html-css-website", date: "2023-12-16", note: "用格線排兩欄，價格對齊右邊。" },
];
