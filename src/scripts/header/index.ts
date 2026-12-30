import { cart } from "@/lib/store";
import { startAutoHide } from "./auto-hide";
import { startMember } from "./member";
import { startMenus } from "./menus";
import { startMobileMenu } from "./mobile-menu";
import { startNotifications } from "./notifications";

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
