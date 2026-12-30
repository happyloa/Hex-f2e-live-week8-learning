/**
 * 示範用的狀態，存在瀏覽器的 localStorage。
 * 介面與 Svelte store 相同，Astro 頁面的 script 和 Svelte 元件共用同一份資料。
 */
export interface Store<T> {
  readonly initial: T;
  get(): T;
  set(value: T): void;
  update(change: (value: T) => T): void;
  subscribe(listener: (value: T) => void): () => void;
}

function persisted<T>(key: string, initial: T): Store<T> {
  const name = `learning:${key}`;
  const listeners = new Set<(value: T) => void>();

  const read = (): T => {
    try {
      const saved = localStorage.getItem(name);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch {
      return initial;
    }
  };
  let value = typeof localStorage === "undefined" ? initial : read();
  const notify = () => listeners.forEach((listener) => listener(value));

  const store: Store<T> = {
    initial,
    get: () => value,
    set(next) {
      value = next;
      try {
        localStorage.setItem(name, JSON.stringify(next));
      } catch {
        // 無痕模式或空間不足時，狀態只保留到離開頁面。
      }
      notify();
    },
    update: (change) => store.set(change(value)),
    subscribe(listener) {
      listeners.add(listener);
      listener(value);
      return () => listeners.delete(listener);
    },
  };

  // 其他分頁改了資料，或從上一頁快取回來時重新讀取。
  if (typeof window !== "undefined") {
    const refresh = () => {
      value = read();
      notify();
    };
    addEventListener("storage", (event) => {
      if (event.key === name || event.key === null) refresh();
    });
    addEventListener("pageshow", (event) => {
      if (event.persisted) refresh();
    });
  }
  return store;
}

export interface Member {
  name: string;
  email: string;
}

export interface Order {
  id: string;
  date: string;
  courses: string[];
  total: number;
  payment: string;
}

/** 使用者在課程頁提出的問題 */
export interface AskedQuestion {
  course: string;
  text: string;
  date: string;
}

export const member = persisted<Member | null>("member", null);
/** 設計稿的購物車有三堂課，當作初始內容。 */
export const cart = persisted<string[]>("cart", [
  "html-css-website",
  "responsive-web-design",
  "jquery-animation",
]);
/** 購物車中取消勾選的課程 */
export const unselected = persisted<string[]>("unselected", []);
export const favorites = persisted<string[]>("favorites", [
  "ui-design",
  "music-production",
]);
export const purchased = persisted<string[]>("purchased", [
  "python-basics",
  "javascript-essentials",
  "html-css-basics",
  "nodejs-backend",
]);
export const orders = persisted<Order[]>("orders", [
  {
    id: "L20240105083",
    date: "2024-01-05",
    courses: ["python-basics", "javascript-essentials"],
    total: 4960,
    payment: "信用卡一次付清",
  },
  {
    id: "L20231118246",
    date: "2023-11-18",
    courses: ["html-css-basics", "nodejs-backend"],
    total: 4960,
    payment: "LINE Pay",
  },
]);
export const questions = persisted<AskedQuestion[]>("questions", []);
export const notificationsRead = persisted<string[]>("notifications", []);

export function toggle(store: Store<string[]>, item: string): boolean {
  const added = !store.get().includes(item);
  store.update((list) =>
    added ? [...list, item] : list.filter((entry) => entry !== item),
  );
  return added;
}

export function addToCart(...slugs: string[]) {
  cart.update((list) => [...new Set([...list, ...slugs])]);
  unselected.update((list) => list.filter((slug) => !slugs.includes(slug)));
}

export function removeFromCart(...slugs: string[]) {
  cart.update((list) => list.filter((slug) => !slugs.includes(slug)));
  unselected.update((list) => list.filter((slug) => !slugs.includes(slug)));
}
