<script lang="ts">
  import Select from "../Select.svelte";
  import TextField from "../TextField.svelte";
  import { checkInvoice, type Invoice } from "@/lib/checkout";
  import { lastInvoice, member, sample } from "@/lib/store";
  import { digits } from "@/lib/validation";
  import Panel from "./Panel.svelte";

  let { invoice = $bindable() }: { invoice: Invoice } = $props();
  const errors = $derived(checkInvoice(invoice));

  function fillLastInvoice() {
    // 還沒結過帳時用會員資料，示範帳號用設計稿的姓名。
    const { name = "", email = "" } = member.get() ?? {};
    Object.assign(invoice, lastInvoice.get() ?? { name: sample.get() ? "Jessica Wang" : name, email });
  }
</script>

<Panel id="invoice-title" title="發票選項" large class="max-lg:-mt-px">
  <div class="px-6 pt-4 pb-3.75 lg:pb-4">
    <button type="button" class="btn btn-outline" onclick={fillLastInvoice}>帶入上次結帳資料</button>
    <div class="mt-6 grid grid-cols-1 gap-x-4 gap-y-6 lg:grid-cols-2">
      <TextField
        label="姓名"
        name="name"
        placeholder="請填寫真實姓名"
        autocomplete="name"
        bind:value={invoice.name}
        error={errors.name}
      />
      <TextField
        label="聯絡用電子信箱"
        name="email"
        type="email"
        placeholder="請填寫電子信箱"
        autocomplete="email"
        bind:value={invoice.email}
        error={errors.email}
      />
      <div>
        <Select
          label="發票類型"
          required
          bind:value={invoice.type}
          options={[
            { value: "personal", label: "電子發票" },
            { value: "company", label: "統編發票" },
          ]}
        />
        <p class="hint mt-2">如需開立統編，請選擇統編發票</p>
      </div>
      {#if invoice.type === "personal"}
        <Select
          label="領取方式"
          required
          bind:value={invoice.delivery}
          onchange={() => (invoice.carrier = "")}
          options={[
            { value: "learning", label: "存在 Learning 中，中獎寄信通知" },
            { value: "mobile", label: "手機條碼載具" },
            { value: "citizen", label: "自然人憑證" },
          ]}
        />
        {#if invoice.delivery !== "learning"}
          <TextField
            class="lg:col-start-2"
            name="carrier"
            label={invoice.delivery === "mobile" ? "手機條碼載具" : "自然人憑證"}
            placeholder={invoice.delivery === "mobile" ? "/ABC1234" : "AB12345678901234"}
            autocomplete="off"
            bind:value={() => invoice.carrier, (value) => (invoice.carrier = value.toUpperCase())}
            error={errors.carrier}
          />
        {/if}
      {:else}
        <TextField
          label="公司抬頭"
          name="company"
          placeholder="請填寫公司抬頭"
          autocomplete="organization"
          bind:value={invoice.company}
          error={errors.company}
        />
        <TextField
          label="統一編號"
          name="taxId"
          placeholder="請填寫 8 碼統一編號"
          inputmode="numeric"
          autocomplete="off"
          bind:value={() => invoice.taxId, (value) => (invoice.taxId = digits(value).slice(0, 8))}
          error={errors.taxId}
        />
        <TextField
          label="郵遞區號"
          name="zip"
          placeholder="請填寫郵遞區號"
          inputmode="numeric"
          autocomplete="postal-code"
          bind:value={() => invoice.zip, (value) => (invoice.zip = digits(value).slice(0, 6))}
          error={errors.zip}
        />
        <TextField
          class="lg:col-span-2"
          label="地址"
          name="address"
          placeholder="請填寫發票寄送地址"
          autocomplete="street-address"
          bind:value={invoice.address}
          error={errors.address}
        />
      {/if}
    </div>
  </div>
</Panel>
