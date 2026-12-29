const INTERVAL = 6000;
/** 拖曳超過幾 px 才換張 */
const SWIPE = 40;

/** 首頁主視覺：左右滑動的循環輪播。滑鼠停留、鍵盤操作或偏好減少動態時不自動播放。 */
export function startHero() {
  const root = document.querySelector<HTMLElement>("[data-hero]");
  if (!root) return;
  const originals = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const count = originals.length;
  // 多複製一組，換邊的那張才能在畫面外移動，兩側不會突然出現或消失。
  const copies = originals.map((slide) => slide.cloneNode(true) as HTMLElement);
  originals.at(-1)!.after(...copies);
  const slides = [...originals, ...copies];
  const dots = [...root.querySelectorAll<HTMLElement>("[data-hero-dot]")];
  let current = 0;
  let timer: ReturnType<typeof setInterval> | undefined;

  /** 和目前這張差幾張：0 是目前，1 是右邊，-1 是左邊。 */
  const offsetOf = (index: number) =>
    ((index - current + 2 + slides.length) % slides.length) - 2;

  const render = () => {
    slides.forEach((slide, index) => {
      const offset = offsetOf(index);
      const previous = Number(slide.style.getPropertyValue("--offset"));
      slide.toggleAttribute("data-wrap", Math.abs(offset - previous) > 1);
      slide.style.setProperty("--offset", String(offset));
      slide.toggleAttribute("data-current", offset === 0);
      slide.inert = offset !== 0;
    });
    dots.forEach((dot, index) =>
      index === current % count
        ? dot.setAttribute("aria-current", "true")
        : dot.removeAttribute("aria-current"),
    );
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 手機點過之後會一直算停留在上面，所以只有滑鼠才看 :hover。
  const paused = matchMedia("(hover: hover)").matches
    ? ":hover, [data-dragging], :has(:focus-visible)"
    : "[data-dragging], :has(:focus-visible)";
  /** 每次換張後重新計時。 */
  const play = () => {
    clearInterval(timer);
    if (still) return;
    timer = setInterval(() => {
      if (!document.hidden && !root.matches(paused)) move(1);
    }, INTERVAL);
  };

  const ready = () => root.setAttribute("data-ready", "");
  if (document.readyState === "complete") setTimeout(ready, 2000);
  else addEventListener("load", () => setTimeout(ready, 2000), { once: true });

  const move = (step: number) => {
    ready();
    current = (current + step + slides.length) % slides.length;
    render();
    play();
  };

  root.querySelector("[data-hero-prev]")?.addEventListener("click", () => move(-1));
  root.querySelector("[data-hero-next]")?.addEventListener("click", () => move(1));
  dots.forEach((dot, index) =>
    dot.addEventListener("click", () => {
      // 選比較短的方向
      const step = (index - (current % count) + count) % count;
      if (step) move(step > count / 2 ? step - count : step);
    }),
  );

  // 觸控時圖片跟著手指移動，放開後滑到定位。
  let startX = 0;
  let distance = 0;
  root.addEventListener(
    "touchstart",
    (event) => {
      ready();
      startX = event.touches[0]!.clientX;
      distance = 0;
    },
    { passive: true },
  );
  root.addEventListener(
    "touchmove",
    (event) => {
      distance = event.touches[0]!.clientX - startX;
      root.setAttribute("data-dragging", "");
      root.style.setProperty("--drag", `${distance}px`);
    },
    { passive: true },
  );
  const release = (swipe: boolean) => {
    root.removeAttribute("data-dragging");
    root.style.removeProperty("--drag");
    if (swipe && Math.abs(distance) > SWIPE) move(distance < 0 ? 1 : -1);
    distance = 0;
  };
  root.addEventListener("touchend", () => release(true));
  // 改成上下捲動頁面時，瀏覽器會取消這次觸控。
  root.addEventListener("touchcancel", () => release(false));

  render();
  play();
}
