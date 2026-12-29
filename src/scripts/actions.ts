import { paths } from "@/lib/paths";
import { addToCart, cart, favorites, member, purchased, toggle } from "@/lib/store";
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
        showToast("已加入購物車");
      }
    } else if (buy) {
      if (purchased.get().includes(buy)) location.assign(paths.account);
      else {
        addToCart(buy);
        location.assign(paths.cart);
      }
    } else if (favorite) {
      if (!member.get())
        location.assign(`${paths.login}?next=${encodeURIComponent(location.pathname)}`);
      else showToast(toggle(favorites, favorite) ? "已加入收藏" : "已取消收藏");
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
  purchased.subscribe((list) =>
    document.querySelectorAll<HTMLElement>("[data-buy]").forEach((button) => {
      const owned = Boolean(member.get()) && list.includes(button.dataset.buy!);
      button.textContent = owned ? "前往上課" : "立即購買";
    }),
  );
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
