import type { Chapter, Unit } from "./types";

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/** 依章節時長平均分配每一節的長度，最後一節當作章節作業。 */
function buildUnits(count: number, minutes: number): Unit[] {
  const seconds = Math.max(10, Math.round((minutes * 60) / count));
  return Array.from({ length: count }, (_, index) => {
    const homework = count > 4 && index === count - 1;
    return {
      title: homework ? "章節作業" : `第 ${index + 1} 節`,
      duration: clock(seconds + ((index * 7) % 11) - 5),
      kind: homework ? "homework" : "video",
    };
  });
}

export const chapter = (title: string, count: number, minutes: number, length?: string): Chapter => ({
  title,
  count,
  length: length ?? `${minutes} 分鐘`,
  units: buildUnits(count, minutes),
});
