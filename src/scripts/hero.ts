const INTERVAL = 6000;
const positions = ["current", "next", "previous"] as const;

/** 首頁主視覺：三張輪播，滑鼠停留、取得焦點或偏好減少動態時不自動播放。 */
export function startHero() {
  const root = document.querySelector<HTMLElement>("[data-hero]");
  if (!root) return;
  const slides = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const dots = [...root.querySelectorAll<HTMLElement>("[data-hero-dot]")];
  let current = 0;

  const show = (index: number) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const next = positions[(position - current + slides.length) % slides.length]!;
      const wraps =
        slide.dataset.position !== "current" && next !== "current" && slide.dataset.position !== next;
      slide.toggleAttribute("data-wrap", wraps);
      slide.dataset.position = next;
      slide.inert = next !== "current";
    });
    dots.forEach((dot, position) =>
      position === current
        ? dot.setAttribute("aria-current", "true")
        : dot.removeAttribute("aria-current"),
    );
  };

  root.querySelector("[data-hero-prev]")?.addEventListener("click", () => show(current - 1));
  root.querySelector("[data-hero-next]")?.addEventListener("click", () => show(current + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => show(index)));

  let startX = 0;
  root.addEventListener("touchstart", (event) => (startX = event.touches[0]!.clientX), {
    passive: true,
  });
  root.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0]!.clientX - startX;
    if (Math.abs(distance) > 40) show(current + (distance < 0 ? 1 : -1));
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  setInterval(() => {
    if (!document.hidden && !root.matches(":hover, :focus-within")) show(current + 1);
  }, INTERVAL);
}
