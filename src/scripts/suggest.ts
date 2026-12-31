import { matchesWords, splitWords, suggestedTerms, type SearchEntry } from "@/lib/search";
import { paths } from "@/lib/paths";
import { searches } from "@/lib/store";
import { rememberSearch } from "./search";

const LIMIT = 5;
const row =
  "flex min-h-12 items-center gap-3 rounded-md px-3 py-2 transition-colors hover:bg-primary-10 aria-selected:bg-primary-10";

let entries: Promise<SearchEntry[]> | undefined;
/** 失敗時清掉，下次輸入再試一次。 */
const load = () =>
  (entries ??= fetch("/search.json")
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<SearchEntry[]>;
    })
    .catch((error: unknown) => {
      entries = undefined;
      throw error;
    }));

function element(tag: string, className: string, ...children: (Node | string)[]) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

/** 把符合關鍵字的部分標成藍色 */
function highlight(title: string, words: string[]) {
  const lower = title.toLowerCase();
  const word = words.find((item) => lower.includes(item));
  const node = element("span", "line-clamp-2 min-w-0 text-black");
  if (!word) node.append(title);
  else {
    const start = lower.indexOf(word);
    const end = start + word.length;
    node.append(
      title.slice(0, start),
      element("b", "font-semibold text-primary", title.slice(start, end)),
      title.slice(end),
    );
  }
  return node;
}

/** 搜尋框下方的建議：最近搜尋、熱門關鍵字與符合的課程。可以用方向鍵選取。 */
export function setupSuggest(form: HTMLFormElement, input: HTMLInputElement) {
  const panel = element("div", "menu-panel scroll-area inset-x-0 z-20 max-h-[min(30rem,70dvh)] p-2");
  panel.id = `${input.id}-suggest`;
  panel.role = "listbox";
  panel.ariaLabel = "搜尋建議";
  panel.hidden = true;
  form.append(panel);
  input.role = "combobox";
  input.setAttribute("aria-controls", panel.id);
  input.ariaAutoComplete = "list";
  input.ariaExpanded = "false";

  let active = -1;
  let request = 0;
  const options = () => [...panel.querySelectorAll<HTMLElement>("[role=option]")];

  const select = (index: number) => {
    const list = options();
    active = list.length ? (index + list.length) % list.length : -1;
    list.forEach((option, position) => (option.ariaSelected = String(position === active)));
    const current = list[active];
    if (current) {
      input.setAttribute("aria-activedescendant", current.id);
      current.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  };
  const close = () => {
    request++;
    panel.hidden = true;
    active = -1;
    input.ariaExpanded = "false";
    input.removeAttribute("aria-activedescendant");
  };
  const show = (...children: Node[]) => {
    panel.replaceChildren(...children);
    options().forEach((option, index) => (option.id = `${panel.id}-${index}`));
    active = -1;
    input.removeAttribute("aria-activedescendant");
    panel.hidden = false;
    input.ariaExpanded = "true";
  };

  const link = (href: string, ...children: (Node | string)[]) => {
    const node = element("a", row, ...children) as HTMLAnchorElement;
    node.href = href;
    node.role = "option";
    node.ariaSelected = "false";
    node.tabIndex = -1;
    return node;
  };
  const searchUrl = (term: string) => `${paths.courses}?q=${encodeURIComponent(term)}`;
  const heading = (text: string) => element("p", "px-3 pt-2 pb-1 text-body2", text);
  const terms = (list: string[]) => {
    const group = element("div", "flex flex-wrap gap-2 px-3 py-2");
    group.append(
      ...list.map((term) => {
        const item = link(searchUrl(term), term);
        item.className = "chip h-10 aria-selected:border-primary aria-selected:bg-primary-10";
        return item;
      }),
    );
    return group;
  };

  const showDefault = () => {
    const recent = searches.get();
    const children: Node[] = [];
    if (recent.length) {
      const clear = element("button", "p-1 text-primary hover:underline", "清除") as HTMLButtonElement;
      clear.type = "button";
      clear.tabIndex = -1;
      clear.addEventListener("click", () => {
        searches.set([]);
        showDefault();
      });
      const title = heading("最近搜尋");
      title.classList.add("flex", "items-center", "justify-between");
      title.append(clear);
      children.push(title, terms(recent));
    }
    show(...children, heading("熱門搜尋"), terms(suggestedTerms));
  };

  const update = async () => {
    const query = input.value.trim();
    const id = ++request;
    if (!query) {
      showDefault();
      return;
    }
    // 第一次要等下載，先放骨架；之後的輸入直接換結果。
    if (!entries)
      show(...[1, 2, 3].map(() => {
        const line = element("div", "flex items-center gap-3 px-3 py-2");
        line.append(element("span", "skeleton h-10 w-16 rounded-md"), element("span", "skeleton h-4 grow rounded-sm"));
        return line;
      }));
    let list: SearchEntry[];
    try {
      list = await load();
    } catch {
      if (id === request) close();
      return;
    }
    if (id !== request) return;

    const words = splitWords(query);
    const matches = list.filter(({ keywords }) => matchesWords(words, keywords));
    // 課名符合的排前面
    const score = ({ title }: SearchEntry) => (matchesWords(words, title.toLowerCase()) ? 0 : 1);
    matches.sort((a, b) => score(a) - score(b));
    if (!matches.length) {
      show(
        element("p", "px-3 pt-3 pb-1 font-semibold text-black", `找不到「${query}」的課程`),
        heading("試試看這些關鍵字"),
        terms(suggestedTerms),
      );
      return;
    }
    const all = link(searchUrl(query), element("span", "text-primary", `查看全部 ${matches.length} 筆結果`));
    all.addEventListener("click", () => rememberSearch(query));
    show(
      ...matches.slice(0, LIMIT).map(({ slug, title, label, image }) => {
        const picture = document.createElement("img");
        picture.src = image;
        picture.alt = "";
        picture.width = 64;
        picture.height = 40;
        picture.className = "h-10 w-16 shrink-0 rounded-md bg-neutral-40 object-cover";
        return link(
          paths.course(slug),
          picture,
          highlight(title, words),
          element("span", "ml-auto shrink-0 text-body2", label),
        );
      }),
      all,
    );
  };

  input.addEventListener("input", () => void update());
  input.addEventListener("focus", () => void update());
  input.addEventListener("click", () => panel.hidden && void update());
  input.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (panel.hidden) void update();
      else if (active < 0) select(event.key === "ArrowDown" ? 0 : -1);
      else select(active + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      options()[active]?.click();
    }
  });
  // 點建議時焦點留在輸入框，選單才不會先關掉。
  panel.addEventListener("pointerdown", (event) => event.preventDefault());
  form.addEventListener("focusout", (event) => {
    if (!form.contains(event.relatedTarget as Node | null)) close();
  });
  form.addEventListener("submit", close);
  if (document.activeElement === input) void update();
}
