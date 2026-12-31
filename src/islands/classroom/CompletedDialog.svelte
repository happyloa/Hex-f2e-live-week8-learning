<script lang="ts">
  import { paths } from "@/lib/paths";

  let { title, slug }: { title: string; slug: string } = $props();
  let dialog: HTMLDialogElement;

  export const show = () => dialog.showModal();

  const colors = ["primary", "primary-60", "star", "success", "alert-20"];
  const petals = Array.from({ length: 18 }, (_, index) => ({
    left: (index * 37) % 100,
    delay: (index % 6) * 0.12,
    turn: index % 2 ? 260 : -200,
    color: colors[index % colors.length],
  }));
</script>

<dialog
  bind:this={dialog}
  data-dismissible
  aria-labelledby="completed-title"
  class="w-[min(100%-3rem,30rem)] overflow-hidden rounded-card bg-white shadow-card"
>
  <div class="relative grid justify-items-center px-6 py-12 text-center">
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      {#each petals as { left, delay, turn, color }, index (index)}
        <svg
          class="petal"
          viewBox="-51 -51 102 102"
          style="left:{left}%;--delay:{delay}s;--turn:{turn}deg;color:var(--color-{color})"
        >
          <path
            d="M0 0v-35M0 0l33.300-10.800M0 0l20.600 28.300M0 0l-20.600 28.300M0 0l-33.300-10.800"
            stroke="currentColor"
            stroke-width="29"
            stroke-linecap="round"
          />
        </svg>
      {/each}
    </div>
    <h2 id="completed-title" class="text-h4">恭喜完課！</h2>
    <p class="mt-4">你看完了《{title}》的所有單元。</p>
    <div class="mt-8 grid w-full gap-3">
      <a href={`${paths.course(slug)}#reviews`} class="btn btn-primary">留下課程評價</a>
      <a href={paths.account} class="btn btn-outline">回到我的課程</a>
      <button type="button" class="py-2 transition-colors hover:text-primary" onclick={() => dialog.close()}>
        繼續留在教室
      </button>
    </div>
  </div>
</dialog>

<style>
  .petal {
    position: absolute;
    top: -1.5rem;
    width: 1.125rem;
    opacity: 0;
  }
  dialog[open] .petal {
    animation: fall 2.4s ease-in var(--delay) both;
  }
  @keyframes fall {
    10% {
      opacity: 1;
    }
    70% {
      opacity: 1;
    }
    to {
      opacity: 0;
      transform: translateY(26rem) rotate(var(--turn));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .petal {
      display: none;
    }
  }
</style>
