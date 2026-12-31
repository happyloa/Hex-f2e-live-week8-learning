import {
  cart,
  favorites,
  lastInvoice,
  member,
  notes,
  orders,
  progress,
  purchased,
  questions,
  removeFromCart,
  reviews,
  sample,
} from "./store";
import { paths } from "./paths";
import { flash } from "./toast";

const PENDING = "learning-favorite";

/** 訪客按了收藏時先記下來，登入後自動完成。從購物車移過去的，登入後也要移出購物車。 */
export function rememberFavorite(slug: string, fromCart = false) {
  try {
    sessionStorage.setItem(PENDING, JSON.stringify({ slug, fromCart }));
  } catch {
    // 記不住就要使用者登入後再按一次。
  }
}

function takeFavorite() {
  try {
    const saved = sessionStorage.getItem(PENDING);
    sessionStorage.removeItem(PENDING);
    return JSON.parse(saved ?? "null") as { slug: string; fromCart: boolean } | null;
  } catch {
    return null;
  }
}

/** 新帳號沒有課程、訂單和學習記錄。 */
function startEmpty() {
  sample.set(false);
  purchased.set([]);
  orders.set([]);
  progress.set({});
  favorites.set([]);
  questions.set([]);
  notes.set([]);
  reviews.set([]);
  lastInvoice.set(null);
}

/** 示範帳號第一次登入時，購物車裡的課程當作還沒買過，才能走完結帳。 */
function startSample() {
  if (purchased.get() !== purchased.initial) return;
  const wanted = (slug: string) => cart.get().includes(slug);
  purchased.update((list) => list.filter((slug) => !wanted(slug)));
  orders.update((list) =>
    list.flatMap((order) => {
      const courses = order.courses.filter((slug) => !wanted(slug));
      // 示範訂單裡每堂課的價格都一樣。
      const total = (order.total / order.courses.length) * courses.length;
      return courses.length ? [{ ...order, courses, total }] : [];
    }),
  );
  progress.update((saved) =>
    Object.fromEntries(Object.entries(saved).filter(([slug]) => !wanted(slug))),
  );
}

/** 登入或註冊：接續登入前的收藏，並把買過的課程從購物車拿掉。 */
export function signIn(name: string, email: string, isNew = false) {
  if (isNew) startEmpty();
  else startSample();
  member.set({ name, email });
  const greeting = isNew ? "帳號建立好了" : "歡迎回來";
  const messages = [`${name}，${greeting}`];

  const favorite = takeFavorite();
  if (favorite) {
    const { slug, fromCart } = favorite;
    if (!favorites.get().includes(slug)) favorites.update((list) => [...list, slug]);
    // 登入後要去結帳，代表改變主意要買了，課程留在購物車。
    const moved = fromCart && new URLSearchParams(location.search).get("next") === paths.cart;
    if (moved) removeFromCart(slug);
    messages.push(moved ? "課程已移至收藏" : "課程已加入收藏");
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
