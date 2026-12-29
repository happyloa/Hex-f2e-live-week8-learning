import { cart, member, notificationsRead, purchased } from "@/lib/store";
import { paths } from "@/lib/paths";

export function startHeader() {
  const header = document.querySelector<HTMLElement>(".site-header");
  if (!header) return;
  const closeMenus = startMenus(header);
  startMobileMenu();
  startNotifications();
  startMember();
  if (header.hasAttribute("data-auto-hide")) startAutoHide(header, closeMenus);

  cart.subscribe((list) =>
    document.querySelectorAll<HTMLElement>("[data-cart-count]").forEach((badge) => {
      badge.textContent = String(list.length);
      badge.hidden = !list.length;
      badge.parentElement!.ariaLabel = `購物車，${list.length} 堂課程`;
    }),
  );
}

function startMenus(header: HTMLElement) {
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
    if (trigger.dataset.menu === "explore")
      trigger.addEventListener("pointerenter", () => void loadExplore(panelOf(trigger)), {
        once: true,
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

let explore: Promise<void> | undefined;

/** 分類大選單約有五十堂課，等使用者要看時才下載。 */
function loadExplore(panel: HTMLElement) {
  explore ??= (async () => {
    const response = await fetch(panel.dataset.source!);
    if (!response.ok) throw new Error(String(response.status));
    panel.innerHTML = await response.text();
    setupExplore(panel);
  })().catch(() => {
    explore = undefined;
    location.assign(paths.courses);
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

function startMobileMenu() {
  const dialog = document.querySelector<HTMLDialogElement>("#mobile-menu");
  if (!dialog) return;
  const root = dialog.querySelector<HTMLElement>("[data-menu-root]")!;
  const panels = [...dialog.querySelectorAll<HTMLElement>("[data-submenu-panel]")];
  const tabs = [...dialog.querySelectorAll<HTMLElement>("[role=tab]")];

  const show = (id?: string) => {
    root.hidden = Boolean(id);
    panels.forEach((panel) => (panel.hidden = panel.dataset.submenuPanel !== id));
  };
  dialog.addEventListener("click", (event) => {
    const target = event.target as Element;
    const submenu = target.closest<HTMLElement>("[data-submenu]");
    if (submenu) show(submenu.dataset.submenu);
    else if (target.closest("[data-submenu-back]")) show();
  });
  tabs.forEach((tab) =>
    tab.addEventListener("click", () =>
      tabs.forEach((item) => {
        item.setAttribute("aria-selected", String(item === tab));
        document.getElementById(item.getAttribute("aria-controls")!)!.hidden = item !== tab;
      }),
    ),
  );
  matchMedia("(width >= 64rem)").addEventListener("change", () => dialog.close());
}

function startNotifications() {
  const items = [...document.querySelectorAll<HTMLElement>("[data-notification]")];
  const ids = [...new Set(items.map((item) => item.dataset.notification!))];
  const readAll = document.querySelectorAll<HTMLButtonElement>("[data-read-all]");

  items.forEach((item) =>
    item.addEventListener("click", () =>
      notificationsRead.update((list) => [...new Set([...list, item.dataset.notification!])]),
    ),
  );
  readAll.forEach((button) => button.addEventListener("click", () => notificationsRead.set(ids)));
  notificationsRead.subscribe((list) => {
    items.forEach((item) =>
      item.toggleAttribute("data-read", list.includes(item.dataset.notification!)),
    );
    const done = ids.every((id) => list.includes(id));
    readAll.forEach((button) => (button.disabled = done));
    document.querySelectorAll<HTMLElement>("[data-unread-dot]").forEach((dot) => (dot.hidden = done));
  });
}

function startMember() {
  member.subscribe((current) => {
    document.documentElement.toggleAttribute("data-member", Boolean(current));
    if (current)
      document
        .querySelectorAll("[data-member-name]")
        .forEach((element) => (element.textContent = current.name));
  });
  document.querySelectorAll("[data-logout]").forEach((button) =>
    button.addEventListener("click", () => {
      member.set(null);
      location.assign(paths.home);
    }),
  );
}

/** 往下捲收起導覽列，往上捲再顯示，讓出空間給課程介紹頁的章節列。 */
function startAutoHide(header: HTMLElement, closeMenus: () => void) {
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
