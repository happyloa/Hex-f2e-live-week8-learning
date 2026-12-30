/** 橫向捲動列的箭頭與指示點。捲動本身交給瀏覽器，手機可以直接滑。 */
export function startCarousels() {
  document.querySelectorAll<HTMLElement>("[data-carousel]").forEach(setup);
}

function setup(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>("[data-track]");
  if (!track) return;
  const previous = root.querySelector<HTMLButtonElement>("[data-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-next]");
  const dots = root.querySelector<HTMLElement>("[data-dots]");

  const items = () =>
    [...track.children].filter((item) => (item as HTMLElement).offsetWidth) as HTMLElement[];
  const range = () => track.scrollWidth - track.clientWidth;
  /** 到頭後再按就回到另一端，箭頭不會變灰 */
  const loop = "loop" in root.dataset;

  const move = (direction: number) => {
    const max = range();
    if (loop && (direction < 0 ? track.scrollLeft < 2 : track.scrollLeft > max - 2)) {
      track.scrollTo({ left: direction < 0 ? max : 0 });
      return;
    }
    const [first] = items();
    if (!first) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0");
    const count = Math.max(1, Math.floor((track.clientWidth + 1) / step));
    // 手機與平板一次換一整頁，桌機的單列課程一次換一張。
    const amount = root.dataset.carousel === "page" ? count : 1;
    track.scrollBy({ left: direction * step * amount });
  };

  const pages = () =>
    range() < 2 ? 1 : Math.min(3, Math.max(2, Math.round(track.scrollWidth / track.clientWidth)));

  const update = () => {
    const max = range();
    if (previous) {
      previous.hidden = max < 2;
      previous.disabled = !loop && track.scrollLeft < 2;
    }
    if (next) {
      next.hidden = max < 2;
      next.disabled = !loop && track.scrollLeft > max - 2;
    }
    if (!dots) return;
    const total = pages();
    dots.hidden = total < 2;
    if (dots.childElementCount !== total)
      dots.replaceChildren(
        ...Array.from({ length: total }, (_, index) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "dot";
          dot.ariaLabel = `第 ${index + 1} 頁`;
          dot.addEventListener("click", () =>
            track.scrollTo({ left: (range() * index) / (total - 1) }),
          );
          return dot;
        }),
      );
    const active = max < 2 ? 0 : Math.round((track.scrollLeft / max) * (total - 1));
    [...dots.children].forEach((dot, index) =>
      index === active
        ? dot.setAttribute("aria-current", "true")
        : dot.removeAttribute("aria-current"),
    );
  };

  previous?.addEventListener("click", () => move(-1));
  next?.addEventListener("click", () => move(1));
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  new ResizeObserver(update).observe(track);
  new MutationObserver(() => {
    track.scrollTo({ left: 0, behavior: "instant" });
    update();
  }).observe(track, { attributeFilter: ["hidden"], childList: true, subtree: true });
}
