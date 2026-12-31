<script lang="ts">
  import { onMount } from "svelte";
  import OrderSummary from "../OrderSummary.svelte";
  import {
    checkCard,
    checkInvoice,
    emptyCard,
    emptyInvoice,
    fieldLabels,
    passes,
    payments,
    type Logos,
  } from "@/lib/checkout";
  import { formatPrice, today } from "@/lib/format";
  import type { CatalogItem } from "@/lib/images";
  import { live } from "@/lib/live.svelte";
  import { paths } from "@/lib/paths";
  import { cart, lastInvoice, orders, purchased, removeFromCart, unselected } from "@/lib/store";
  import { digits } from "@/lib/validation";
  import InvoiceForm from "./InvoiceForm.svelte";
  import Panel from "./Panel.svelte";
  import PaymentMethods from "./PaymentMethods.svelte";
  import ProcessingDialog from "./ProcessingDialog.svelte";

  interface Props {
    catalog: CatalogItem[];
    logo: string;
    icons: Logos;
  }

  let { catalog, logo, icons }: Props = $props();

  const slugs = live(cart);
  const skipped = live(unselected);
  const items = $derived(
    slugs.current
      .filter((slug) => !skipped.current.includes(slug))
      .flatMap((slug) => catalog.find((item) => item.slug === slug) ?? []),
  );

  let payment = $state("card");
  const fee = $derived(payments.find((item) => item.id === payment)?.fee ?? 0);
  const total = $derived(items.reduce((sum, item) => sum + item.price, fee));
  let card = $state({ ...emptyCard });
  let invoice = $state({ ...emptyInvoice });
  let paying = $state(false);
  let processing: ProcessingDialog;
  let form: HTMLFormElement;

  const errors = $derived({
    ...(payment === "card" ? checkCard(card) : {}),
    ...checkInvoice(invoice),
  });
  const valid = $derived(items.length > 0 && passes(errors));
  /** 開始填寫後才提醒還缺哪些欄位 */
  const started = $derived(
    Object.values(card).some(Boolean) || Boolean(invoice.name || invoice.email),
  );
  const missing = $derived(
    started ? Object.entries(errors).flatMap(([field, error]) => (error ? [field] : [])) : [],
  );

  function focusMissing() {
    const field = form.elements.namedItem(missing[0] ?? "") as HTMLInputElement | null;
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }

  onMount(() => {
    if (!cart.get().some((slug) => !unselected.get().includes(slug))) location.replace(paths.cart);
  });

  function pay() {
    if (!valid || paying) return;
    paying = true;
    processing.show();
    const date = today();
    const bought = items.map((item) => item.slug);
    const order = {
      id: `L${digits(date)}${String(Date.now() % 1000).padStart(3, "0")}`,
      date,
      courses: bought,
      total,
      payment: payments.find((item) => item.id === payment)!.label,
      ...(fee && { fee }),
    };
    setTimeout(() => {
      orders.update((list) => [order, ...list]);
      purchased.update((list) => [...new Set([...bought, ...list])]);
      removeFromCart(...bought);
      lastInvoice.set($state.snapshot(invoice));
      try {
        sessionStorage.setItem("learning-ordered", "1");
      } catch {
        // 完成頁讀不到記號時會改顯示訂單記錄。
      }
      location.replace(paths.complete);
    }, 1800);
  }
</script>

<div class="lg:shell flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_26rem] lg:items-start lg:gap-6">
  <form bind:this={form} class="grid grid-cols-1 gap-4 lg:gap-8" novalidate onsubmit={(event) => { event.preventDefault(); pay(); }}>
    <Panel id="items-title" title="商品明細" note={`共 ${items.length} 項課程`}>
      <ol class="px-3 lg:px-6">
        {#each items as item, index (item.slug)}
          <li class="flex min-h-28 items-center gap-3 border-b border-neutral-40 last:border-0 lg:min-h-22">
            <span class="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-body2 font-semibold text-white">
              {index + 1}
            </span>
            <span class="grow max-lg:max-w-48">{item.title}</span>
            <b class="mr-3 ml-auto shrink-0 font-semibold text-black">{formatPrice(item.price)}</b>
          </li>
        {/each}
      </ol>
    </Panel>
    <PaymentMethods {icons} bind:selected={payment} bind:card />
    <InvoiceForm bind:invoice />
    <button type="submit" class="sr-only" tabindex="-1" aria-hidden="true" disabled={!valid}>送出</button>
  </form>

  <OrderSummary count={items.length} {total} label="同意並付款" disabled={!valid || paying} onaction={pay} {fee} missing={missing.map((field) => fieldLabels[field as keyof typeof fieldLabels] ?? field)} onmissing={focusMissing} />
</div>

<ProcessingDialog bind:this={processing} {logo} />
