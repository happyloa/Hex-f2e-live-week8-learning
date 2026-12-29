/** 搜尋框：沒填關鍵字時在框下提示，清除後把焦點放回輸入框。 */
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
      input.value = input.value.trim();
      if (input.value) return;
      event.preventDefault();
      warn(true);
    });
    form.addEventListener("reset", () => {
      warn(false);
      input.focus();
    });
    input.addEventListener("input", () => warn(false));
    input.addEventListener("blur", () => warn(false));
  });
}
