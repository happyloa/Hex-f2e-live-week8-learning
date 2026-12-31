/** 課程介紹頁：章節導覽、展開介紹、全部展開。 */
export function startCoursePage() {
  startTabs();

  const intro = document.querySelector<HTMLElement>("[data-intro]");
  const more = intro?.querySelector<HTMLElement>("[data-intro-more]");
  more?.querySelector("button")?.addEventListener("click", () => {
    intro!.style.height = "auto";
    more.remove();
    // 按鈕不見了，焦點留在介紹裡，按 Tab 才會接著往下。
    intro!.tabIndex = -1;
    intro!.focus({ preventScroll: true });
  });

  const button = document.querySelector<HTMLButtonElement>("[data-expand-all]");
  const chapters = [...document.querySelectorAll<HTMLDetailsElement>("[data-chapters] details")];
  const allOpen = () => chapters.every((chapter) => chapter.open);
  button?.addEventListener("click", () => {
    const open = !allOpen();
    chapters.forEach((chapter) => (chapter.open = open));
  });
  chapters.forEach((chapter) =>
    chapter.addEventListener("toggle", () => {
      button!.textContent = allOpen() ? "全部收合" : "全部展開";
    }),
  );
}

function startTabs() {
  const nav = document.querySelector<HTMLElement>("[data-course-tabs]");
  const sentinel = document.querySelector<HTMLElement>("[data-tabs-sentinel]");
  if (!nav || !sentinel) return;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>("a")];
  const sections = links.map((link) => document.querySelector<HTMLElement>(link.hash)!);

  const update = () => {
    nav.toggleAttribute(
      "data-stuck",
      nav.getBoundingClientRect().top > sentinel.getBoundingClientRect().bottom + 1,
    );
    // 視窗高度不夠時，至少要包含點頁籤後標題停下來的位置。
    const line = Math.max(innerHeight * 0.35, 256);
    const index = Math.max(
      0,
      sections.findLastIndex((section) => section.getBoundingClientRect().top <= line),
    );
    links.forEach((link, position) =>
      position === index
        ? link.setAttribute("aria-current", "true")
        : link.removeAttribute("aria-current"),
    );
  };
  let frame = 0;
  addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
  // 第一次等瀏覽器排版完再讀位置，避免開頁時多排版一次。
  new IntersectionObserver((_, observer) => {
    observer.disconnect();
    update();
  }).observe(sentinel);
}
