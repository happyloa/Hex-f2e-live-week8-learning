<script lang="ts">
  import type { CatalogItem } from "@/lib/images";
  import { formatDate, formatPrice } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { paths } from "@/lib/paths";
  import { orders } from "@/lib/store";
  import Icon from "./Icon.svelte";

  let { catalog, emptyImage }: { catalog: CatalogItem[]; emptyImage: string } = $props();
  const list = live(orders);
</script>

<ul class="grid gap-4">
  {#each list.current as order, index (order.id)}
    <li>
      <details class="group overflow-hidden rounded-card border border-neutral-40 bg-white" open={index === 0}>
        <summary
          class="grid list-none grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 p-4 transition-colors hover:bg-neutral-10 lg:grid-cols-[1fr_9rem_9rem_8rem_auto] lg:px-6"
        >
          <span class="font-semibold text-black">{order.id}</span>
          <time datetime={order.date} class="max-lg:col-start-1 max-lg:text-body2">{formatDate(order.date)}</time>
          <span class="max-lg:col-start-1 max-lg:text-body2">{order.payment}</span>
          <b class="font-semibold text-black max-lg:col-start-1 lg:text-right">{formatPrice(order.total)}</b>
          <Icon
            name="down"
            class="size-6 text-black transition-transform duration-300 group-open:rotate-180 max-lg:col-start-2 max-lg:row-span-4 max-lg:row-start-1"
          />
        </summary>
        <ul class="border-t border-neutral-40 px-4 lg:px-6">
          {#each order.courses.flatMap((slug) => catalog.find((item) => item.slug === slug) ?? []) as item (item.slug)}
            <li class="flex items-center gap-4 border-b border-neutral-40 py-4 last:border-0 max-[22.5rem]:gap-3">
                <img src={item.image} alt="" width="100" height="56" loading="lazy" class="h-14 w-25 rounded-md object-cover max-[22.5rem]:h-9 max-[22.5rem]:w-16 max-[22.5rem]:shrink-0" />
                <a href={paths.course(item.slug)} class="min-w-0 grow transition-colors hover:text-primary">{item.title}</a>
                <span class="shrink-0 font-semibold text-black">{formatPrice(item.price)}</span>
              </li>
          {/each}
          {#if order.fee}
            <li class="flex justify-between gap-4 py-4">
              <span>手續費</span>
              <span class="shrink-0 font-semibold text-black">{formatPrice(order.fee)}</span>
            </li>
          {/if}
        </ul>
      </details>
    </li>
  {:else}
    <li class="grid justify-items-center py-10 text-center">
      <img src={emptyImage} alt="" width="150" height="155" />
      <p class="mt-6 text-h6 font-semibold text-black">還沒有訂單</p>
      <p class="mt-3">買了課程之後，可以在這裡查看明細。</p>
      <a href={paths.courses} class="btn btn-primary mt-6">逛逛課程</a>
    </li>
  {/each}
</ul>
