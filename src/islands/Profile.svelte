<script lang="ts">
  import { onMount } from "svelte";
  import { member } from "@/lib/store";
  import { showToast } from "@/lib/toast";
  import { isEmail } from "@/lib/validation";
  import TextField from "./TextField.svelte";

  let name = $state("Jessica");
  let email = $state("jessicadesigner@gmail.com");
  const valid = $derived(Boolean(name.trim()) && isEmail(email));

  onMount(() => {
    const current = member.get();
    if (current) ({ name, email } = current);
  });

  function save(event: SubmitEvent) {
    event.preventDefault();
    if (!valid) return;
    member.set({ name: name.trim(), email: email.trim() });
    showToast("已儲存個人檔案");
  }
</script>

<form class="grid max-w-135 gap-6" novalidate onsubmit={save}>
  <TextField label="顯示名稱" autocomplete="nickname" maxlength={20} bind:value={name} />
  <TextField
    label="電子信箱"
    type="email"
    autocomplete="email"
    bind:value={email}
    error={isEmail(email) ? "" : "電子信箱格式不正確"}
  />
  <button type="submit" class="btn btn-primary mt-4 w-full sm:w-fit" disabled={!valid}>儲存</button>
</form>
