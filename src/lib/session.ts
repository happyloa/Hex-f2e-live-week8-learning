import { cart, favorites, member, purchased, removeFromCart } from "./store";
import { flash } from "./toast";

const PENDING = "learning-favorite";

/** 訪客按了收藏時先記下來，登入後自動完成。 */
export function rememberFavorite(slug: string) {
  try {
    sessionStorage.setItem(PENDING, slug);
  } catch {
    // 記不住就要使用者登入後再按一次。
  }
}

function takeFavorite() {
  try {
    const slug = sessionStorage.getItem(PENDING);
    sessionStorage.removeItem(PENDING);
    return slug;
  } catch {
    return null;
  }
}

/** 登入：接續登入前的收藏，並把買過的課程從購物車拿掉。 */
export function signIn(name: string, email: string, greeting: string) {
  member.set({ name, email });
  const messages = [`${name}，${greeting}`];

  const favorite = takeFavorite();
  if (favorite) {
    if (!favorites.get().includes(favorite)) favorites.update((list) => [...list, favorite]);
    messages.push("課程已加入收藏");
  }
  const owned = cart.get().filter((slug) => purchased.get().includes(slug));
  if (owned.length) {
    removeFromCart(...owned);
    messages.push("買過的課程已從購物車移除");
  }
  flash(messages.join("，"));
}

/** 用信箱 @ 前面的部分當顯示名稱：jessica.wang@… → Jessica */
export function nameFromEmail(email: string) {
  const [first = ""] = email.trim().split(/[@.+_-]/);
  return first ? first[0]!.toUpperCase() + first.slice(1, 20) : "Jessica";
}
