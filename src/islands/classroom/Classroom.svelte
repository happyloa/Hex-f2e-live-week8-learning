<script lang="ts">
  import { onMount } from "svelte";
  import type { Chapter } from "@/data/course-content";
  import type { Course } from "@/data/courses";
  import { parseClock } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { paths } from "@/lib/paths";
  import { noProgress, progress, purchased, type Progress } from "@/lib/store";
  import Icon from "../Icon.svelte";
  import ChapterList from "./ChapterList.svelte";
  import CompletedDialog from "./CompletedDialog.svelte";
  import Notes from "./Notes.svelte";
  import Player from "./Player.svelte";

  interface Props {
    course: Pick<Course, "slug" | "title" | "funding">;
    chapters: Chapter[];
    poster: string;
    emptyImage: string;
  }

  /** 播完後幾秒自動接下一個單元 */
  const COUNTDOWN = 5;
  let { course, chapters, poster, emptyImage }: Props = $props();

  const owned = live(purchased);
  const saved = live(progress);
  const entry = $derived(saved.current[course.slug] ?? noProgress);

  const units = $derived(
    chapters
      .flatMap((item, chapter) => item.units.map((unit) => ({ ...unit, chapter })))
      .map((unit, index) => ({ ...unit, index, seconds: parseClock(unit.duration) })),
  );
  let current = $state(0);
  let time = $state(0);
  let playing = $state(false);
  /** 自動接下一單元的倒數，null 代表沒有在倒數 */
  let countdown = $state<number | null>(null);
  /** 還沒送出的筆記 */
  let draft = $state("");
  let tab = $state<"units" | "notes">("units");
  let stage: HTMLElement | undefined = $state();
  let completed: CompletedDialog | undefined = $state();

  const unit = $derived(units[current]!);
  const next = $derived(units[current + 1]);
  const done = $derived(entry.done.filter((index) => index < units.length));
  const isDone = $derived(done.includes(current));

  const save = (change: Partial<Progress>) =>
    progress.update((all) => ({
      ...all,
      [course.slug]: { ...(all[course.slug] ?? noProgress), ...change },
    }));
  const savePosition = () => {
    if (purchased.get().includes(course.slug) && !course.funding)
      save({ last: current, time: Math.floor(time) });
  };

  function go(index: number, start = 0, autoplay = false) {
    if (!units[index]) return;
    countdown = null;
    current = index;
    time = Math.min(start, units[index].seconds);
    playing = autoplay && units[index].kind === "video";
    savePosition();
    history.replaceState(null, "", `?unit=${index + 1}`);
    if (stage && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: "nearest" });
  }

  function setDone(index: number, value: boolean) {
    const before = done.length;
    const list = done.filter((item) => item !== index);
    save({ done: value ? [...list, index].sort((a, b) => a - b) : list, last: current, time: Math.floor(time) });
    if (value && before < units.length && done.length === units.length) {
      countdown = null;
      playing = false;
      completed?.show();
      return true;
    }
    return false;
  }

  function ended() {
    if (!setDone(current, true) && next) countdown = COUNTDOWN;
  }
  function submitHomework() {
    if (!setDone(current, true) && next) go(next.index);
  }

  // 倒數到 0 就播下一個單元。筆記寫到一半時先停住，不要打斷。
  const writing = $derived(draft.trim() !== "");
  $effect(() => {
    if (countdown === null || writing) return;
    const timer = setTimeout(() => {
      if (countdown === null) return;
      if (countdown > 1) countdown -= 1;
      else if (next) go(next.index, 0, true);
    }, 1000);
    return () => clearTimeout(timer);
  });

  // 暫停時存一次，播放中每 5 秒存一次，重新整理後會接著看。
  $effect(() => {
    if (!playing) return;
    const timer = setInterval(savePosition, 5000);
    return () => {
      clearInterval(timer);
      savePosition();
    };
  });

  onMount(() => {
    const requested = Number(new URLSearchParams(location.search).get("unit")) - 1;
    const position = progress.get()[course.slug] ?? noProgress;
    const index = units[requested] ? requested : units[position.last] ? position.last : 0;
    current = index;
    // 上次已經看到底的單元，從頭開始放。
    const start = index === position.last ? position.time : 0;
    time = start < units[index]!.seconds - 1 ? start : 0;
    // 只是打開看看、沒有動過進度就不存，課程頁才不會把這堂課當成上過了。
    const opened = time;
    const leave = () => {
      if (time !== opened) savePosition();
    };
    addEventListener("pagehide", leave);
    return () => removeEventListener("pagehide", leave);
  });
</script>

