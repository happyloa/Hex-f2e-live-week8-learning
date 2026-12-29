/**
 * 把思源黑體裁成網站實際用到的字，產生 src/assets/fonts 裡的 woff2。
 *
 *   npm run font:subset   文案新增用字後重新產生（會從 google/fonts 下載原始字型）
 *   npm run font:check    只檢查有沒有漏字，不需要網路
 *
 * 字型分成兩份：首頁用到的字（home.txt，取自 dist/index.html）每頁都載入，
 * 其餘的字用 unicode-range 標示，頁面真的用到才下載。
 *
 * 設計稿的「，。、」落在字框左下角，是日文版字形的位置，所以標點另外取自 Noto Sans JP。
 */
import { readFile, readdir, writeFile } from "node:fs/promises";

const source = new URL("../src/", import.meta.url);
const output = new URL("assets/fonts/", source);
const manifest = new URL("characters.txt", output);
const homeManifest = new URL("home.txt", output);
const homePage = new URL("../dist/index.html", import.meta.url);
const styles = new URL("styles/noto-sans-tc.css", source);
const remote = "https://raw.githubusercontent.com/google/fonts/main/ofl/";
const punctuation = "，。、！？；";

const pattern = /[^\x00-\xff\s\p{Extended_Pictographic}\u{fe0f}\u{200d}]/gu;

async function collect(directory, found = new Set()) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const location = new URL(
      `${entry.name}${entry.isDirectory() ? "/" : ""}`,
      directory,
    );
    if (entry.isDirectory()) await collect(location, found);
    else if (/\.(?:ts|astro|svelte)$/.test(entry.name))
      for (const character of (await readFile(location, "utf8")).match(pattern) ?? [])
        found.add(character);
  }
  return found;
}

/** 後面的 @font-face 優先，所以只有補充的那一份需要列出範圍。 */
function fontFaces(rest) {
  const face = (name, range = "") => `@font-face {
  font-family: "Learning Sans TC";
  src: url("../assets/fonts/${name}.woff2") format("woff2");
  font-weight: 400 700;
  font-display: swap;
  /* 價格以它為主字型，調整的理由見 fonts.css */
  ascent-override: 120%;
  descent-override: 28.8%;${range}
}
`;
  const codes = [...rest].map((character) => character.codePointAt(0)).sort((a, b) => a - b);
  const ranges = [];
  for (const code of codes) {
    const last = ranges.at(-1);
    if (last?.[1] === code - 1) last[1] = code;
    else ranges.push([code, code]);
  }
  const hex = (code) => code.toString(16).toUpperCase();
  const list = ranges.map(([from, to]) => `U+${hex(from)}${to > from ? `-${hex(to)}` : ""}`);
  return `/* 由 npm run font:subset 產生，請勿手動修改。 */
${face("noto-sans-tc-home")}${face("noto-sans-tc-rest", `\n  unicode-range: ${list.join(", ")};`)}`;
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
  // 還沒建置過時，沿用上次的首頁用字。
  const page = await readFile(homePage, "utf8").catch(() => readFile(homeManifest, "utf8"));
  const onHome = new Set(page.match(pattern));
  const home = [...characters].filter((character) => onHome.has(character)).join("");
  const rest = [...characters].filter((character) => !onHome.has(character)).join("");
  await Promise.all([
    build("NotoSansTC.ttf", home + "NT$0123456789,. ", "noto-sans-tc-home.woff2"),
    build("NotoSansTC.ttf", rest, "noto-sans-tc-rest.woff2"),
    build("NotoSansJP.ttf", punctuation, "punctuation.woff2"),
  ]);
  await writeFile(manifest, characters);
  await writeFile(homeManifest, home);
  await writeFile(styles, fontFaces(rest));
}
