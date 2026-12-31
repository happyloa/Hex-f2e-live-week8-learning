export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 篩選或換頁後，新出現的項目依序淡入。 */
export function enter(elements: Element[]) {
  if (reducedMotion()) return;
  elements.forEach((element, index) =>
    element.animate(
      [
        { opacity: 0, transform: "translateY(0.75rem)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: 360,
        delay: Math.min(index, 8) * 30,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      },
    ),
  );
}
