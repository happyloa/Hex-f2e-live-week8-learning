<script lang="ts">
  import { formatClock } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { notes, type Note } from "@/lib/store";
  import { showToast } from "@/lib/toast";
  import Icon from "../Icon.svelte";

  interface Props {
    course: string;
    /** 目前的單元編號與秒數，筆記會記在這個位置 */
    unit: number;
    time: number;
    titles: string[];
    /** 還沒送出的內容 */
    text?: string;
    onjump: (unit: number, time: number) => void;
  }

  let { course, unit, time, titles, text = $bindable(""), onjump }: Props = $props();

  const saved = live(notes);
  /** 開始寫的位置。寫到一半繼續播放或換了單元，筆記還是記在這裡 */
  let started = $state<{ unit: number; time: number }>();
  const position = $derived(started ?? { unit, time });
  const list = $derived(
    saved.current
      .filter((note) => note.course === course && titles[note.unit])
      .toSorted((a, b) => a.unit - b.unit || a.time - b.time),
  );

  function add(event?: SubmitEvent) {
    event?.preventDefault();
    const value = text.trim();
    if (!value) return;
    const note: Note = { id: crypto.randomUUID(), course, unit: position.unit, time: Math.floor(position.time), text: value };
    notes.update((entries) => [...entries, note]);
    text = "";
    started = undefined;
  }

  function remove(note: Note) {
    notes.update((entries) => entries.filter(({ id }) => id !== note.id));
    showToast("已刪除筆記", {
      label: "復原",
      run: () => notes.update((entries) => [...entries, note]),
    });
  }
</script>

<section class="rounded-card bg-white p-4 lg:p-6" aria-labelledby="notes-title">
  <h2 id="notes-title" class="text-h6">我的筆記</h2>
  <form class="mt-4" onsubmit={add}>
    <label for="note" class="sr-only">筆記內容</label>
    <textarea
      id="note"
      bind:value={text}
      maxlength="500"
      class="field scroll-area block h-25 resize-none py-3.75"
      placeholder="記下這一段的重點"
      oninput={({ currentTarget }) => (started = currentTarget.value.trim() ? position : undefined)}
      onkeydown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) add();
      }}
    ></textarea>
    <div class="mt-3 flex items-center justify-between gap-4">
      <p class="hint">會記在{position.unit === unit ? "這個單元" : `「${titles[position.unit]}」`}的 {formatClock(position.time)}</p>
      <button type="submit" class="btn btn-primary min-h-12 px-5" disabled={!text.trim()}>新增筆記</button>
    </div>
  </form>

  {#if list.length}
    <ul class="mt-6 divide-y divide-neutral-40 border-t border-neutral-40">
      {#each list as note (note.id)}
        <li class="note grid grid-cols-[auto_1fr_auto] items-start gap-x-3 py-4">
          <button
            type="button"
            class="mt-0.5 rounded-md bg-primary-10 px-2 py-1 text-body2 leading-4 font-semibold text-primary-120 tabular-nums transition-colors hover:bg-primary hover:text-white"
            aria-label={`跳到「${titles[note.unit]}」的 ${formatClock(note.time)}`}
            onclick={() => onjump(note.unit, note.time)}
          >
            {formatClock(note.time)}
          </button>
          <div class="min-w-0">
            <p class="text-body2">{titles[note.unit]}</p>
            <p class="mt-1 break-words whitespace-pre-line text-black">{note.text}</p>
          </div>
          <button
            type="button"
            class="grid size-8 place-items-center rounded-md transition-colors hover:bg-neutral-10 hover:text-alert"
            aria-label="刪除這則筆記"
            onclick={() => remove(note)}
          >
            <Icon name="close" class="size-5" />
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <div class="mt-6 grid justify-items-center gap-3 rounded-xl bg-neutral-10 px-6 py-8 text-center">
      <span class="grid size-12 place-items-center rounded-full bg-primary-10 text-primary"><Icon name="edit" /></span>
      <p class="font-semibold text-black">還沒有筆記</p>
      <p class="text-body2">看到重點就記下來，之後點時間可以跳回那一段。</p>
    </div>
  {/if}
</section>

<style>
  .note {
    animation: note 0.35s var(--ease-out) both;
  }
  @keyframes note {
    from {
      opacity: 0;
      transform: translateY(-0.5rem);
    }
  }
</style>
