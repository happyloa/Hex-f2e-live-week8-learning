/** 搜尋課程：列表頁和搜尋框的建議共用同一套比對方式。 */
export const splitWords = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

export const matchesWords = (words: string[], keywords: string) =>
  words.every((word) => keywords.includes(word));

/** 還沒輸入或找不到時推薦的關鍵字，每個都找得到課程。 */
export const suggestedTerms = ["Python", "攝影", "鋼琴", "英文", "理財"];

/** /search.json 裡的一堂課 */
export interface SearchEntry {
  slug: string;
  title: string;
  label: string;
  image: string;
  keywords: string;
}
