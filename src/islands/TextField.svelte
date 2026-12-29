<script lang="ts">
  import { onMount } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";
  import Icon from "./Icon.svelte";

  interface Props extends HTMLInputAttributes {
    label: string;
    value: string;
    /** 錯誤訊息；離開欄位後才顯示 */
    error?: string;
    class?: string;
  }

  let {
    label,
    value = $bindable(),
    error = "",
    class: className = "",
    type = "text",
    ...rest
  }: Props = $props();

  const id = $props.id();
  let touched = $state(false);
  let visible = $state(false);
  let input: HTMLInputElement;
  const invalid = $derived(touched && Boolean(value) && Boolean(error));

  // 元件載入前就填完並離開的欄位，載入後也要能顯示錯誤。
  onMount(() => {
    if (input.value && document.activeElement !== input) touched = true;
  });
</script>

<div class={className}>
  <label for={id} class="block">{label} <span class="-ml-px text-alert" aria-hidden="true">*</span></label>
  <div class="relative mt-2">
    <input
      {...rest}
      {id}
      type={visible ? "text" : type}
      bind:value
      bind:this={input}
      required
      class={["field", type === "password" && "pr-12"]}
      aria-invalid={invalid}
      aria-describedby={invalid ? `${id}-error` : undefined}
      onblur={() => (touched = true)}
    />
    {#if type === "password" && value}
      <button
        type="button"
        class="absolute top-1/2 right-3 -mt-px grid size-8 -translate-y-1/2 place-items-center text-neutral-60 hover:text-primary"
        aria-label={visible ? "隱藏密碼" : "顯示密碼"}
        aria-pressed={visible}
        onclick={() => (visible = !visible)}
      >
        <Icon name={visible ? "eye" : "eye-closed"} class="size-5" />
      </button>
    {/if}
  </div>
  {#if invalid}
    <p id="{id}-error" class="mt-1 text-body2 text-alert">{error}</p>
  {/if}
</div>
