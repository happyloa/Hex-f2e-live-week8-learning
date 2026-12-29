import { onMount } from "svelte";
import type { Store } from "./store";

/**
 * 讓 Svelte 元件讀取 store。
 * 伺服器輸出與第一次繪製都用初始值，掛載後才換成瀏覽器裡的資料，避免 hydration 不一致。
 */
export function live<T>(store: Store<T>): { readonly current: T } {
  let value = $state.raw(store.initial);
  onMount(() => store.subscribe((next) => (value = next)));
  return {
    get current() {
      return value;
    },
  };
}