{#snippet message(title: string, text: string, href: string, label: string)}
  <section class="shell grid justify-items-center px-6 py-20 text-center lg:py-30">
    <img src={emptyImage} alt="" width="150" height="155" />
    <h1 class="mt-8 text-h5 lg:text-h3">{title}</h1>
    <p class="mt-4 max-w-120">{text}</p>
    {#if course.funding && owned.current.includes(course.slug)}
      <div class="mt-6 h-2 w-full max-w-80 overflow-hidden rounded-full bg-neutral-40">
        <div class="h-full rounded-full bg-primary" style="width:{Math.min(100, course.funding.progress)}%"></div>
      </div>
    {/if}
    <div class="mt-8 flex flex-wrap justify-center gap-4">
      <a {href} class="btn btn-primary">{label}</a>
      <a href={paths.account} class="btn btn-outline">回到我的課程</a>
    </div>
  </section>
{/snippet}

{#if !owned.current.includes(course.slug)}
  {@render message("你還沒有這堂課", "購買後就能在這裡上課，學習進度和筆記也會保留。", paths.course(course.slug), "看課程介紹")}
{:else if course.funding}
  {@render message(
    "這堂課還沒開課",
    course.funding.progress >= 100
      ? "募資已經達標，講師正在準備內容，上線後會通知你。"
      : `目前募資進度 ${course.funding.progress}%，還有 ${course.funding.days} 天。達標後就會公布上線日期。`,
    paths.course(course.slug),
    "看課程介紹",
  )}
{:else}
  <div class="shell grid grid-cols-1 gap-4 pb-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-6 lg:py-6 lg:pb-20">
    <div class="contents lg:grid lg:min-w-0 lg:gap-6">
      <div class="stage max-lg:-mx-3 max-lg:portrait:sticky max-lg:portrait:top-16 max-lg:z-10" bind:this={stage}>
        {#if unit.kind === "video"}
          <Player
            title={unit.title}
            kicker={chapters[unit.chapter]!.title}
            {poster}
            seconds={unit.seconds}
            bind:time
            bind:playing
            shortcuts
            priority
            onended={ended}
            overlay={countdown === null ? undefined : upNext}
            class="aspect-video lg:rounded-card"
          />
        {:else}
          <section class="grid content-center justify-items-center gap-4 bg-white px-6 py-12 text-center lg:aspect-video lg:rounded-card">
            <span class="grid size-14 place-items-center rounded-full bg-primary-10 text-primary"><Icon name="edit" class="size-7" /></span>
            <h2 class="text-h5">{chapters[unit.chapter]!.title}：作業</h2>
            <p class="max-w-120">把這一章學到的內容做成一個小成品。完成後可以貼到課程問答區，講師和同學會給你回饋。</p>
            <div class="mt-2 flex flex-wrap justify-center gap-3">
              {#if isDone && !next}
                <a href={paths.account} class="btn btn-primary">回到我的課程</a>
              {:else}
                <button type="button" class="btn btn-primary" onclick={submitHomework}>{isDone ? "前往下一個單元" : "我完成了"}</button>
              {/if}
              <a href={`${paths.course(course.slug)}#questions`} class="btn btn-outline">前往問答區</a>
            </div>
          </section>
        {/if}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-4 max-lg:pt-2">
        <div class="min-w-0 max-lg:w-full">
          <p class="text-body2">第 {current + 1} 單元，共 {units.length} 單元</p>
          <h1 class="mt-1 text-h6 lg:text-h5">{unit.title}</h1>
        </div>
        <div class="flex gap-2 max-lg:w-full">
          <button
            type="button"
            class="btn-icon !border-neutral-40 !h-12 !w-12 disabled:!bg-neutral-40 disabled:!text-neutral-60"
            aria-label="上一個單元"
            disabled={current === 0}
            onclick={() => go(current - 1)}
          >
            <Icon name="previous" />
          </button>
          <button
            type="button"
            class={["btn min-h-12 px-4 max-lg:grow", isDone ? "btn-outline" : "btn-primary"]}
            aria-pressed={isDone}
            onclick={() => setDone(current, !isDone)}
          >
            {#if isDone}<Icon name="check" class="size-5" />{/if}{isDone ? "已完成" : "標記為完成"}
          </button>
          <button
            type="button"
            class="btn-icon !border-neutral-40 !h-12 !w-12 disabled:!bg-neutral-40 disabled:!text-neutral-60"
            aria-label="下一個單元"
            disabled={!next}
            onclick={() => go(current + 1)}
          >
            <Icon name="next" />
          </button>
        </div>
      </div>

      <div class="flex gap-6 border-b border-neutral-40 lg:hidden" role="group" aria-label="切換內容">
        <button type="button" class="tab px-0" aria-current={tab === "units" ? "true" : undefined} onclick={() => (tab = "units")}>課程單元</button>
        <button type="button" class="tab px-0" aria-current={tab === "notes" ? "true" : undefined} onclick={() => (tab = "notes")}>我的筆記</button>
      </div>
      <div class={[tab !== "notes" && "max-lg:hidden"]}>
        <Notes
          bind:text={draft}
          course={course.slug}
          unit={current}
          {time}
          titles={units.map(({ title }) => title)}
          onjump={(index, seconds) => go(index, seconds)}
        />
      </div>
    </div>

    <ChapterList
      titles={chapters.map(({ title }) => title)}
      {units}
      {done}
      {current}
      onselect={(index) => go(index, 0, true)}
      class={[tab !== "units" && "max-lg:hidden"]}
    />
  </div>
  <CompletedDialog bind:this={completed} title={course.title} slug={course.slug} />
{/if}

{#snippet upNext()}
  <p class="text-body2 text-white/80" role="status">{writing ? "寫完筆記後播放下一個單元" : `${countdown} 秒後播放下一個單元`}</p>
  <p class="text-h6 font-semibold lg:text-h5">{next?.title}</p>
  <div class="flex gap-3">
    <button type="button" class="btn min-h-12 border-white px-5 text-white hover:bg-white/15" onclick={() => (countdown = null)}>取消</button>
    <button type="button" class="btn btn-primary min-h-12 px-5" onclick={() => next && go(next.index, 0, true)}>立即播放</button>
  </div>
{/snippet}

<style>
  .stage {
    scroll-margin-top: 5.5rem;
  }
</style>
