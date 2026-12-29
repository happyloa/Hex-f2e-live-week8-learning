<script lang="ts">
  import { paths } from "@/lib/paths";
  import { isEmail } from "@/lib/validation";
  import TextField from "./TextField.svelte";

  let email = $state("");
  let sent = $state("");
</script>

{#if sent}
  <p role="status">如果 <b class="font-semibold text-black">{sent}</b> 已經註冊，幾分鐘內會收到重設密碼的信。沒收到時，先看看垃圾信件匣。</p>
  <button type="button" class="btn btn-outline mt-10 w-full" onclick={() => (sent = "")}>換一個信箱</button>
{:else}
  <p class="mb-6">輸入註冊時的電子信箱，我們會寄出重設密碼的連結。</p>
  <form
    novalidate
    onsubmit={(event) => {
      event.preventDefault();
      if (isEmail(email)) sent = email.trim();
    }}
  >
    <TextField
      label="電子信箱"
      type="email"
      placeholder="請輸入電子信箱"
      autocomplete="email"
      bind:value={email}
      error={isEmail(email) ? "" : "電子信箱格式不正確"}
    />
    <button type="submit" class="btn btn-primary mt-10 w-full" disabled={!isEmail(email)}>寄送重設連結</button>
  </form>
{/if}
<p class="mt-10">
  想起密碼了？
  <a href={paths.login} class="ml-1 font-semibold text-primary underline underline-offset-2 hover:text-primary-120">回到登入</a>
</p>
