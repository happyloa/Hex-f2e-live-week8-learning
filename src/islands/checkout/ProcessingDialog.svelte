<script lang="ts">
  let { logo }: { logo: string } = $props();
  let dialog: HTMLDialogElement;

  export const show = () => dialog.showModal();
</script>

<dialog
  bind:this={dialog}
  aria-label="正在處理您的訂單"
  oncancel={(event) => event.preventDefault()}
  class="processing w-[min(100%-3rem,27.5rem)] rounded-card bg-white -translate-y-[1.5px] pt-20 pb-19.5 shadow-panel outline-none"
>
  <div class="grid justify-items-center gap-15" role="status">
    <div class="flex gap-4" aria-hidden="true">
      {#each [0, 0.15, 0.3] as delay (delay)}
        <span class="size-3 animate-dot rounded-full bg-black" style="animation-delay:{delay}s;opacity:{1 - delay * 1.8}"></span>
      {/each}
    </div>
    <div class="grid justify-items-center gap-4">
      <img src={logo} alt="Learning" width="200" height="32" />
      <p class="text-h6 font-semibold text-black">正在處理您的訂單</p>
    </div>
  </div>
</dialog>

<style>
  .processing::backdrop {
    backdrop-filter: blur(0.5rem);
  }
</style>
