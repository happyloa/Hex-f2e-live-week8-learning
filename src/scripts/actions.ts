import { paths } from "@/lib/paths";
import { rememberFavorite } from "@/lib/session";
import { addToCart, cart, favorites, member, noProgress, owns, progress, purchased, toggle } from "@/lib/store";
import { showToast } from "@/lib/toast";

/**
 * 頁面上帶有 data-* 的共用按鈕：加入購物車、立即購買、收藏、分享、開關對話框。
 * 只在 document 掛一個監聽器，後來才載入的內容也適用。
 */
export function startActions() {
  document.addEventListener("click", (event) => {
    const target = event.target as Element;
    const button = target.closest<HTMLElement>(
      "[data-add-cart],[data-buy],[data-favorite],[data-share],[data-open-dialog],[data-close-dialog]",
    );
    if (!button) {
      // 點到對話框外側（背景）時關閉。
      if (target instanceof HTMLDialogElement && target.hasAttribute("data-dismissible"))
        target.close();
      return;
    }
    const { addCart, buy, favorite, openDialog } = button.dataset;

    if (addCart) {
      if (cart.get().includes(addCart)) location.assign(paths.cart);
      else {
        addToCart(addCart);
        showToast("已加入購物車", { label: "查看", run: () => location.assign(paths.cart) });
      }
    } else if (buy) {
      if (owns(buy)) location.assign(paths.learn(buy));
      else {
        addToCart(buy);
        location.assign(paths.cart);
      }
    } else if (favorite) {
      if (!member.get()) {
        rememberFavorite(favorite);
        location.assign(`${paths.login}?next=${encodeURIComponent(location.pathname + location.search)}`);
      } else if (toggle(favorites, favorite)) showToast("已加入收藏");
      else
        showToast("已取消收藏", {
          label: "復原",
          run: () => favorites.update((list) => [...new Set([...list, favorite])]),
        });
    } else if (button.hasAttribute("data-share")) void share();
    else if (openDialog)
      (document.getElementById(openDialog) as HTMLDialogElement | null)?.showModal();
    else button.closest("dialog")?.close();
  });

  favorites.subscribe((list) =>
    document.querySelectorAll<HTMLElement>("[data-favorite]").forEach((button) => {
      const active = Boolean(member.get()) && list.includes(button.dataset.favorite!);
      button.setAttribute("aria-pressed", String(active));
      const label = button.querySelector("[data-favorite-label]");
      if (label) label.textContent = active ? "已收藏" : "收藏課程";
    }),
  );
  cart.subscribe((list) =>
    document.querySelectorAll<HTMLElement>("[data-add-cart]").forEach((button) => {
      const added = list.includes(button.dataset.addCart!);
      button.toggleAttribute("data-added", added);
      button.ariaLabel = added ? "已在購物車，前往查看" : "加入購物車";
    }),
  );
  // 買過的課程不再顯示價格，改成學習進度和上課按鈕。
  const hasStarted = (slug: string) => {
    const { done, last, time } = progress.get()[slug] ?? noProgress;
    return done.length > 0 || last > 0 || time > 0;
  };
  const showOwned = () => {
    document.querySelectorAll<HTMLElement>("[data-buy]").forEach((button) => {
      const slug = button.dataset.buy!;
      button.textContent = !owns(slug)
        ? "立即購買"
        : button.closest("[data-not-started]")
          ? "查看開課進度"
          : hasStarted(slug)
            ? "繼續上課"
            : "前往上課";
    });
    document.querySelectorAll<HTMLElement>("[data-purchase]").forEach((card) => {
      const slug = card.dataset.purchase!;
      card.toggleAttribute("data-owned", owns(slug));
      const text = card.querySelector("[data-owned-text]");
      const units = Number(card.dataset.units);
      if (!text) return;
      const done = (progress.get()[slug] ?? noProgress).done.length;
      text.textContent = !units
        ? "募資中，開課後會通知你"
        : hasStarted(slug)
          ? `已完成 ${Math.min(done, units)} / ${units} 個單元`
          : "還沒開始上課";
      card.querySelector<HTMLElement>("[data-owned-bar]")!.style.width =
        `${units ? Math.min(100, (done / units) * 100) : 0}%`;
    });
  };
  purchased.subscribe(showOwned);
  progress.subscribe(showOwned);
  member.subscribe(showOwned);
}

async function share() {
  const data = { title: document.title, url: location.href };
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share(data);
    else {
      await navigator.clipboard.writeText(data.url);
      showToast("已複製課程網址");
    }
  } catch (error) {
    if ((error as DOMException).name !== "AbortError") showToast("無法複製，請手動複製網址");
  }
}
