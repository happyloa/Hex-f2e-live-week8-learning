/** 手機選單：分類裡的主題、「探索、我的會員」兩個分頁，以及按圖示才展開的搜尋列。 */
export function startMobileMenu() {
  const dialog = document.querySelector<HTMLDialogElement>("#mobile-menu");
  if (!dialog) return;
  const root = dialog.querySelector<HTMLElement>("[data-menu-root]")!;
  const panels = [...dialog.querySelectorAll<HTMLElement>("[data-submenu-panel]")];
  const tabs = [...dialog.querySelectorAll<HTMLElement>("[role=tab]")];

  const show = (id?: string) => {
    root.hidden = Boolean(id);
    panels.forEach((panel) => (panel.hidden = panel.dataset.submenuPanel !== id));
  };
  const search = dialog.querySelector<HTMLElement>("#menu-search")!;
  const opener = dialog.querySelector<HTMLElement>("[data-menu-search]")!;
  const toggleSearch = (open: boolean) => {
    search.hidden = !open;
    opener.setAttribute("aria-expanded", String(open));
  };
  dialog.addEventListener("close", () => toggleSearch(false));
  dialog.addEventListener("click", (event) => {
    const target = event.target as Element;
    const submenu = target.closest<HTMLElement>("[data-submenu]");
    if (submenu) show(submenu.dataset.submenu);
    else if (target.closest("[data-submenu-back]")) show();
    else if (target.closest("[data-menu-search]")) {
      toggleSearch(true);
      search.querySelector("input")!.focus();
    } else if (target.closest("[data-menu-search-close]")) {
      toggleSearch(false);
      opener.focus();
    }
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
