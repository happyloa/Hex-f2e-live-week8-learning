import type { Course } from "../courses";

export interface CourseReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface ReviewSummary {
  /** 5 星到 1 星各占百分之幾 */
  shares: number[];
  items: CourseReview[];
}

/** 示範評價，每堂課挑六則。 */
const samples: [author: string, rating: number, text: string][] = [
  ["小芸", 5, "步驟拆得很細，中間卡住時往回看兩分鐘就懂了。"],
  ["Ivan", 5, "買來放了一個月才開始看，後來每天睡前看一節，不知不覺就看完了。作業比想像中有用。"],
  ["阿哲", 4, "內容很紮實，不過中段節奏偏快，我常常要暫停。"],
  ["Peggy", 5, "老師會先說明為什麼這樣做，再帶著操作，自己練習時比較不慌。"],
  ["Leo", 4, "範例很貼近平常會遇到的狀況，希望之後多幾個進階的。"],
  ["怡君", 5, "在問答區問了兩次，都是隔天就收到回覆。"],
  ["Howard", 3, "給完全沒碰過的人剛剛好。如果已經學過一點，前兩章可以跳著看。"],
  ["Tina", 5, "看完真的做出一個能拿給朋友看的東西，滿有成就感的。"],
  ["阿凱", 4, "聲音清楚，畫面也好讀，用手機看沒有問題。"],
  ["Nina", 5, "上班族時間零碎，每段影片不長，通勤剛好看一節。"],
  ["大寶", 4, "作業的說明可以再清楚一點，其他都很滿意。"],
  ["Renee", 5, "類似的課買過幾堂，這是第一堂從頭看到尾的。"],
];

/** 平均分數對應的星數分布，中間的分數用內插計算，加權後會等於平均。 */
const anchors: [average: number, shares: number[]][] = [
  [4, [38, 34, 20, 6, 2]],
  [4.5, [64, 25, 8, 2, 1]],
  [5, [100, 0, 0, 0, 0]],
];

function getShares(average: number) {
  const index = average < 4.5 ? 0 : 1;
  const [low, from] = anchors[index]!;
  const [high, to] = anchors[index + 1]!;
  const ratio = (average - low) / (high - low);
  return from.map((value, star) => Math.round(value + (to[star]! - value) * ratio));
}

export function getReviews({ slug, rating }: Pick<Course, "slug" | "rating">): ReviewSummary {
  // 用課程代稱決定從哪一則開始挑，每次建置的結果都相同。
  const seed = [...slug].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const items = Array.from({ length: 6 }, (_, index) => {
    const [author, stars, text] = samples[(seed + index * 5) % samples.length]!;
    const day = ((seed + index * 11) % 27) + 1;
    return {
      id: `${slug}-${index}`,
      author,
      rating: stars,
      date: `2024-0${6 - index}-${String(day).padStart(2, "0")}`,
      text,
    };
  });
  return { shares: getShares(rating), items };
}
