/** 區塊進入畫面時淡入，每個只播放一次。 */
export function startReveal() {
  const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
  if (!elements.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.shown = "";
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  elements.forEach((element) => observer.observe(element));
}
