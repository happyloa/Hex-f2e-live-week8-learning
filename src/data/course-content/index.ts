import { formatNumber } from "@/lib/format";
import { getCategory } from "../categories";
import { courses, type Course } from "../courses";
import { getTeacher } from "../teachers";
import { chapter, countUnits } from "./chapters";
import { htmlCssWebsite } from "./html-css-website";
import type { CourseContent } from "./types";

export { countUnits } from "./chapters";
export type * from "./types";

/** 其他課程依課程資料產生介紹、章節與問答。 */
function createContent(course: Course): CourseContent {
  const [topic = getCategory(course.category).label] = course.topics;
  const plan: [title: string, units: string, ratio: number][] = [
    ["課前說明", "課程說明|學習地圖與素材下載|怎麼發問與交作業", 0.04],
    [`認識${topic}`, `${topic}可以做什麼|準備需要的工具|拆解一個完整的範例|常用名詞一次看懂|跟著做第一個練習|章節作業`, 0.18],
    ["基礎觀念與練習", "先弄懂順序|基本功練習（一）|基本功練習（二）|新手常犯的錯|怎麼判斷做得好不好|從範例學拆解|練習檢討|章節作業", 0.26],
    ["常見情境實作", "情境一：從簡單的開始|情境一：動手做|情境二：加入更多條件|情境二：動手做|情境三：時間不夠時|情境三：動手做|遇到問題怎麼找答案|比較三個情境的做法|章節作業", 0.28],
    ["完成你的作品", "決定主題與範圍|規劃步驟與時間|完成第一版|找人試用，收集意見|修改與收尾|章節作業", 0.18],
    ["檢查、分享與下一步", "交出去之前的檢查清單|分享你的作品|延伸學習資源|課程總結", 0.06],
  ];
  const chapters = plan.map(([title, titles, ratio]) =>
    chapter(title, titles, Math.round(course.minutes * ratio)),
  );
  chapters[0]!.units[0] = { title: "課程說明", duration: "01:30", kind: "video", trial: true };
  const teacher = getTeacher(course.teacher);
  const units = countUnits(chapters);
  const homework = chapters.flatMap((item) => item.units).filter(({ kind }) => kind === "homework").length;

  return {
    topic,
    tags: [course.badge ?? getCategory(course.category).label, "小白友善", topic],
    stats: {
      duration: `${Math.floor(course.minutes / 60)} 時 ${course.minutes % 60} 分`,
      units: `${units} 個單元，${homework} 個課後學習作業`,
      ranking: `${topic}課程`,
    },
    intro: [
      { heading: "這堂課會帶你完成什麼？", text: course.summary },
      {
        heading: "課程怎麼進行？",
        text: `內容分成 ${plan.length} 章，每段影片約 5 到 15 分鐘。先看示範，再用附上的素材自己做一次，章節最後的作業可以貼到討論區交流。`,
      },
      {
        heading: "適合誰？",
        text: `想從頭認識${topic}，或自學時遇到瓶頸、想把觀念整理一遍的人。不需要相關經驗，準備好一台可以上網的電腦就能開始。`,
      },
    ],
    totals: `${plan.length} 章 ${units} 單元｜總時長 ${course.minutes} 分鐘`,
    chapters,
    questions: [
      {
        id: "access",
        author: "Wei",
        date: "2023-12-18",
        text: "請問課程影片可以重複觀看嗎？有沒有觀看期限？",
        reply: {
          author: "",
          date: "2023-12-19",
          text: "購買後可以不限次數觀看，也沒有期限，可以依照自己的步調學習。",
        },
      },
      {
        id: "level",
        author: "Momo",
        date: "2023-12-10",
        text: "我是第一次接觸這個主題，會不會太難？",
        reply: {
          author: "",
          date: "2023-12-11",
          text: "第一、二章會從最基本的觀念講起，照順序看就可以。遇到不懂的地方歡迎在討論區發問。",
        },
      },
    ],
    teacher: {
      headline: teacher.title,
      about: teacher.title,
      bio: teacher.bio,
      stats: [
        `${courses.filter((item) => item.teacher === course.teacher).length} 堂課程`,
        `${formatNumber(teacher.students)} 個學生`,
        `${formatNumber(teacher.reviews)} 則評論`,
      ],
    },
    showRelated: true,
    heights: { units: 44, teacher: 25.5, questions: 50.6875 },
  };
}

export const getCourseContent = (course: Course): CourseContent =>
  course.slug === "html-css-website" ? htmlCssWebsite : createContent(course);
