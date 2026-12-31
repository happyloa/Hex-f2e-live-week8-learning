import { icons } from "@/data/pagination-icons";

/** 要顯示的頁碼，超過五頁時中間以 0 代表省略號。 */
export function pageNumbers(current: number, total: number): number[] {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  const start = Math.min(Math.max(1, current - 1), total - 3);
  const pages = new Set([start, start + 1, start + 2, total]);
  if (start > 1) pages.add(1);
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((page, index) =>
    index && page - sorted[index - 1]! > 1 ? [0, page] : [page],
  );
}

/** 手機放不下那麼多頁碼，超過四頁就只留兩頁和最後一頁；最後三頁則全部列出。 */
export function compactPageNumbers(current: number, total: number): number[] {
  if (total <= 4) return pageNumbers(current, total);
  if (current >= total - 2) return [total - 3, total - 2, total - 1, total];
  return [current, current + 1, 0, total];
}

/** 畫出分頁列。課程列表與購課前問答共用。 */
export function renderPagination(
  container: HTMLElement,
  current: number,
  total: number,
  onChange: (page: number) => void,
) {
  container.hidden = total < 2;
  const item = (label: string, page: number, content: string, disabled = false) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "page";
    button.ariaLabel = label;
    button.disabled = disabled;
    button.innerHTML = content;
    if (page === current && !disabled) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => onChange(page));
    return button;
  };
  const gap = () => {
    const span = document.createElement("span");
    span.className = "page";
    span.textContent = "...";
    return span;
  };
  const numbers = (pages: number[], className: string) => {
    const group = document.createElement("div");
    group.className = className;
    group.append(...pages.map((page) => (page ? item(`第 ${page} 頁`, page, String(page)) : gap())));
    return group;
  };
  // 按鈕會整組重畫，用鍵盤操作時把焦點放回目前這一頁。
  const focused = container.contains(document.activeElement);
  container.replaceChildren(
    item("第一頁", 1, icons.first, current === 1),
    item("上一頁", current - 1, icons.previous, current === 1),
    numbers(pageNumbers(current, total), "contents max-lg:hidden"),
    numbers(compactPageNumbers(current, total), "contents lg:hidden"),
    item("下一頁", current + 1, icons.next, current === total),
    item("最後一頁", total, icons.last, current === total),
  );
  if (focused)
    [...container.querySelectorAll<HTMLElement>("[aria-current]")]
      .find((button) => button.offsetWidth)
      ?.focus({ preventScroll: true });
}
