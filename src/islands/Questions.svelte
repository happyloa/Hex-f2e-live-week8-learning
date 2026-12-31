<script lang="ts">
  import type { CourseQuestion } from "@/data/course-content";
  import { today } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { member, questions, type AskedQuestion } from "@/lib/store";
  import { showToast } from "@/lib/toast";
  import { renderPagination } from "@/scripts/pagination";

  interface Props {
    course: string;
    /** 課程原有的問答，頭像已換成圖片網址 */
    items: CourseQuestion[];
    memberAvatar: string;
    loginUrl: string;
  }

  const PAGE_SIZE = 3;
  let { course, items, memberAvatar, loginUrl }: Props = $props();

  const current = live(member);
  const saved = live(questions);
  let text = $state("");
  let page = $state(1);
  let list: HTMLElement;

  const all = $derived([
    // 登出後不顯示自己的提問，也就不能刪除。
    ...(current.current ? saved.current : [])
      .filter((question) => question.course === course)
      .map((question, index) => ({
        id: `mine-${index}`,
        author: current.current?.name ?? "Jessica",
        avatar: memberAvatar,
        date: question.date,
        text: question.text,
        reply: undefined,
        /** 自己的提問：還沒有回覆，可以刪除 */
        source: question,
      })),
    ...items,
  ]);
  const total = $derived(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
  $effect(() => {
    // 刪到這一頁沒有內容時，回到最後一頁。
    if (page > total) page = total;
  });
  const visible = $derived(all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    questions.update((entries) => [{ course, text: value, date: today() }, ...entries]);
    text = "";
    page = 1;
    showToast("問題已送出，老師回覆後會通知你");
  }

  function remove(question: AskedQuestion) {
    const index = questions.get().indexOf(question);
    questions.update((entries) => entries.filter((item) => item !== question));
    showToast("已刪除提問", {
      label: "復原",
      run: () => questions.update((entries) => entries.toSpliced(index, 0, question)),
    });
  }

  const pagination = (node: HTMLElement) => {
    $effect(() =>
      renderPagination(node, page, total, (next) => {
        page = next;
        list.scrollIntoView({ block: "start" });
      }),
    );
  };
</script>

{#snippet avatar(name: string, src?: string)}
  {#if src}
    <img {src} alt="" width="60" height="60" loading="lazy" class="avatar rounded-full object-cover" />
  {:else}
    <span
      class="avatar grid place-items-center rounded-full bg-primary-10 text-h5 font-semibold text-primary"
      aria-hidden="true">{name[0]}</span
    >
  {/if}
{/snippet}

<div class="grid grid-cols-1 scroll-mt-24 gap-4 lg:max-w-205 lg:scroll-mt-36" bind:this={list}>
  <section class="question ask" aria-label="提出問題" data-personal>
    {#if current.current}
      {@render avatar(current.current.name, memberAvatar)}
      <b class="self-center font-semibold text-black lg:self-start">{current.current.name}</b>
      <form class="body mt-4" novalidate onsubmit={submit}>
        <label for="question" class="sr-only">你的問題</label>
        <div class="relative">
        <textarea
          id="question"
          bind:value={text}
          maxlength="500"
          class="field scroll-area block h-25 resize-none rounded-xl py-3.75 max-lg:px-2 max-lg:py-1.5 max-lg:text-body2"
          placeholder="上課前有什麼疑問嗎？ 在這裡盡情詢問講師！"
        ></textarea>
          {#if text}
            <span class="pointer-events-none absolute right-3 bottom-2 rounded-sm bg-white px-1 text-tiny text-neutral-60">
              {text.length} / 500
            </span>
          {/if}
        </div>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p class="hint max-lg:w-full lg:pb-0.5">提問之前也別忘了看看其他同學有沒有跟你有相同的問題哦</p>
          <button type="submit" class="btn btn-primary min-h-12 px-3.75 max-lg:w-full" disabled={!text.trim()}>送出</button>
        </div>
      </form>
    {:else}
      {@render avatar("？")}
      <div class="body flex flex-wrap items-center justify-between gap-4 self-center lg:row-start-1">
        <p>
          <b class="block font-semibold text-black">上課前有什麼疑問嗎？</b>
          登入後就可以在這裡詢問講師。
        </p>
        <a href={loginUrl} class="btn btn-primary min-h-12 px-6 max-lg:w-full">登入後提問</a>
      </div>
    {/if}
  </section>

  {#each visible as question (question.id)}
    <article class={["question", "largeAvatar" in question && "large"]}>
      {@render avatar(question.author, question.avatar)}
      <header class="self-center lg:self-start">
        <h3 class="text-body leading-normal">{question.author}</h3>
        <time class="block text-body2 text-neutral-60 lg:mt-1">{question.date}</time>
      </header>
      <div class="body mt-4 max-lg:mt-6 max-lg:text-body2">
        <p class="break-words whitespace-pre-line">{question.text}</p>
        {#if "source" in question}
          <p class="mt-4 flex items-center justify-between gap-4 text-body2">
            <span class="hint">等待講師回覆</span>
            <button type="button" class="transition-colors hover:text-alert" onclick={() => remove(question.source)}>刪除提問</button>
          </p>
        {/if}
        {#if question.reply}
          <div class="mt-4 rounded-xl bg-neutral-10 p-4">
            <p class="flex items-center gap-1.75 text-body font-semibold lg:gap-1.5 text-black">
              {question.reply.author}
              <span class="rounded-md border border-primary px-2 py-1 text-tiny leading-4 font-normal text-primary">
                授課老師
              </span>
            </p>
            <time class="mt-1 block text-body2 text-neutral-60">{question.reply.date}</time>
            <p class="mt-6 whitespace-pre-line max-lg:mt-4">{question.reply.text}</p>
          </div>
        {/if}
      </div>
    </article>
  {/each}
</div>
<nav class={["pagination mt-4 lg:mt-6", total > 1 && "min-h-8 lg:min-h-12"]} aria-label="問答分頁" {@attach pagination}></nav>

<style>
  .question {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 0.5rem;
    border-radius: var(--radius-card);
    background: var(--color-white);
    padding: 1rem;
  }
  .question :global(.avatar) {
    width: 2.75rem;
    height: 2.75rem;
  }
  .ask :global(.avatar) {
    width: 2rem;
    height: 2rem;
  }
  .large :global(.avatar) {
    width: 3.75rem;
    height: 3.75rem;
  }
  .large header time {
    margin-top: 0.25rem;
  }
  .body {
    grid-column: 1 / -1;
    min-width: 0;
  }
  @media (width >= 64rem) {
    .question {
      column-gap: 1.5rem;
      padding: 2rem;
    }
    .question :global(.avatar),
    .ask :global(.avatar) {
      width: 3.75rem;
      height: 3.75rem;
      grid-row: 1 / span 2;
    }
    .body {
      grid-column: 2;
    }
  }
</style>
