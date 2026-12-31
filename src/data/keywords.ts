import { getCategory } from "./categories";
import type { Course } from "./courses";
import { getTeacher } from "./teachers";

/** 搜尋時比對的文字：課名、分類、主題與講師 */
export const getKeywords = (course: Course) =>
  [
    course.title,
    getCategory(course.category).name,
    getCategory(course.category).label,
    course.badge ?? "",
    ...course.topics,
    getTeacher(course.teacher).name,
    course.summary,
  ]
    .join(" ")
    .toLowerCase();
