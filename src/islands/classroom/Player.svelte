<script lang="ts">
  import type { Snippet } from "svelte";
  import { formatClock } from "@/lib/format";
  import Icon from "../Icon.svelte";

  interface Props {
    title: string;
    /** 標題上方的章節名稱 */
    kicker: string;
    poster: string;
    seconds: number;
    time?: number;
    playing?: boolean;
    /** 整頁都能用快捷鍵操作（教室頁） */
    shortcuts?: boolean;
    /** 封面是頁面的主要圖片，優先載入 */
    priority?: boolean;
    onended?: () => void;
    /** 播完後蓋在畫面上的內容 */
    overlay?: Snippet;
    class?: string;
  }

  let {
    title,
    kicker,
    poster,
    seconds,
    time = $bindable(0),
    playing = $bindable(false),
    shortcuts = false,
    priority = false,
    onended,
    overlay,
    class: className = "",
  }: Props = $props();

  const RATES = [1, 1.25, 1.5, 2, 0.75];
  let rate = $state(1);
  let idle = $state(false);
  let fullscreen = $state(false);
  let canFullscreen = $state(false);
  let root: HTMLElement;
  let idleTimer: ReturnType<typeof setTimeout>;
  /** 手指按下時控制列已經淡出，這一下只叫出控制列 */
  let revealing = false;

  // 沒有實際影片，用計時器推進播放時間，操作方式和一般播放器相同。
  $effect(() => {
    if (!playing) return;
    let previous = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const next = time + ((now - previous) / 1000) * rate;
      previous = now;
      if (next < seconds) time = next;
      else {
        time = seconds;
        playing = false;
        onended?.();
      }
    }, 200);
    return () => clearInterval(timer);
  });
  $effect(() => {
    canFullscreen = document.fullscreenEnabled;
    return () => clearTimeout(idleTimer);
  });

  function toggle() {
    if (time >= seconds) time = 0;
    playing = !playing;
    wake();
  }
  const seek = (value: number) => (time = Math.min(seconds, Math.max(0, value)));
  /** 播放時一陣子沒有動作，控制列會淡出。 */
  function wake() {
    idle = false;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => (idle = true), 2600);
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.requestFullscreen();
  }

  function onkeydown(event: KeyboardEvent) {
    if (!shortcuts || overlay || event.ctrlKey || event.metaKey || event.altKey) return;
    // 按鈕要用空白鍵、進度條要用方向鍵，其他按鍵照樣當快捷鍵。
    const target = event.target as Element;
    if (target.closest("textarea, dialog")) return;
    if (event.key === " " && target.closest("button, a, summary")) return;
    if (event.key.startsWith("Arrow") && target.closest("input")) return;
    const actions: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(time - 10),
      ArrowRight: () => seek(time + 10),
      f: () => canFullscreen && toggleFullscreen(),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
    wake();
  }
</script>

<!-- 離開頁面就暫停，按上一頁回來時才不會把離開的時間算進去 -->
<svelte:window {onkeydown} onpagehide={() => (playing = false)} />

<!-- 鍵盤操作由裡面的按鈕負責，這裡只用來顯示控制列 -->
<div
  bind:this={root}
  role="group"
  aria-label="播放器"
  class={["player bg-ink relative isolate grid overflow-hidden text-white select-none", className]}
  data-playing={playing ? "" : undefined}
  data-idle={playing && idle ? "" : undefined}
  onpointermove={wake}
  onfocusin={wake}
  onfullscreenchange={() => (fullscreen = Boolean(document.fullscreenElement))}
