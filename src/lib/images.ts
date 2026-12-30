import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import { courses, type Course } from "@/data/courses";

type Modules = Record<string, { default: ImageMetadata }>;

const byName = (modules: Modules) =>
  Object.fromEntries(
    Object.entries(modules).map(([path, module]) => [
      path.split("/").at(-1)!.replace(".png", ""),
      module.default,
    ]),
  );

const courseImages = byName(
  import.meta.glob("@/assets/images/courses/*.png", { eager: true }),
);
const avatars = byName(
  import.meta.glob("@/assets/images/avatars/*.png", { eager: true }),
);
const portraits = byName(
  import.meta.glob("@/assets/images/teachers/*.png", { eager: true }),
);
const brand = byName(
  import.meta.glob("@/assets/images/brand/*.png", { eager: true }),
);
const details = byName(
  import.meta.glob("@/assets/images/course-detail/*.png", { eager: true }),
);

const find = (images: Record<string, ImageMetadata>, name: string) => {
  const image = images[name];
  if (!image) throw new Error(`找不到圖片：${name}`);
  return image;
};

export const courseImage = (name: string) => find(courseImages, name);
/** 手機版專用的課程圖片，大多數課程沒有 */
export const courseImageSmall = (name: string): ImageMetadata | undefined => courseImages[`${name}-sm`];
export const brandImage = (name: string) => find(brand, name);
/** 課程介紹頁的圖片，手機另有 -sm 版本。 */
export const courseDetailImage = (name: string) => find(details, name);
/** 講師頭像：沒有小頭像的講師改用照片，六角學院用標誌。 */
export const teacherAvatar = (id: string) =>
  id === "hexschool" ? find(brand, "hexschool") : (avatars[id] ?? find(portraits, id));
export const teacherPortrait = (id: string) => portraits[id];
/** 講師卡片用的橫幅照片，沒有就用一般照片 */
export const teacherCardImage = (id: string) => portraits[`${id}-card`] ?? portraits[id];

export type CatalogItem = Pick<
  Course,
  "slug" | "title" | "price" | "original"
> & { image: string };

/** 給購物車、結帳與訂單元件使用的精簡課程資料 */
export async function getCatalog(): Promise<CatalogItem[]> {
  return Promise.all(
    courses.map(async ({ slug, title, price, original, image }) => ({
      slug,
      title,
      price,
      original,
      image: (
        await getImage({
          src: courseImage(image),
          width: 400,
          height: 224,
          fit: "cover",
          format: "webp",
        })
      ).src,
    })),
  );
}
