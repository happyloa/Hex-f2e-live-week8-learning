/** 往下捲收起導覽列，往上捲再顯示，讓出空間給課程介紹頁的章節列。 */
export function startAutoHide(header: HTMLElement, closeMenus: () => void) {
  let last = scrollY;
  addEventListener(
    "scroll",
    () => {
      const distance = scrollY - last;
      if (Math.abs(distance) < 8) return;
      const hidden = distance > 0 && scrollY > 200;
      if (hidden) closeMenus();
      header.toggleAttribute("data-hidden", hidden);
      document.documentElement.toggleAttribute("data-header-hidden", hidden);
      last = scrollY;
    },
    { passive: true },
  );
}