>
  <img
    src={poster}
    alt=""
    loading={priority ? "eager" : "lazy"}
    fetchpriority={priority ? "high" : undefined}
    class="poster absolute inset-0 -z-1 size-full object-cover"
  />
  <button
    type="button"
    class="absolute inset-0 cursor-pointer"
    aria-label={playing ? "暫停" : "播放"}
    tabindex="-1"
    onpointerdown={({ pointerType }) => (revealing = pointerType === "touch" && playing && idle)}
    onclick={() => (revealing ? wake() : toggle())}
  ></button>

  <div class={["pointer-events-none grid content-center-safe justify-items-center gap-3 px-6 pt-8 pb-20 text-center max-sm:pt-11 max-sm:pb-23 max-[23rem]:gap-1 lg:gap-4", overlay && "invisible"]}>
    <p class="text-body2 text-white/80 max-sm:hidden lg:text-body">{kicker}</p>
    <p class="text-h6 font-semibold text-balance lg:text-h3">{title}</p>
    <div class="wave mt-1 flex h-8 items-center gap-1 max-[23rem]:mt-0 max-[23rem]:h-4 lg:mt-3" aria-hidden="true">
      {#each [0.5, 0.9, 0.6, 1, 0.7, 0.95, 0.45] as height, index (index)}
        <span style="--height:{height};--delay:{index * -0.17}s"></span>
      {/each}
    </div>
  </div>
  <p class="pointer-events-none absolute top-3 right-3 rounded-full bg-black/50 px-3 py-1 text-tiny lg:top-4 lg:right-4">
    示範播放器，沒有影片與聲音
  </p>

  <div class="controls absolute inset-x-0 bottom-0 px-3 pt-10 pb-2 lg:px-5 lg:pb-3">
    <input
      type="range"
      class="seek"
      min="0"
      max={seconds}
      step="1"
      value={Math.floor(time)}
      style="--played:{(time / seconds) * 100}%"
      aria-label="播放進度"
      aria-valuetext={`${formatClock(time)}，全長 ${formatClock(seconds)}`}
      oninput={(event) => seek(Number(event.currentTarget.value))}
    />
    <div class="flex items-center gap-1">
      <button type="button" class="control" aria-label={playing ? "暫停" : "播放"} onclick={toggle}>
        <Icon name={playing ? "pause" : time >= seconds ? "replay" : "play"} class="size-7" />
      </button>
      <button type="button" class="control" aria-label="倒退 10 秒" onclick={() => seek(time - 10)}>
        <Icon name="replay" class="size-5" />
      </button>
      <button type="button" class="control" aria-label="快轉 10 秒" onclick={() => seek(time + 10)}>
        <Icon name="replay" class="size-5 -scale-x-100" />
      </button>
      <span class="ml-1 text-body2 tabular-nums min-[22.5rem]:whitespace-nowrap">{formatClock(time)} / {formatClock(seconds)}</span>
      <button
        type="button"
        class="control ml-auto !w-auto min-w-12 px-2 text-body2 font-semibold tabular-nums"
        aria-label={`播放速度 ${rate}x，按一下切換`}
        onclick={() => (rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]!)}
      >
        {rate}x
      </button>
      {#if canFullscreen}
        <button type="button" class="control" aria-label={fullscreen ? "離開全螢幕" : "全螢幕"} onclick={toggleFullscreen}>
          <Icon name={fullscreen ? "fullscreen-exit" : "fullscreen"} />
        </button>
      {/if}
    </div>
  </div>

  {#if overlay}
    <div class="overlay absolute inset-0 grid place-content-center justify-items-center gap-4 bg-black/80 p-4 text-center lg:gap-6">
      {@render overlay()}
    </div>
  {/if}
</div>

<style>
  .player:fullscreen {
    border-radius: 0;
  }
  .poster {
    opacity: 0.28;
    transition: opacity 0.4s;
  }
  .player[data-playing] .poster {
    opacity: 0.2;
  }
  .wave span {
    width: 0.25rem;
    height: calc(var(--height) * 100%);
    border-radius: 999px;
    background: var(--color-primary-60);
    transform: scaleY(0.15);
    transition: transform 0.4s var(--ease-out);
  }
  .player[data-playing] .wave span {
    animation: wave 1.1s ease-in-out var(--delay) infinite alternate;
  }
  @keyframes wave {
    from {
      transform: scaleY(0.2);
    }
    to {
      transform: scaleY(1);
    }
  }
  .controls {
    background: linear-gradient(transparent, rgb(0 0 0 / 0.75));
    transition: opacity 0.3s;
  }
  /* 漸層的空白處也要點得到後面的畫面 */
  .controls {
    pointer-events: none;
  }
  .controls > * {
    pointer-events: auto;
  }
  .player[data-idle] .controls:not(:has(:focus-visible)) {
    opacity: 0;
  }
  .player[data-idle] .controls:not(:has(:focus-visible)) > * {
    pointer-events: none;
  }
  .player[data-idle] {
    cursor: none;
  }
  .control {
    display: grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    border-radius: var(--radius-md);
    transition: background-color 0.2s;
  }
  .control:hover {
    background: rgb(255 255 255 / 0.18);
  }
  .player :focus-visible {
    outline-color: var(--color-white);
    outline-offset: -2px;
  }
  .overlay {
    animation: overlay 0.3s both;
  }
  @keyframes overlay {
    from {
      opacity: 0;
    }
  }

  .seek {
    display: block;
    width: 100%;
    height: 1.5rem;
    appearance: none;
    background: transparent;
    cursor: pointer;
  }
  .seek::-webkit-slider-runnable-track {
    height: 0.25rem;
    border-radius: 999px;
    background: linear-gradient(to right, var(--color-primary-80) var(--played), rgb(255 255 255 / 0.35) 0);
  }
  .seek::-moz-range-track {
    height: 0.25rem;
    border-radius: 999px;
    background: linear-gradient(to right, var(--color-primary-80) var(--played), rgb(255 255 255 / 0.35) 0);
  }
  .seek::-webkit-slider-thumb {
    width: 0.875rem;
    height: 0.875rem;
    margin-top: -0.3125rem;
    appearance: none;
    border-radius: 999px;
    background: var(--color-white);
    transition: transform 0.2s;
  }
  .seek::-moz-range-thumb {
    width: 0.875rem;
    height: 0.875rem;
    border: 0;
    border-radius: 999px;
    background: var(--color-white);
  }
  .seek:hover::-webkit-slider-thumb,
  .seek:focus-visible::-webkit-slider-thumb {
    transform: scale(1.25);
  }
</style>
