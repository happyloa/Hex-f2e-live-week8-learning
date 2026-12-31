<script lang="ts">
  import type { ReviewSummary } from "@/data/course-content/reviews";
  import { formatNumber, formatRating, today } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { member, purchased, reviews, type OwnReview } from "@/lib/store";
  import { showToast } from "@/lib/toast";
  import Icon from "./Icon.svelte";

  interface Props extends ReviewSummary {
    course: string;
    average: number;
    total: number;
    /** 還在募資，沒有人上過課 */
    funding: boolean;
  }

  const FIRST = 3;
  const labels = ["", "不推薦", "普通", "還可以", "很不錯", "非常推薦"];
  let { course, average, total, funding, shares, items }: Props = $props();

  const current = live(member);
  const owned = live(purchased);
  const saved = live(reviews);
  const mine = $derived(saved.current.find((review) => review.course === course));
  const canReview = $derived(
    !funding && Boolean(current.current) && owned.current.includes(course),
  );

  /** 只看幾顆星，0 是全部 */
  let star = $state(0);
  let expanded = $state(false);
  let editing = $state(false);
  let rating = $state(0);
  let text = $state("");

  const rows = $derived(shares.map((share, index) => ({ value: 5 - index, share })));
  const matches = $derived(items.filter((item) => !star || item.rating === star));
  const visible = $derived(expanded || star ? matches : matches.slice(0, FIRST));

  function edit() {
    rating = mine?.rating ?? 0;
    text = mine?.text ?? "";
    editing = true;
  }
  const put = (review: OwnReview) =>
    reviews.update((list) => [...list.filter((item) => item.course !== course), review]);
  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!rating || !text.trim()) return;
    put({ course, rating, text: text.trim(), date: today() });
    editing = false;
    showToast("已送出評價，謝謝你的分享");
  }
  function remove() {
    const review = mine;
    if (!review) return;
    reviews.update((list) => list.filter((item) => item.course !== course));
    rating = 0;
    text = "";
    showToast("已刪除評價", { label: "復原", run: () => put(review) });
  }
</script>

