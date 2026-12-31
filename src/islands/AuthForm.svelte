<script lang="ts">
  import { onMount } from "svelte";
  import { paths } from "@/lib/paths";
  import { nameFromEmail, signIn } from "@/lib/session";
  import { cart, unselected } from "@/lib/store";
  import { isEmail, safeNext } from "@/lib/validation";
  import TextField from "./TextField.svelte";

  interface Props {
    mode: "login" | "register";
    providers: { name: string; icon: string }[];
  }

  let { mode, providers }: Props = $props();

  const REMEMBER = "learning:remember";
  let email = $state("");
  let password = $state("");
  let confirmation = $state("");
  let remember = $state(false);
  let search = $state("");

  const action = $derived(mode === "login" ? "登入" : "註冊");
  const errors = $derived({
    email: isEmail(email) ? "" : "電子信箱格式不正確",
    password: password.length >= 8 ? "" : "密碼至少 8 個字",
    confirmation: mode === "login" || confirmation === password ? "" : "兩次輸入的密碼不一樣",
  });
  const valid = $derived(
    !errors.email && !errors.password && (mode === "login" || (confirmation && !errors.confirmation)),
  );

  onMount(() => {
    search = location.search;
    try {
      const saved = localStorage.getItem(REMEMBER);
      if (saved && mode === "login") {
        email = saved;
        remember = true;
      }
    } catch {
      // 讀不到就讓使用者自己填。
    }
  });

  function enter(name: string, address: string) {
    signIn(name, address, mode === "register");
    const next = safeNext(new URLSearchParams(location.search).get("next"), paths.home);
    // 要結帳的課程都買過時，直接回購物車，才看得到為什麼少了課程。
    const nothingToPay = cart.get().every((slug) => unselected.get().includes(slug));
    location.replace(next === paths.checkout && nothingToPay ? paths.cart : next);
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!valid) return;
    try {
      if (remember) localStorage.setItem(REMEMBER, email);
      else localStorage.removeItem(REMEMBER);
    } catch {
      // 記不住帳號不影響登入。
    }
    enter(nameFromEmail(email), email.trim());
  }
</script>

<div class="grid gap-4">
  {#each providers as { name, icon } (name)}
    <button type="button" class="btn btn-plain relative w-full" onclick={() => enter("Jessica", "jessicadesigner@gmail.com")}>
      <img src={icon} alt="" width="24" height="24" class="absolute left-3.75" />
      <span class="-ml-4 max-[22.5rem]:ml-4">使用 {name} 帳號登入</span>
    </button>
  {/each}
</div>

<form class="mt-6 lg:mt-10" novalidate onsubmit={submit}>
  <p class="mb-4 font-semibold text-black">或使用 Learning 帳號{action}</p>
  <div class="grid gap-4">
    <TextField
      label="電子信箱"
      type="email"
      placeholder="請輸入電子信箱"
      autocomplete="email"
      bind:value={email}
      error={errors.email}
    />
    <TextField
      label="密碼"
      type="password"
      placeholder="請輸入密碼"
      autocomplete={mode === "login" ? "current-password" : "new-password"}
      bind:value={password}
      error={errors.password}
    />
    {#if mode === "register"}
      <TextField
        label="確認密碼"
        type="password"
        placeholder="請再輸入一次密碼"
        autocomplete="new-password"
        bind:value={confirmation}
        error={errors.confirmation}
      />
    {/if}
  </div>
  {#if mode === "login"}
    <div class="mt-2 flex justify-between">
      <label class="flex items-center gap-2">
        <input type="checkbox" class="check" bind:checked={remember} />記住帳號
      </label>
      <a href={paths.forgot} class="transition-colors hover:text-primary">忘記密碼？</a>
    </div>
  {/if}
  <button type="submit" class="btn btn-primary mt-6 w-full lg:mt-10" disabled={!valid}>立即{action}</button>
</form>

{#if mode === "register"}
  <p class="mt-2 text-body2 lg:mt-4 max-lg:-mr-2 max-lg:[word-spacing:-0.27em] min-[22.5rem]:whitespace-nowrap">
    建立帳號即表示您同意我們的 <a href={paths.terms} class="underline underline-offset-2 hover:text-primary">服務條款</a>
    及 <a href={paths.privacy} class="underline underline-offset-2 hover:text-primary">隱私權政策</a>
  </p>
{/if}
<p class="mt-6 lg:mt-10">
  {mode === "login" ? "沒有 Learning 帳號嗎？" : "已經有 Learning 帳號了嗎？"}
  <a
    href={`${mode === "login" ? paths.register : paths.login}${search}`}
    class="ml-0.75 font-semibold text-primary underline underline-offset-2 hover:text-primary-120"
  >
    {mode === "login" ? "立即註冊" : "立即登入"}
  </a>
</p>
