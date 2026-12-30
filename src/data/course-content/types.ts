export interface Unit {
  title: string;
  duration: string;
  kind: "video" | "homework";
  trial?: boolean;
}

export interface Chapter {
  title: string;
  /** 顯示在右側的單元數與時長 */
  count: number;
  length: string;
  units: Unit[];
}

export interface IntroBlock {
  /** src/assets/images/course-detail 的檔名；手機另有 -sm 版本 */
  image?: { name: string; alt: string };
  heading: string;
  text: string;
}

export interface CourseQuestion {
  id: string;
  author: string;
  avatar?: string;
  /** 設計稿的手機版有一位學員的頭像比較大 */
  largeAvatar?: boolean;
  date: string;
  text: string;
  reply?: { author: string; date: string; text: string };
}

export interface CourseContent {
  topic: string;
  tags: string[];
  cover?: string;
  stats: { duration: string; units: string; ranking: string; topRanked?: boolean };
  intro: IntroBlock[];
  chapters: Chapter[];
  totals: string;
  questions: CourseQuestion[];
  /** 課程介紹頁上的講師資料 */
  teacher: { headline: string; about: string; bio: string[]; stats: string[] };
  /** 介紹先收合，按「展開更多」才看得到全部 */
  collapsedIntro?: boolean;
  /** 頁尾列出同分類的其他課程 */
  showRelated: boolean;
  /** 手機版各區塊的高度（rem），排版前先保留 */
  heights: { units: number; teacher: number; questions: number };
}
