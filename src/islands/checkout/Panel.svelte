<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    id: string;
    title: string;
    /** 標題右側的說明文字 */
    note?: string;
    /** 手機版用比較大的標題 */
    large?: boolean;
    class?: string;
    children: Snippet;
  }

  let { id, title, note, large = false, class: className, children }: Props = $props();
</script>

<section class={["panel", className]} aria-labelledby={id}>
  <div class={["head flex items-baseline gap-4", large && "large"]}>
    <h2 {id}>{title}</h2>
    {#if note}<span class="text-body2 lg:text-body">{note}</span>{/if}
  </div>
  {@render children()}
</section>

<style>
  .panel {
    background: var(--color-white);
  }
  .head {
    padding: 1rem 0.75rem 0.9375rem;
    border-bottom: 1px solid var(--color-neutral-40);
  }
  .head h2 {
    font-size: var(--text-body);
    line-height: 1.5;
  }
  .large {
    padding: 1rem 1.5rem 0.9375rem;
  }
  .large h2 {
    font-size: var(--text-h5);
    line-height: 1.25;
  }
  @media (width >= 64rem) {
    .panel {
      border-radius: var(--radius-card);
    }
    .head {
      padding: 0.96875rem 1.5rem;
    }
    .head h2 {
      font-size: var(--text-h5);
      line-height: 1.2;
    }
  }
</style>
