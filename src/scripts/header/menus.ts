import { loadExplore } from "./explore";

/** 桌機導覽列的下拉選單，回傳關閉所有選單的函式。 */
export function startMenus(header: HTMLElement) {
  const backdrop = document.querySelector<HTMLElement>("[data-menu-backdrop]")!;
  const triggers = [...header.querySelectorAll<HTMLElement>("[data-menu]")];
  const panelOf = (trigger: HTMLElement) =>
    document.getElementById(trigger.getAttribute("aria-controls")!)!;

  const close = () => {
    triggers.forEach((trigger) => {
      trigger.setAttribute("aria-expanded", "false");
      panelOf(trigger).hidden = true;
    });
    delete backdrop.dataset.open;
  };
  const open = (trigger: HTMLElement) => {
    close();
    trigger.setAttribute("aria-expanded", "true");
    panelOf(trigger).hidden = false;
    backdrop.dataset.open = "";
    if (trigger.dataset.menu === "explore") void loadExplore(panelOf(trigger));
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      if (trigger.ariaExpanded === "true") close();
      else open(trigger);
    });
    if (trigger.dataset.menu !== "explore") return;
    for (const type of ["pointerenter", "focus"])
      trigger.addEventListener(type, () => void loadExplore(panelOf(trigger)), { once: true });
    // 探索是連結，瀏覽器不會把空白鍵當成點擊。
    trigger.addEventListener("keydown", (event) => {
      if (event.key !== " ") return;
      event.preventDefault();
      trigger.click();
    });
  });
  backdrop.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    const active = triggers.find((trigger) => trigger.ariaExpanded === "true");
    if (event.key !== "Escape" || !active) return;
    close();
    active.focus();
  });
  header.addEventListener("focusout", (event) => {
    const active = triggers.find((trigger) => trigger.ariaExpanded === "true");
    const next = event.relatedTarget as Node | null;
    if (active && next && !panelOf(active).contains(next) && next !== active) close();
  });
  return close;
}
