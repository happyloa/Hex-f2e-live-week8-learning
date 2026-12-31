<script lang="ts">
  import { onMount } from "svelte";
  import { live } from "@/lib/live.svelte";
  import { paths } from "@/lib/paths";
  import { member, purchased } from "@/lib/store";
  import Player from "./classroom/Player.svelte";

  interface Props {
    slug: string;
    title: string;
    kicker: string;
    seconds: number;
    poster: string;
  }

  let { slug, title, kicker, seconds, poster }: Props = $props();
  const current = live(member);
  const list = live(purchased);
  const owned = $derived(Boolean(current.current) && list.current.includes(slug));

  let root: HTMLElement;
  let time = $state(0);
  let playing = $state(false);
  let ended = $state(false);

  // 關掉視窗就暫停。
  onMount(() => {
    const dialog = root.closest("dialog");
    const pause = () => (playing = false);
    dialog?.addEventListener("close", pause);
    return () => dialog?.removeEventListener("close", pause);
  });

  function replay() {
    ended = false;
    time = 0;
    playing = true;
  }
</script>

{#snippet finished()}
  <p class="text-h6 font-semibold lg:text-h5">試看結束</p>
  <div class="flex flex-wrap justify-center gap-3">
    <button type="button" class="btn min-h-12 border-white px-5 text-white hover:bg-white/15" onclick={replay}>再看一次</button>
    {#if owned}
      <a href={paths.learn(slug)} class="btn btn-primary min-h-12 px-5">前往上課</a>
    {:else}
      <button type="button" class="btn btn-primary min-h-12 px-5" data-buy={slug}>立即購買</button>
    {/if}
  </div>
{/snippet}

<div bind:this={root}>
  <Player
    {title}
    {kicker}
    {poster}
    {seconds}
    bind:time
    bind:playing
    onended={() => (ended = true)}
    overlay={ended ? finished : undefined}
    class="aspect-video rounded-lg max-sm:aspect-[4/3]"
  />
</div>
