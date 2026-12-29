/**
 * 把思源黑體裁成網站實際用到的字，產生 src/assets/fonts 裡的 woff2。
 *
 *   npm run font:subset   文案新增用字後重新產生（會從 google/fonts 下載原始字型）
 *   npm run font:check    只檢查有沒有漏字，不需要網路
 *
 * 設計稿的「，。、」落在字框左下角，是日文版字形的位置，所以標點另外取自 Noto Sans JP。
 */
import { readFile, readdir, writeFile } from "node:fs/promises";

const source = new URL("../src/", import.meta.url);
const output = new URL("assets/fonts/", source);
const manifest = new URL("characters.txt", output);
const remote = "https://raw.githubusercontent.com/google/fonts/main/ofl/";
const punctuation = "，。、！？；";

async function collect(directory, found = new Set()) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const location = new URL(
      `${entry.name}${entry.isDirectory() ? "/" : ""}`,
      directory,
    );
    if (entry.isDirectory()) await collect(location, found);
    else if (/\.(?:ts|astro|svelte)$/.test(entry.name))
      for (const character of (await readFile(location, "utf8")).match(
        /[^\x00-\xff\s\p{Extended_Pictographic}\u{fe0f}\u{200d}]/gu,
      ) ?? [])
        found.add(character);
  }
  return found;
}

const used = await collect(source);

if (process.argv.includes("--check")) {
  const included = new Set(await readFile(manifest, "utf8"));
  const missing = [...used].filter((character) => !included.has(character));
  if (missing.length) {
    console.error(
      `字型少了 ${missing.length} 個字：${missing.join("")}\n請執行 npm run font:subset`,
    );
    process.exit(1);
  }
  console.log(`字型涵蓋全部 ${used.size} 個用字`);
} else {
  const { default: subsetFont } = await import("subset-font");
  const build = async (path, characters, name) => {
    const local = process.argv.find((argument) => argument.endsWith(path));
    const font = local
      ? await readFile(local)
      : Buffer.from(
          await (
            await fetch(
              `${remote}${path.toLowerCase().replace(".ttf", "")}/${path.replace(".ttf", "%5Bwght%5D.ttf")}`,
            )
          ).arrayBuffer(),
        );
    const subset = await subsetFont(font, characters, {
      targetFormat: "woff2",
      variationAxes: { wght: { min: 400, max: 700, default: 400 } },
    });
    await writeFile(new URL(name, output), subset);
    console.log(`${name}：${[...characters].length} 字，${subset.length} bytes`);
  };
  // 課程卡片的價格用思源黑體，所以數字也要收進來。
  const characters = [...used].sort().join("");
  await Promise.all([
    build("NotoSansTC.ttf", characters + "NT$0123456789,. ", "noto-sans-tc.woff2"),
    build("NotoSansJP.ttf", punctuation, "punctuation.woff2"),
  ]);
  await writeFile(manifest, characters);
}
