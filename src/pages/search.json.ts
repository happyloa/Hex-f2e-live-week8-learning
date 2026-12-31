import { getImage } from "astro:assets";
import { getCategory } from "@/data/categories";
import { courses } from "@/data/courses";
import { getKeywords } from "@/data/keywords";
import { courseImage } from "@/lib/images";
import type { SearchEntry } from "@/lib/search";

/** 搜尋建議用的課程清單，使用者點進搜尋框才下載。 */
export async function GET() {
  const entries: SearchEntry[] = await Promise.all(
    courses.map(async (course) => ({
      slug: course.slug,
      title: course.title,
      label: getCategory(course.category).label,
      image: (
        await getImage({ src: courseImage(course.image), width: 128, height: 80, fit: "cover", format: "webp" })
      ).src,
      keywords: getKeywords(course),
    })),
  );
  return Response.json(entries);
}
