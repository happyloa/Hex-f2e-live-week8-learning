import { renderPagination } from "./pagination";

type Sort = "new" | "popular" | "price";

/** 課程列表的主題篩選、關鍵字、排序與分頁。狀態寫在網址上，重新整理或分享都會保留。 */
export function startResults() {
  const root = document.querySelector<HTMLElement>("[data-results]");
  if (!root) return;
  const list = root.querySelector<HTMLElement>("[data-list]")!;
  const items = [...list.children] as HTMLElement[];
  const chips = [...document.querySelectorAll<HTMLElement>("[data-topic-chip]")];
  const sorts = [...root.querySelectorAll<HTMLElement>("[data-sort]")];
  const title = document.querySelector<HTMLElement>("[data-list-title]");
  const initialTitle = title?.textContent ?? "";
  const wide = matchMedia("(width >= 64rem)");

  const params = new URLSearchParams(location.search);
  const query = (params.get("q") ?? "").trim();
  let topic = params.get("topic") ?? "";
  let sort = (params.get("sort") ?? "popular") as Sort;
  let page = Math.max(1, Number(params.get("page")) || 1);

  const compare: Record<Sort, (a: HTMLElement, b: HTMLElement) => number> = {
    popular: (a, b) => Number(a.dataset.order) - Number(b.dataset.order),
    new: (a, b) => Number(b.dataset.order) - Number(a.dataset.order),
    price: (a, b) => Number(a.dataset.price) - Number(b.dataset.price),
  };
  if (!(sort in compare)) sort = "popular";

  const save = () => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (topic) next.set("topic", topic);
    if (sort !== "popular") next.set("sort", sort);
    if (page > 1) next.set("page", String(page));
    const search = next.toString();
    history.replaceState(null, "", search ? `?${search}` : location.pathname);
  };

  const render = () => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = items
      .filter(
        ({ dataset }) =>
          (!topic || dataset.topics!.split("|").includes(topic)) &&
          words.every((word) => dataset.keywords!.includes(word)),
      )
      .sort(compare[sort]);
    const size = wide.matches ? 16 : 20;
    const total = Math.max(1, Math.ceil(matches.length / size));
    page = Math.min(page, total);
    const visible = new Set(matches.slice((page - 1) * size, page * size));

    // 順序沒變就不動 DOM，避免一進頁面就重排整份清單。
    if (matches.some((item, index) => list.children[index] !== item)) list.prepend(...matches);
    items.forEach((item) => (item.hidden = !visible.has(item)));
    root.querySelector("[data-count]")!.textContent = String(matches.length);
    root.querySelector("[data-keyword]")!.textContent = query || topic || root.dataset.label!;
    root.querySelector<HTMLElement>("[data-empty]")!.hidden = matches.length > 0;
    if (title) title.textContent = query ? `搜尋「${query}」` : topic || initialTitle;
    chips.forEach((chip) =>
      chip.setAttribute("aria-pressed", String(chip.dataset.topicChip === topic)),
    );
    sorts.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.sort === sort)),
    );
    // 有篩選條件時，只留下符合的課程，不顯示推薦區塊。
    document.documentElement.toggleAttribute("data-filtering", Boolean(query || topic));
    renderPagination(
      root.querySelector<HTMLElement>("[data-pagination]")!,
      page,
      total,
      (next) => {
        page = next;
        save();
        render();
        root.scrollIntoView();
      },
    );
  };

  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      topic = chip.dataset.topicChip!;
      page = 1;
      save();
      render();
    }),
  );
  sorts.forEach((button) =>
    button.addEventListener("click", () => {
      sort = button.dataset.sort as Sort;
      page = 1;
      save();
      render();
    }),
  );
  wide.addEventListener("change", render);
  document.querySelectorAll<HTMLInputElement>('input[name="q"]').forEach((input) => (input.value = query));
  render();
  if (topic)
    document
      .querySelector('[data-topic-chip][aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
}
