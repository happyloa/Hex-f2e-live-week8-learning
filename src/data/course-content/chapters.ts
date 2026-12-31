import { formatClock } from "@/lib/format";
import type { Chapter, Unit } from "./types";

const HOMEWORK = "章節作業";

/** 依章節時長平均分配每一節的長度。 */
function buildUnits(titles: string[], minutes: number): Unit[] {
  const seconds = Math.max(10, Math.round((minutes * 60) / titles.length));
  return titles.map((title, index) => ({
    title,
    duration: formatClock(seconds + ((index * 7) % 11) - 5),
    kind: title === HOMEWORK ? "homework" : "video",
  }));
}

/** 單元名稱用 | 分開，有作業的章節最後一節寫「章節作業」。 */
export function chapter(title: string, units: string, minutes: number, length?: string): Chapter {
  const titles = units.split("|");
  return {
    title,
    count: titles.length,
    length: length ?? `${minutes} 分鐘`,
    units: buildUnits(titles, minutes),
  };
}

/** 整堂課有幾個單元 */
export const countUnits = (chapters: Chapter[]) =>
  chapters.reduce((sum, { units }) => sum + units.length, 0);
