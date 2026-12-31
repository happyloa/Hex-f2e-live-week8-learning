<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { ClassValue } from "svelte/elements";
  import type { Unit } from "@/data/course-content";
  import Icon from "../Icon.svelte";

  interface Props {
    /** 各章節的名稱 */
    titles: string[];
    units: (Unit & { index: number; chapter: number })[];
    /** 完成的單元編號 */
    done: number[];
    current: number;
    onselect: (index: number) => void;
    class?: ClassValue;
  }

  let { titles, units, done, current, onselect, class: className }: Props = $props();

  /** 一進頁面先直接跳到上次的單元，之後展開章節和捲動才有動畫 */
  let settled = $state(false);
  let sidebar: HTMLElement | undefined = $state();

  const percent = $derived(Math.round((done.length / units.length) * 100));
  /** 每個單元是否完成、這一章完成幾個 */
  const groups = $derived(
    titles.map((title, index) => {
      const list = units
        .filter((item) => item.chapter === index)
        .map((item) => ({ ...item, checked: done.includes(item.index) }));
      return { title, list, finished: list.filter(({ checked }) => checked).length };
    }),
  );

  // 換單元時，單元列表捲到目前這一個，只捲列表，不動整頁。
  $effect(() => {
    const item = sidebar?.querySelector<HTMLElement>(`[data-unit="${current}"]`);
    if (!sidebar || !item || sidebar.scrollHeight <= sidebar.clientHeight) return;
    const offset = item.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
    sidebar.scrollBy({ top: offset - sidebar.clientHeight / 3, behavior: untrack(() => settled) ? "auto" : "instant" });
  });

  onMount(() => {
    const timer = setTimeout(() => (settled = true), 400);
    return () => clearTimeout(timer);
  });
</script>

<aside
  class={["overflow-hidden rounded-card bg-white lg:sticky lg:top-22 lg:flex lg:max-h-[calc(100dvh-7rem)] lg:flex-col", className]}
  aria-label="課程單元"
>
  <div class="shrink-0 border-b border-neutral-40 p-4 lg:px-6">
    <p class="flex items-baseline justify-between">
      <span class="font-semibold text-black">學習進度</span>
      <span class="text-body2">已完成 {done.length} / {units.length}</span>
    </p>
    <div
      class="mt-3 h-2 overflow-hidden rounded-full bg-neutral-40"
      role="progressbar"
      aria-label="學習進度"
      aria-valuenow={percent}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="bar h-full rounded-full bg-primary" style="width:{percent}%"></div>
    </div>
  </div>
  <div class={["scroll-area lg:grow", !settled && "settling"]} bind:this={sidebar}>
    {#each groups as { title, list, finished }, index (index)}
      <details class="border-b border-neutral-40 last:border-0" open={index === units[current]?.chapter}>
        <summary class="flex min-h-14 list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-neutral-10 lg:px-6">
          <span class="min-w-0 grow">
            <span class="block font-semibold text-black">{title}</span>
            <span class="text-body2">{finished} / {list.length}</span>
          </span>
          <Icon name="down" class="chevron size-6 text-black transition-transform duration-300" />
        </summary>
        <ul class="pb-2">
          {#each list as item (item.index)}
            <li>
              <button
                type="button"
                data-unit={item.index}
                aria-current={item.index === current ? "true" : undefined}
                class="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-primary-10 aria-[current=true]:bg-primary-10 aria-[current=true]:font-semibold aria-[current=true]:text-primary-120 lg:px-6"
                onclick={() => onselect(item.index)}
              >
                <span
                  class={[
                    "grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-300",
                    item.checked ? "border-primary bg-primary text-white" : "border-neutral-60",
                  ]}
                >
                  {#if item.checked}<Icon name="check" class="size-3.5" /><span class="sr-only">已完成</span>{/if}
                </span>
                <span class="min-w-0 grow">{item.title}</span>
                <span class="shrink-0 text-body2 font-normal tabular-nums">{item.kind === "video" ? item.duration : "作業"}</span>
              </button>
            </li>
          {/each}
        </ul>
      </details>
    {/each}
  </div>
</aside>

<style>
  .bar {
    transition: width 0.6s var(--ease-out);
  }
  .settling :global(details::details-content),
  .settling :global(.chevron) {
    transition: none;
  }
</style>
