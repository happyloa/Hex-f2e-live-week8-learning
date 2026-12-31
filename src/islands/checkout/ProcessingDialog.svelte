<script lang="ts">
  let { logo }: { logo: string } = $props();
  let dialog: HTMLDialogElement;

  export const show = () => dialog.showModal();
</script>

<dialog
  bind:this={dialog}
  aria-label="正在處理您的訂單"
  onkeydown={(event) => event.key === "Escape" && event.preventDefault()}
  oncancel={(event) => event.preventDefault()}
  class="processing w-56.75 rounded-card bg-white -translate-y-[0.5px] pt-12 pb-6 shadow-panel outline-none lg:w-110 lg:py-20"
>
  <div class="grid justify-items-center gap-10 lg:gap-15" role="status">
    <div class="flex gap-4" aria-hidden="true">
      {#each [0, 0.15, 0.3] as delay (delay)}
        <span class="size-3 animate-dot rounded-full bg-black" style="animation-delay:{delay}s;opacity:{1 - delay * 1.8}"></span>
      {/each}
    </div>
    <div class="grid justify-items-center gap-4">
      <img src={logo} alt="Learning" width="200" height="32" class="w-31 lg:w-50" />
      <p class="font-semibold lg:text-h6 text-black">正在處理您的訂單</p>
    </div>
  </div>
</dialog>

<style>
  .processing::backdrop {
    backdrop-filter: blur(0.5rem);
  }
</style>
