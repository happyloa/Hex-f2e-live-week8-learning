import { searches } from "@/lib/store";

/** 記到最近搜尋，最多留五筆。 */
export const rememberSearch = (term: string) =>
  searches.update((list) => [term, ...list.filter((item) => item !== term)].slice(0, 5));

/** 搜尋框：沒填關鍵字時在框下提示，清除後把焦點放回輸入框。搜尋建議在第一次點進來時才載入。 */
export function startSearch() {
  document.querySelectorAll<HTMLFormElement>("[data-search]").forEach((form) => {
    const input = form.querySelector<HTMLInputElement>("input[type=search]")!;
    const hint = form.querySelector<HTMLElement>("[data-search-hint]")!;

    const warn = (empty: boolean) => {
      hint.hidden = !empty;
      input.toggleAttribute("aria-invalid", false);
      if (!empty) {
        input.removeAttribute("aria-describedby");
        return;
      }
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", hint.id);
      input.focus();
    };

    form.addEventListener("submit", (event) => {
      const value = (input.value = input.value.trim());
      if (value) {
        rememberSearch(value);
        return;
      }
      event.preventDefault();
      warn(true);
    });
    form.addEventListener("reset", () => {
      warn(false);
      input.focus();
      // reset 事件結束後輸入框才會清空
      setTimeout(() => input.dispatchEvent(new Event("input")));
    });
    input.addEventListener("input", () => warn(false));
    input.addEventListener("blur", () => warn(false));
    input.addEventListener(
      "focus",
      () => void import("./suggest").then(({ setupSuggest }) => setupSuggest(form, input)),
      { once: true },
    );
  });
}