{#snippet stars(value: number, size = "size-4")}
  <span class="inline-flex" role="img" aria-label={`${value} 顆星`}>
    {#each [1, 2, 3, 4, 5] as position (position)}
      <Icon name="star" class={[size, position <= Math.round(value) ? "text-star" : "text-neutral-40"]} />
    {/each}
  </span>
{/snippet}

{#snippet review(author: string, value: number, date: string, body: string, own = false)}
  <article class="review relative rounded-card bg-white p-4 lg:p-8">
    <header class="flex items-center gap-3">
      <span class="grid size-11 shrink-0 place-items-center rounded-full bg-primary-10 font-semibold text-primary-120" aria-hidden="true">{author[0]}</span>
      <div class="min-w-0 grow">
        <h3 class="truncate text-body leading-normal">{author}</h3>
        <p class="flex items-center gap-2 text-body2">{@render stars(value)}<time datetime={date}>{date}</time></p>
      </div>
    </header>
    <p class="mt-4 break-words whitespace-pre-line">{body}</p>
    {#if own}
      <!-- 手機放在內文下方，第一行才放得下名字和日期 -->
      <p class="-mb-2 flex justify-end gap-3 sm:absolute sm:top-4 sm:right-4 sm:mb-0 lg:top-8 lg:right-8">
        <button type="button" class="px-1 py-2.5 transition-colors hover:text-primary" onclick={edit}>修改</button>
        <button type="button" class="px-1 py-2.5 transition-colors hover:text-alert" onclick={remove}>刪除</button>
      </p>
    {/if}
  </article>
{/snippet}

<div class="grid gap-4">
  <div class="grid gap-6 rounded-card bg-white p-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 lg:p-8">
    <div class="grid justify-items-center gap-1 text-center">
      <b class="text-h1 font-semibold text-black">{formatRating(average)}</b>
      {@render stars(average, "size-5")}
      <span class="text-body2">{formatNumber(total)} 條評論</span>
    </div>
    <ul class="grid" aria-label="依星數篩選">
      {#each rows as { value, share } (value)}
        <li>
          <button
            type="button"
            class="row flex w-full items-center gap-3 rounded-md px-2 py-1 text-body2 transition-colors hover:bg-primary-10 aria-pressed:bg-primary-10"
            aria-pressed={star === value}
            onclick={() => (star = star === value ? 0 : value)}
          >
            <span class="w-8 shrink-0 text-left">{value} 星</span>
            <span class="h-2 grow overflow-hidden rounded-full bg-neutral-40">
              <span class="block h-full rounded-full bg-star" style="width:{share}%"></span>
            </span>
            <span class="w-10 shrink-0 text-right tabular-nums">{share}%</span>
          </button>
        </li>
      {/each}
    </ul>
  </div>

  <div class="contents" data-personal>
    {#if canReview && (editing || !mine)}
      <form class="rounded-card bg-white p-4 lg:p-8" onsubmit={submit}>
        <fieldset>
          <legend class="font-semibold text-black">你覺得這堂課如何？</legend>
          <div class="mt-3 flex items-center gap-3">
            <div class="picker flex">
              {#each [1, 2, 3, 4, 5] as value (value)}
                <label class={["p-1 transition-colors", value <= rating ? "text-star" : "text-neutral-40"]}>
                  <input type="radio" class="sr-only" name="rating" {value} bind:group={rating} aria-label={`${value} 顆星，${labels[value]}`} />
                  <Icon name="star" class="size-8" />
                </label>
              {/each}
            </div>
            <span class="text-body2">{labels[rating]}</span>
          </div>
        </fieldset>
        <label for="review" class="sr-only">評價內容</label>
        <textarea
          id="review"
          bind:value={text}
          maxlength="300"
          class="field scroll-area mt-3 block h-25 resize-none py-3.75"
          placeholder="分享你的學習心得，給正在考慮的同學參考"
        ></textarea>
        <div class="mt-4 flex justify-end gap-3">
          {#if editing}<button type="button" class="btn btn-plain min-h-12 px-5" onclick={() => (editing = false)}>取消</button>{/if}
          <button type="submit" class="btn btn-primary min-h-12 px-5" disabled={!rating || !text.trim()}>送出評價</button>
        </div>
      </form>
    {:else if canReview && mine}
      {@render review(`${current.current?.name ?? ""}（我）`, mine.rating, mine.date, mine.text, true)}
    {/if}
  </div>

  {#each visible as item (item.id)}
    {@render review(item.author, item.rating, item.date, item.text)}
  {:else}
    <div class="grid justify-items-center gap-4 rounded-card bg-white px-6 py-12 text-center">
      {@render stars(star, "size-6")}
      <p>精選評價裡沒有 {star} 顆星的。</p>
      <button type="button" class="btn btn-outline min-h-12 px-5" onclick={() => (star = 0)}>看全部評價</button>
    </div>
  {/each}
  {#if !star && !expanded && matches.length > FIRST}
    <button type="button" class="btn btn-outline mx-auto w-full sm:w-66" onclick={() => (expanded = true)}>看更多評價</button>
  {/if}
</div>

<style>
  .review {
    animation: review 0.35s var(--ease-out) both;
  }
  @keyframes review {
    from {
      opacity: 0;
      transform: translateY(0.75rem);
    }
  }
  .picker label:has(:focus-visible) {
    border-radius: var(--radius-sm);
    outline: 2px solid var(--color-primary);
  }
  @media (hover: hover) {
    /* 滑過時先預覽到這一顆 */
    .picker:hover label {
      color: var(--color-star);
    }
    .picker label:hover ~ label {
      color: var(--color-neutral-40);
    }
  }
</style>
