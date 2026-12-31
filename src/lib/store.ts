import type { Invoice } from "./checkout";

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

const sameShape = (value: unknown, initial: unknown) =>
  value !== null &&
  (initial === null ? typeof value === "object" : typeof value === typeof initial) &&
  Array.isArray(value) === Array.isArray(initial);

function persisted<T>(key: string, initial: T): Store<T> {
  const name = `learning:${key}`;
  const listeners = new Set<(value: T) => void>();

  // 存的內容可能是舊版格式或被改過，形狀不對就用初始值。瀏覽器封鎖 localStorage 時也一樣。
  const read = (): T => {
    try {
      const saved = JSON.parse(localStorage.getItem(name) ?? "null") as T;
      return sameShape(saved, initial) ? saved : initial;
    } catch {
      return initial;
    }
  };
  let value = typeof window === "undefined" ? initial : read();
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
  /** 含手續費 */
  total: number;
  payment: string;
  fee?: number;
}

/** 使用者在課程頁提出的問題 */
export interface AskedQuestion {
  course: string;
  text: string;
  date: string;
}

/** 一堂課的學習進度，單元用整堂課從 0 開始的順序編號 */
export interface Progress {
  done: number[];
  /** 上次看到的單元與秒數 */
  last: number;
  time: number;
}

/** 上課時記下的筆記 */
export interface Note {
  id: string;
  course: string;
  unit: number;
  time: number;
  text: string;
}

/** 使用者對課程的評價，每堂課一則 */
export interface OwnReview {
  course: string;
  rating: number;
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
const firstUnits = (count: number) => Array.from({ length: count }, (_, index) => index);
export const noProgress: Progress = { done: [], last: 0, time: 0 };
/** 示範帳號的四堂課：一堂上完、兩堂上到一半、一堂還沒開始。 */
export const progress = persisted<Record<string, Progress>>("progress", {
  "html-css-basics": { done: firstUnits(36), last: 35, time: 0 },
  "python-basics": { done: firstUnits(14), last: 14, time: 128 },
  "javascript-essentials": { done: firstUnits(5), last: 5, time: 0 },
});
/** 帳號是否帶有示範內容。註冊的新帳號是空的，用登入進來的帳號才有。 */
export const sample = persisted<boolean>("sample", true);
/** 上次結帳填的發票資料 */
export const lastInvoice = persisted<Invoice | null>("invoice", null);
export const notes = persisted<Note[]>("notes", []);
export const reviews = persisted<OwnReview[]>("reviews", []);
/** 最近搜尋過的關鍵字，新的在前面 */
export const searches = persisted<string[]>("searches", []);
export const notificationsRead = persisted<string[]>("notifications", []);

export function toggle(store: Store<string[]>, item: string): boolean {
  const added = !store.get().includes(item);
  store.update((list) =>
    added ? [...list, item] : list.filter((entry) => entry !== item),
  );
  return added;
}

/** 登入後才看得到買過的課程。 */
export const owns = (slug: string) => Boolean(member.get()) && purchased.get().includes(slug);

export function addToCart(...slugs: string[]) {
  cart.update((list) => [...new Set([...list, ...slugs])]);
  unselected.update((list) => list.filter((slug) => !slugs.includes(slug)));
}

export function removeFromCart(...slugs: string[]) {
  cart.update((list) => list.filter((slug) => !slugs.includes(slug)));
  unselected.update((list) => list.filter((slug) => !slugs.includes(slug)));
}
