/** 往下捲收起導覽列，往上捲再顯示，讓出空間給課程介紹頁的章節列。 */
export function startAutoHide(header: HTMLElement, closeMenus: () => void) {
  let last = scrollY;
  const toggle = (hidden: boolean) => {
    header.toggleAttribute("data-hidden", hidden);
    document.documentElement.toggleAttribute("data-header-hidden", hidden);
  };
  addEventListener(
    "scroll",
    () => {
      const distance = scrollY - last;
      if (Math.abs(distance) < 8) return;
      const hidden = distance > 0 && scrollY > 200;
      if (hidden) closeMenus();
      toggle(hidden);
      last = scrollY;
    },
    { passive: true },
  );
  // 用 Tab 移進導覽列時要看得到焦點。
  header.addEventListener("focusin", () => toggle(false));
}
