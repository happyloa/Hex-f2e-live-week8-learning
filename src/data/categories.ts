import type { IconName } from "./icons";

export interface Category {
  id: string;
  /** 導覽選單用的短名稱 */
  name: string;
  /** 課程卡片與搜尋結果用的分類名稱 */
  label: string;
  topics: string[];
  /** 導覽選單優先列出的主題與順序，其餘接在後面 */
  menu?: string[];
  /** 列表頁「熱門主題」，數字為設計稿的示範值 */
  popular?: { name: string; count: number }[];
}

export const categories = [
  {
    id: "music",
    name: "音樂",
    label: "音樂創作",
    topics: ["音樂製作", "樂器演奏", "詞曲創作", "歌唱技巧"],
  },
  {
    id: "photography",
    name: "攝影",
    label: "拍攝剪輯",
    topics: ["商業攝影", "影片剪輯", "手機攝影", "後製調色"],
  },
  {
    id: "programming",
    name: "程式",
    label: "程式開發",
    topics: [
      "網頁開發",
      "資料科學",
      "行動版開發",
      "程式語言",
      "遊戲開發",
      "資料庫設計與開發",
      "軟體測試",
      "軟體開發工具",
      "無程式碼開發",
      "程式入門",
      "網頁前端",
      "網頁後端",
      "網站架設",
      "資訊安全",
      "人工智慧",
      "量化分析",
    ],
    menu: [
      "程式入門",
      "網頁前端",
      "網頁後端",
      "網站架設",
      "資訊安全",
      "程式語言",
      "遊戲開發",
      "資料科學",
      "人工智慧",
      "量化分析",
    ],
    popular: [
      { name: "HTML 5", count: 2103 },
      { name: "Javascript", count: 891 },
      { name: "Python", count: 1384 },
      { name: "CSS 3", count: 240 },
      { name: "Node.js", count: 652 },
      { name: "SQL", count: 417 },
      { name: "React", count: 536 },
      { name: "Vue", count: 428 },
      { name: "TypeScript", count: 312 },
      { name: "Git", count: 268 },
      { name: "Flutter", count: 197 },
      { name: "Swift", count: 183 },
      { name: "Kotlin", count: 156 },
      { name: "Unity", count: 224 },
      { name: "Docker", count: 131 },
      { name: "WordPress", count: 305 },
      { name: "Webflow", count: 94 },
      { name: "Playwright", count: 72 },
    ],
  },
  {
    id: "data",
    name: "數據",
    label: "數據分析",
    topics: ["試算表", "資料視覺化", "商業分析"],
  },
  {
    id: "art",
    name: "藝術",
    label: "藝術設計",
    topics: ["插畫", "平面設計", "介面設計"],
  },
  {
    id: "humanities",
    name: "人文",
    label: "人文語言",
    topics: ["中文創作", "英文寫作", "語言學習"],
  },
  {
    id: "marketing",
    name: "行銷",
    label: "網路行銷",
    topics: ["社群經營", "廣告投放", "內容行銷"],
  },
  {
    id: "finance",
    name: "投資理財",
    label: "投資理財",
    topics: ["理財入門", "財報閱讀", "資產配置"],
  },
  {
    id: "growth",
    name: "心靈成長",
    label: "自我成長",
    topics: ["習慣養成", "情緒管理", "正念練習"],
  },
  {
    id: "career",
    name: "職場技能",
    label: "職場技能",
    topics: ["簡報表達", "專案管理", "職涯規劃"],
  },
  {
    id: "lifestyle",
    name: "生活品味",
    label: "生活品味",
    topics: ["烹飪料理", "咖啡", "居家收納"],
  },
] as const satisfies Category[];

export type CategoryId = (typeof categories)[number]["id"];

export function getCategory(id: string): Category {
  const category = categories.find((item) => item.id === id);
  if (!category) throw new Error(`找不到分類：${id}`);
  return category;
}

/** 首頁與列表頁共用的分類面板，課程數為設計稿的示範值。 */
export const categoryTiles: {
  id: CategoryId;
  label: string;
  count: number;
  icon: IconName;
  color: string;
}[] = [
  { id: "marketing", label: "網路行銷", count: 342, icon: "megaphone", color: "#ff9a51" },
  { id: "photography", label: "拍攝剪輯", count: 563, icon: "camera", color: "#5c5c5c" },
  { id: "growth", label: "自我成長", count: 490, icon: "chart", color: "#ff9db0" },
  { id: "art", label: "藝術設計", count: 230, icon: "pen", color: "#5e53ff" },
  { id: "data", label: "數據分析", count: 395, icon: "robot", color: "#54dff2" },
  { id: "finance", label: "投資理財", count: 486, icon: "card", color: "#4be4b6" },
  { id: "music", label: "音樂創作", count: 283, icon: "headphones", color: "#ce94fa" },
];

export const menuTopics = ({ topics, menu = [] }: Pick<Category, "topics" | "menu">) => [
  ...new Set([...menu, ...topics]),
];
