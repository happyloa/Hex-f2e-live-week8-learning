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
  container.replaceChildren(
    item("第一頁", 1, icons.first, current === 1),
    item("上一頁", current - 1, icons.previous, current === 1),
    ...pageNumbers(current, total).map((page) =>
      page ? item(`第 ${page} 頁`, page, String(page)) : gap(),
    ),
    item("下一頁", current + 1, icons.next, current === total),
    item("最後一頁", total, icons.last, current === total),
  );
}
