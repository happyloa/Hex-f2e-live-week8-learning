/** 從課程卡進到課程介紹頁時，卡片的圖片放大成主圖。不支援跨頁轉場的瀏覽器照常換頁。 */
export function startCoverTransition() {
  let image: HTMLElement | null | undefined;
  let target = "";

  document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    image = link?.closest("article")?.querySelector<HTMLElement>("img");
    target = link?.pathname ?? "";
  });
  addEventListener("pageswap", (event) => {
    const next = event.activation?.entry?.url;
    if (!event.viewTransition || !next || !image) return;
    const { pathname } = new URL(next);
    if (pathname !== target || !/^\/courses\/[^/]+\/$/.test(pathname)) return;
    // 名稱在同一頁只能有一個，從課程頁點其他課程時，原本的主圖要先讓出來。
    const cover = document.querySelector<HTMLElement>(".course-cover");
    const card = image;
    if (cover) cover.style.viewTransitionName = "none";
    card.style.viewTransitionName = "course-cover";
    const reset = () => {
      card.style.viewTransitionName = "";
      if (cover) cover.style.viewTransitionName = "";
    };
    event.viewTransition.finished.then(reset, reset);
  });
}
