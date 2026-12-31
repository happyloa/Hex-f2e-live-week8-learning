<script lang="ts">
  import { tick } from "svelte";
  import { flip } from "svelte/animate";
  import { cubicOut } from "svelte/easing";
  import { prefersReducedMotion } from "svelte/motion";
  import { slide } from "svelte/transition";
  import type { CatalogItem } from "@/lib/images";
  import { formatPrice } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { paths } from "@/lib/paths";
  import { rememberFavorite } from "@/lib/session";
  import { cart, favorites, member, removeFromCart, toggle, unselected } from "@/lib/store";
  import { showToast } from "@/lib/toast";
  import OrderSummary from "./OrderSummary.svelte";

  interface Props {
    catalog: CatalogItem[];
    emptyImage: string;
  }

  let { catalog, emptyImage }: Props = $props();

  const slugs = live(cart);
  const skipped = live(unselected);
  const items = $derived(
    slugs.current.flatMap((slug) => catalog.find((item) => item.slug === slug) ?? []),
  );
  const selected = $derived(items.filter((item) => !skipped.current.includes(item.slug)));
  const total = $derived(selected.reduce((sum, item) => sum + item.price, 0));
  const all = $derived(items.length > 0 && selected.length === items.length);

  const toggleAll = () => unselected.set(all ? items.map((item) => item.slug) : []);

  const motion = $derived({ duration: prefersReducedMotion.current ? 0 : 280, easing: cubicOut });

  let list = $state<HTMLElement>();
  let homeLink = $state<HTMLElement>();

  /** 按復原時只放回這一堂，之後對其他課程的更動要留著。 */
  async function takeOut(slug: string, message: string, undo?: () => void) {
    const index = cart.get().indexOf(slug);
    const wasSkipped = unselected.get().includes(slug);
    // 按鈕會跟著課程消失，焦點移到相鄰的課程。正在收起的課程是 inert。
    const links = [...list!.querySelectorAll<HTMLElement>("li:not([inert]) h2 a")];
    const position = items.findIndex((item) => item.slug === slug);
    const next = links[position + 1] ?? links[position - 1];
    removeFromCart(slug);
    showToast(message, {
      label: "復原",
      run: () => {
        // 這段時間可能又在其他分頁加回來了。
        if (cart.get().includes(slug)) return;
        cart.update((slugs) => slugs.toSpliced(index, 0, slug));
        if (wasSkipped) unselected.update((slugs) => [...slugs, slug]);
        undo?.();
      },
    });
    await tick();
    (next ?? homeLink)?.focus({ preventScroll: true });
  }
  const remove = (slug: string) => takeOut(slug, "已從購物車移除");
  function save(slug: string) {
    if (!member.get()) {
      rememberFavorite(slug, true);
      location.assign(`${paths.login}?next=${encodeURIComponent(paths.cart)}`);
      return;
    }
    const saved = favorites.get().includes(slug);
    if (!saved) toggle(favorites, slug);
    takeOut(slug, "已移至收藏", () => {
      if (!saved) favorites.update((slugs) => slugs.filter((item) => item !== slug));
    });
  }

  /** 文字按鈕的可點範圍往外延伸，不影響排版 */
  const action = "-mx-3 px-3 transition-colors max-lg:-my-3 max-lg:py-3 lg:-my-1 lg:py-1";
</script>

<div class="lg:shell flex flex-col gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
  {#if items.length}
    <section class="bg-white lg:rounded-card" aria-label="購物車課程">
      <label class="flex items-center gap-2 border-b border-neutral-40 px-3 pt-4 pb-3.75 lg:px-6">
        <input
          type="checkbox"
          class="check"
          checked={all}
          indeterminate={selected.length > 0 && !all}
          onchange={toggleAll}
        />
        全選
      </label>
      <ul class="px-3 lg:px-6" bind:this={list}>
        {#each items as item, index (item.slug)}
          <li
            animate:flip={motion}
            out:slide={motion}
            class="grid grid-cols-[1.5rem_1fr] gap-x-4 border-b border-neutral-40 py-4 last:border-0 sm:max-lg:grid-cols-[1.5rem_12.5rem_1fr] sm:max-lg:grid-rows-[auto_auto_1fr] lg:not-last:pb-7.75 lg:grid-cols-[1.5rem_8rem_minmax(0,18rem)_1fr_auto] xl:grid-cols-[1.5rem_12.5rem_minmax(0,18rem)_1fr_auto] lg:items-center lg:gap-x-3 lg:py-8"
          >
            <input
              type="checkbox"
              class="check"
              aria-label={`選取${item.title}`}
              checked={!skipped.current.includes(item.slug)}
              onchange={() => toggle(unselected, item.slug)}
            />
            <a href={paths.course(item.slug)} tabindex="-1" aria-hidden="true" class="sm:max-lg:row-span-3 lg:ml-4 lg:w-32 xl:w-50">
              <img
                src={item.image}
                alt=""
                width="400"
                height="224"
                fetchpriority={index === 0 ? "high" : "auto"}
                class="aspect-[311/174] w-full rounded-lg object-cover lg:aspect-[25/14]"
              />
            </a>
            <h2 class="text-body leading-normal text-neutral-80 max-sm:col-start-2 max-sm:mt-3 sm:max-lg:col-start-3 lg:ml-4 lg:text-h6 lg:leading-[1.2]">
              <a href={paths.course(item.slug)} class="transition-colors hover:text-primary">{item.title}</a>
            </h2>
            <p class="font-semibold whitespace-nowrap text-black max-sm:col-start-2 max-lg:mt-1 sm:max-lg:col-start-3 lg:ml-7.75">
              {formatPrice(item.price)}
            </p>
            <p class="flex justify-end gap-12 max-lg:text-body2 max-sm:col-start-2 max-sm:mt-7 max-sm:mr-4 max-sm:pb-2.75 sm:max-lg:col-start-3 sm:max-lg:self-end lg:flex-col lg:items-end lg:gap-2">
              <button type="button" class={[action, "hover:text-primary"]} onclick={() => save(item.slug)}>
                移至收藏
              </button>
              <button type="button" class={[action, "hover:text-alert"]} onclick={() => remove(item.slug)}>
                刪除
              </button>
            </p>
          </li>
        {/each}
      </ul>
    </section>
  {:else}
    <section class="grid content-start justify-items-center bg-white px-6 pt-27.25 pb-26.75 text-center max-lg:mb-2 lg:h-124.5 lg:rounded-card lg:pt-27 lg:pb-0">
      <img src={emptyImage} alt="" width="150" height="155" />
      <p class="mt-6 font-semibold">購物車還沒有商品，立即逛逛！</p>
      <a bind:this={homeLink} href={paths.home} class="btn btn-primary mt-6 w-56">前往首頁</a>
    </section>
  {/if}

  <OrderSummary
    count={selected.length}
    {total}
    label="前往結帳"
    disabled={!selected.length}
    onaction={() => location.assign(paths.checkout)}
  />
</div>
