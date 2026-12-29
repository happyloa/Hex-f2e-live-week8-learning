<script lang="ts">
  import Icon from "./Icon.svelte";

  interface Props {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    name?: string;
    required?: boolean;
    class?: string;
    onchange?: (value: string) => void;
  }

  let {
    label,
    value = $bindable(),
    options,
    name,
    required = false,
    class: className = "",
    onchange,
  }: Props = $props();

  const id = $props.id();
  let open = $state(false);
  let active = $state(0);
  let root: HTMLElement;
  let list: HTMLElement;

  const selected = $derived(options.findIndex((option) => option.value === value));

  function show() {
    active = Math.max(0, selected);
    open = true;
    // 選單超出畫面時捲到看得見的位置
    requestAnimationFrame(() => list.scrollIntoView({ block: "nearest" }));
  }

  function choose(index: number) {
    open = false;
    const next = options[index];
    if (!next || next.value === value) return;
    value = next.value;
    onchange?.(value);
  }

  /** 鍵盤操作和系統選單相同：方向鍵移動，Enter 或空白鍵選取，Esc 取消。 */
  function onkeydown(event: KeyboardEvent) {
    const { key } = event;
    if (!open) {
      if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) return;
      event.preventDefault();
      show();
      return;
    }
    if (key === "Tab") {
      choose(active);
      return;
    }
    const last = options.length - 1;
    if (key === "ArrowDown") active = Math.min(last, active + 1);
    else if (key === "ArrowUp") active = Math.max(0, active - 1);
    else if (key === "Home") active = 0;
    else if (key === "End") active = last;
    else if (key === "Enter" || key === " ") choose(active);
    else if (key === "Escape") open = false;
    else return;
    event.preventDefault();
  }
</script>

<svelte:document
  onpointerdown={(event) => {
    if (open && !root.contains(event.target as Node)) open = false;
  }}
/>

<div class={className}>
  <label for={id} id="{id}-label">
    {label}
    {#if required}<span class="text-alert" aria-hidden="true">*</span>{/if}
  </label>
  <div class="relative mt-1.25" bind:this={root}>
    <button
      {id}
      type="button"
      role="combobox"
      class="field flex items-center gap-2 pr-3.75 text-left aria-expanded:border-primary"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls="{id}-list"
      aria-labelledby="{id}-label"
      aria-required={required}
      aria-activedescendant={open ? `${id}-${active}` : undefined}
      onclick={() => (open ? (open = false) : show())}
      onblur={() => (open = false)}
      {onkeydown}
    >
      <span class="min-w-0 grow truncate">{options[selected]?.label}</span>
      <Icon name="down" class={["size-6 transition-transform duration-200", open && "rotate-180"]} />
    </button>
    <ul
      bind:this={list}
      id="{id}-list"
      role="listbox"
      aria-labelledby="{id}-label"
      class="menu-panel inset-x-0 z-30 grid scroll-mb-6 gap-1 border border-neutral-40 p-2"
      hidden={!open}
    >
      {#each options as option, index (option.value)}
        <!-- 焦點留在按鈕上，鍵盤操作由按鈕處理 -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <li
          id="{id}-{index}"
          role="option"
          aria-selected={index === selected}
          class={[
            "flex min-h-12 cursor-pointer items-center gap-2 rounded-md px-3 py-2 transition-colors",
            index === selected ? "font-semibold text-primary" : "text-neutral-80",
            index === active && "bg-primary-10",
          ]}
          onpointerdown={(event) => event.preventDefault()}
          onpointermove={() => (active = index)}
          onclick={() => choose(index)}
        >
          <span class="grow">{option.label}</span>
          {#if index === selected}<Icon name="check" class="size-5" />{/if}
        </li>
      {/each}
    </ul>
    {#if name}<input type="hidden" {name} {value} />{/if}
  </div>
</div>
