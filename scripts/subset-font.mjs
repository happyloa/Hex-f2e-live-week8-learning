/**
 * 把思源黑體裁成網站實際用到的字，產生 src/assets/fonts 裡的 woff2。
 *
 *   npm run font:subset   文案新增用字後重新產生（會從 google/fonts 下載原始字型）
 *   npm run font:check    只檢查有沒有漏字，不需要網路
 *
 * 字型依 dist 裡各頁的用字分成四份：首頁用到的字（home.txt）、至少四頁用到的字（common.txt）、
 * 購物車與結帳等介面頁才有的字（interface.txt），和其餘的字。後三份用 unicode-range 標示，
 * 畫面上真的出現才下載。介面頁常常只差一兩個字，單獨一小份就不必下載其餘那一大份。
 * 每份再依 WEIGHTS 分開，因為可變字型在排版時要另外計算字形，手機上慢很多。
 *
 * 設計稿的「，。、」落在字框左下角，是日文版字形的位置，所以標點另外取自 Noto Sans JP。
 */
import { readFile, readdir, writeFile } from "node:fs/promises";

const source = new URL("../src/", import.meta.url);
const output = new URL("assets/fonts/", source);
const manifest = new URL("characters.txt", output);
const homeManifest = new URL("home.txt", output);
const commonManifest = new URL("common.txt", output);
const interfaceManifest = new URL("interface.txt", output);
const dist = new URL("../dist/", import.meta.url);
const COMMON_PAGES = 4;
/** 內文為主的頁面，其他都算介面頁 */
const contentPages = /^(?:courses|teachers|category)\/.+\/|^(?:privacy|terms|faq|ui-kit|partials)\//;
/**
 * 全站只用到這兩種字重，值是中文實際採用的粗細。設計稿的粗體字是 Poppins 的 600，
 * 中文補字時沒有 600 可用，退到 700，所以中文筆畫比較粗。
 */
const OUTLINES = { 400: 400, 600: 700 };
const WEIGHTS = Object.keys(OUTLINES);
const styles = new URL("styles/noto-sans-tc.css", source);
const remote = "https://raw.githubusercontent.com/google/fonts/main/ofl/";
const PRICE = "NT$0123456789,./ ";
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

/** 首頁、共用與介面頁的用字。還沒建置過時，沿用上次的結果。 */
async function groupCharacters() {
  const read = async (location) => new Set((await readFile(location, "utf8")).match(pattern));
  let pages;
  try {
    pages = (await readdir(dist, { recursive: true })).filter((path) => path.endsWith(".html"));
  } catch {
    return {
      home: await read(homeManifest),
      common: await read(commonManifest),
      interface: await read(interfaceManifest),
    };
  }
  const home = await read(new URL("index.html", dist));
  const counts = new Map();
  const interfaces = new Set();
  for (const page of pages) {
    const path = page.replaceAll("\\", "/");
    for (const character of await read(new URL(path, dist))) {
      counts.set(character, (counts.get(character) ?? 0) + 1);
      if (!contentPages.test(path)) interfaces.add(character);
    }
  }
  const common = new Set([...counts.keys()].filter((key) => counts.get(key) >= COMMON_PAGES));
  return { home, common, interface: interfaces };
}

/** 後面的 @font-face 優先，所以首頁那一份不用列出範圍。 */
function fontFaces(name, characters = "") {
  const ranges = [];
  for (const code of [...characters].map((item) => item.codePointAt(0)).sort((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last?.[1] === code - 1) last[1] = code;
    else ranges.push([code, code]);
  }
  const hex = (code) => code.toString(16).toUpperCase();
  const list = ranges.map(([from, to]) => `U+${hex(from)}${to > from ? `-${hex(to)}` : ""}`);
  return WEIGHTS.map(
    (weight) => `@font-face {
  font-family: "Learning Sans TC";
  src: url("../assets/fonts/noto-sans-tc-${name}-${weight}.woff2") format("woff2");
  font-weight: ${weight};
  font-display: swap;
  /* 價格以它為主字型，調整的理由見 fonts.css */
  ascent-override: 120%;
  descent-override: 28.8%;${list.length ? `\n  unicode-range: ${list.join(", ")};` : ""}
}
`,
  ).join("");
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
  const build = async (path, characters, name, wght) => {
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
      variationAxes: { wght },
    });
    await writeFile(new URL(name, output), subset);
    console.log(`${name}：${[...characters].length} 字，${subset.length} bytes`);
  };
  // 課程卡片的價格用思源黑體，所以數字也要收進來。
  const characters = [...used].sort().join("");
  const groups = await groupCharacters();
  const pick = (test) => [...characters].filter(test).join("");
  // 每個字只放進第一個符合的那一份
  const names = ["home", "common", "interface"];
  const groupOf = (item) => names.find((name) => groups[name].has(item)) ?? "rest";
  const [home, common, ui, rest] = [...names, "rest"].map((name) =>
    pick((item) => groupOf(item) === name),
  );
  await Promise.all([
    ...Object.entries(OUTLINES).flatMap(([weight, wght]) => [
      build("NotoSansTC.ttf", home + PRICE, `noto-sans-tc-home-${weight}.woff2`, wght),
      build("NotoSansTC.ttf", common, `noto-sans-tc-common-${weight}.woff2`, wght),
      build("NotoSansTC.ttf", ui, `noto-sans-tc-interface-${weight}.woff2`, wght),
      build("NotoSansTC.ttf", rest, `noto-sans-tc-rest-${weight}.woff2`, wght),
      build("NotoSansJP.ttf", punctuation, `punctuation-${weight}.woff2`, wght),
    ]),
    build("NotoSansTC.ttf", PRICE, "price-600.woff2", 600),
  ]);
  await writeFile(manifest, characters);
  await writeFile(homeManifest, home);
  await writeFile(commonManifest, common);
  await writeFile(interfaceManifest, ui);
  await writeFile(
    styles,
    `/* 由 npm run font:subset 產生，請勿手動修改。 */\n${fontFaces("home")}${fontFaces("common", common)}${fontFaces("interface", ui)}${fontFaces("rest", rest)}`,
  );
}
