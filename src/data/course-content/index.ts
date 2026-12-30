import { formatNumber } from "@/lib/format";
import { getCategory } from "../categories";
import { courses, type Course } from "../courses";
import { getTeacher } from "../teachers";
import { chapter } from "./chapters";
import { htmlCssWebsite } from "./html-css-website";
import type { CourseContent } from "./types";

export type * from "./types";

/** 其他課程依課程資料產生介紹、章節與問答。 */
function createContent(course: Course): CourseContent {
  const [topic = getCategory(course.category).label] = course.topics;
  const plan: [string, number, number][] = [
    ["課前說明", 3, 0.04],
    [`認識${topic}`, 6, 0.18],
    ["基礎觀念與練習", 8, 0.26],
    ["常見情境實作", 9, 0.28],
    ["完成你的作品", 6, 0.18],
    ["檢查、分享與下一步", 4, 0.06],
  ];
  const chapters = plan.map(([title, count, ratio]) =>
    chapter(title, count, Math.round(course.minutes * ratio)),
  );
  chapters[0]!.units[0] = { title: "課程說明", duration: "01:30", kind: "video", trial: true };
  const teacher = getTeacher(course.teacher);
  const units = plan.reduce((sum, [, count]) => sum + count, 0);

  return {
    topic,
    tags: [course.badge ?? getCategory(course.category).label, "小白友善", topic],
    stats: {
      duration: `${Math.floor(course.minutes / 60)} 時 ${course.minutes % 60} 分`,
      units: `${units} 個單元，5 個課後學習作業`,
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
