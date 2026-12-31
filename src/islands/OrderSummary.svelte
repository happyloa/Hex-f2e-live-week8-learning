<script lang="ts">
  import { formatPrice } from "@/lib/format";
  import { paths } from "@/lib/paths";
  import Icon from "./Icon.svelte";

  interface Props {
    count: number;
    total: number;
    label: string;
    disabled: boolean;
    onaction: () => void;
    /** 手續費，已包含在 total */
    fee?: number;
    /** 還沒填好的欄位，按了會跳到第一個 */
    missing?: string[];
    onmissing?: () => void;
  }

  let { count, total, label, disabled, onaction, fee = 0, missing = [], onmissing }: Props = $props();
  let sheet: HTMLDialogElement;
</script>

{#snippet details()}
  <div class="flex justify-between border-b border-neutral-40 pb-7.5">
    <span>{count} 項課程小計</span>
    <span class="font-semibold">{formatPrice(total - fee)}</span>
  </div>
  {#if fee}
    <div class="flex justify-between border-b border-neutral-40 py-4">
      <span>手續費</span>
      <span class="font-semibold">{formatPrice(fee)}</span>
    </div>
  {/if}
  <div class="mt-8 flex items-end lg:mt-8.25 justify-between">
    <span class="lg:mb-0.5">總計</span>
    <b class="text-h3 font-semibold text-black">{formatPrice(total)}</b>
  </div>
{/snippet}

{#snippet reminder(className: string)}
  {#if missing.length}
    <button type="button" class={["text-left text-body2 text-primary-120 hover:underline", className]} onclick={onmissing}>
      還有 {missing.length} 個欄位要填：{missing.join("、")}
    </button>
  {/if}
{/snippet}

{#snippet terms()}
  <p class="text-justify text-body2">
    確認購買即表示您已審閱 Learning 所提供之<a href={paths.terms} class="hover:text-primary hover:underline">購物相關條款</a>，並同意條款內容。
  </p>
{/snippet}

<aside class="rounded-card bg-white p-6 shadow-card max-lg:hidden lg:sticky lg:top-40" aria-labelledby="summary-title">
  <h2 id="summary-title" class="mb-8 text-h5">訂單明細</h2>
  {@render details()}
  <button type="button" class="btn btn-primary mt-8 mb-4 w-full" {disabled} onclick={onaction}>{label}</button>
  {@render reminder("mb-4 w-full")}
  {@render terms()}
</aside>

<div
  class="sticky bottom-0 z-20 flex flex-wrap items-center justify-between border-t border-neutral-40 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
>
  {@render reminder("mb-2 w-full truncate")}
  <div>
    <button
      type="button"
      class="-my-3 flex items-center gap-1 py-3 text-tiny disabled:text-neutral-60"
      disabled={!count}
      onclick={() => sheet.showModal()}
    >
      展開明細{#if count}<Icon name="up" class="size-4" />{/if}
    </button>
    <b class="mt-1 block text-h6 font-semibold text-black">{formatPrice(total)}</b>
  </div>
  <button type="button" class="btn btn-primary" {disabled} onclick={onaction}>{label}</button>
</div>

<dialog
  bind:this={sheet}
  data-dismissible
  aria-labelledby="sheet-title"
  class="sheet rounded-t-card bg-white lg:hidden"
>
  <div class="p-4">
    <div class="mb-6 flex items-center justify-between">
      <h2 id="sheet-title" class="text-h6">訂單明細</h2>
      <button type="button" aria-label="關閉" onclick={() => sheet.close()}><Icon name="close" /></button>
    </div>
    {@render details()}
    <div class="mt-6">{@render terms()}</div>
  </div>
  <div class="flex items-center justify-between border-t border-neutral-40 px-4 py-3">
    <button type="button" class="-my-3 flex items-center gap-1 py-3 text-tiny" onclick={() => sheet.close()}>
      收合明細<Icon name="down" class="size-4" />
    </button>
    <button
      type="button"
      class="btn btn-primary"
      {disabled}
      onclick={() => {
        sheet.close();
        onaction();
      }}>{label}</button
    >
  </div>
</dialog>
