import { getImage } from "astro:assets";
import { brandImage } from "./images";

/** 第三方登入按鈕的名稱與圖示 */
export const providers = () =>
  Promise.all(
    (["Google", "Facebook", "Apple"] as const).map(async (name) => ({
      name,
      icon: (await getImage({ src: brandImage(name.toLowerCase()), width: 48, format: "webp" })).src,
    })),
  );
