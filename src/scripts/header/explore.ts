import { paths } from "@/lib/paths";
import { member, purchased } from "@/lib/store";

let explore: Promise<void> | undefined;

/** 分類大選單約有五十堂課，等使用者要看時才下載。 */
export function loadExplore(panel: HTMLElement) {
  explore ??= (async () => {
    const response = await fetch(panel.dataset.source!);
    if (!response.ok) throw new Error(String(response.status));
    panel.innerHTML = await response.text();
    setupExplore(panel);
  })().catch(() => {
    explore = undefined;
    // 只是預先下載時失敗就算了，打開時會再試一次。
    if (!panel.hidden) location.assign(paths.courses);
  });
  return explore;
}

function setupExplore(panel: HTMLElement) {
  const tabs = [...panel.querySelectorAll<HTMLElement>("[data-category]")];
  const groups = [...panel.querySelectorAll<HTMLElement>("[data-category-panel]")];

  const showTopic = (group: HTMLElement, link: HTMLElement) => {
    const { topic = "", heading = "" } = link.dataset;
    group.querySelectorAll<HTMLElement>("[data-topic]").forEach((item) =>
      item.toggleAttribute("data-active", item === link),
    );
    group.querySelector("[data-panel-title]")!.textContent = `熱門${heading}課程`;
    let shown = 0;
    group.querySelectorAll<HTMLElement>("[data-topics]").forEach((item) => {
      const match = !topic || item.dataset.topics!.split("|").includes(topic);
      item.hidden = !match || shown >= 3;
      if (match) shown++;
    });
  };
  const showCategory = (tab: HTMLElement) => {
    tabs.forEach((item) => item.toggleAttribute("data-active", item === tab));
    groups.forEach((group) => {
      group.hidden = group.dataset.categoryPanel !== tab.dataset.category;
    });
  };

  tabs.forEach((tab) => {
    for (const type of ["pointerenter", "focus"])
      tab.addEventListener(type, () => showCategory(tab));
  });
  groups.forEach((group) =>
    group.querySelectorAll<HTMLElement>("[data-topic]").forEach((link) => {
      for (const type of ["pointerenter", "focus"])
        link.addEventListener(type, () => showTopic(group, link));
    }),
  );
  if (member.get())
    purchased.get().forEach((slug) =>
      panel.querySelectorAll(`[data-price="${slug}"]`).forEach((price) => {
        price.textContent = "已購買";
        price.classList.replace("text-primary", "text-neutral-60");
      }),
    );
}
