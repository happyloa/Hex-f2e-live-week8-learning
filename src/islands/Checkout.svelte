<script lang="ts">
  import { onMount } from "svelte";
  import type { CatalogItem } from "@/lib/images";
  import { formatPrice } from "@/lib/format";
  import { live } from "@/lib/live.svelte";
  import { paths } from "@/lib/paths";
  import { cart, member, orders, purchased, removeFromCart, unselected } from "@/lib/store";
  import {
    digits,
    formatCard,
    formatExpiry,
    isCitizenCertificate,
    isEmail,
    isFutureExpiry,
    isMobileBarcode,
  } from "@/lib/validation";
  import OrderSummary from "./OrderSummary.svelte";
  import TextField from "./TextField.svelte";

  type Logo = { src: string; alt: string; width: number };
  interface Props {
    catalog: CatalogItem[];
    logo: string;
    icons: Record<"visa" | "mastercard" | "jcb" | "linePay" | "jkopay", Logo>;
  }

  let { catalog, logo, icons }: Props = $props();

  const slugs = live(cart);
  const skipped = live(unselected);
  const items = $derived(
    slugs.current
      .filter((slug) => !skipped.current.includes(slug))
      .flatMap((slug) => catalog.find((item) => item.slug === slug) ?? []),
  );
  const total = $derived(items.reduce((sum, item) => sum + item.price, 0));

  const cards = $derived([icons.visa, icons.mastercard, icons.jcb]);
  const payments: { id: string; label: string; logos: Logo[]; note?: string }[] = $derived([
    { id: "card", label: "信用卡一次付清", logos: cards },
    {
      id: "installment",
      label: "信用卡分期",
      logos: cards,
      note: "下一步將連至第三方金流服務進行辦卡，您所有的交易資訊皆獲得安全保護。",
    },
    {
      id: "line-pay",
      label: "LINE Pay",
      logos: [icons.linePay],
      note: "使用 LINE Pay 付款，可用 LINE Points 折抵。您將被導入「LINE Pay」付款頁面進行安全結帳。",
    },
    {
      id: "jkopay",
      label: "街口支付",
      logos: [icons.jkopay],
      note: "可用街口幣折抵，街口支付全用戶不分等級，使用街利存帳戶付款享筆筆 2% 街口幣，回饋無上限！",
    },
    {
      id: "atm",
      label: "ATM 轉帳",
      logos: [],
      note: "下一步將連至第三方金流選擇銀行並取得繳費資訊",
    },
    {
      id: "store",
      label: "超商付款",
      logos: [],
      note: "超商付款將加收 NT$30 手續費，若募資失敗手續費將不進行退款。",
    },
  ]);

  let payment = $state("card");
  let card = $state({ number: "", expiry: "", cvc: "" });
  let invoice = $state({
    name: "",
    email: "",
    type: "personal",
    delivery: "learning",
    carrier: "",
    company: "",
    taxId: "",
    zip: "",
    address: "",
  });
  let processing: HTMLDialogElement;

  const cardErrors = $derived({
    number: digits(card.number).length === 16 ? "" : "請輸入 16 碼卡號",
    expiry: isFutureExpiry(card.expiry) ? "" : "請輸入未過期的月 / 年",
    cvc: /^\d{3}$/.test(card.cvc) ? "" : "請輸入 3 碼",
  });
  const invoiceErrors = $derived({
    name: invoice.name.trim() ? "" : "請填寫姓名",
    email: isEmail(invoice.email) ? "" : "電子信箱格式不正確",
    carrier:
      invoice.type !== "personal" || invoice.delivery === "learning"
        ? ""
        : invoice.delivery === "mobile"
          ? isMobileBarcode(invoice.carrier)
            ? ""
            : "格式為 / 加上 7 碼英文或數字"
          : isCitizenCertificate(invoice.carrier)
            ? ""
            : "格式為 2 碼英文加上 14 碼數字",
    company: invoice.type === "personal" || invoice.company.trim() ? "" : "請填寫公司抬頭",
    taxId: invoice.type === "personal" || /^\d{8}$/.test(invoice.taxId) ? "" : "請輸入 8 碼統一編號",
    zip: invoice.type === "personal" || /^\d{3}(\d{2,3})?$/.test(invoice.zip) ? "" : "請輸入 3 到 6 碼郵遞區號",
    address: invoice.type === "personal" || invoice.address.trim() ? "" : "請填寫地址",
  });
  const valid = $derived(
    items.length > 0 &&
      (payment !== "card" || Object.values(cardErrors).every((error) => !error)) &&
      Object.values(invoiceErrors).every((error) => !error),
  );

  onMount(() => {
    if (!cart.get().some((slug) => !unselected.get().includes(slug))) location.replace(paths.cart);
  });

  function fillLastInvoice() {
    invoice.name = "Jessica Wang";
    invoice.email = member.get()?.email || "jessicadesigner@gmail.com";
  }

  function pay() {
    if (!valid) return;
    processing.showModal();
    const now = new Date();
    const date = new Intl.DateTimeFormat("sv-SE").format(now);
    const bought = items.map((item) => item.slug);
    const order = {
      id: `L${digits(date)}${String(now.getTime() % 1000).padStart(3, "0")}`,
      date,
      courses: bought,
      total,
      payment: payments.find((item) => item.id === payment)!.label,
    };
    setTimeout(() => {
      orders.update((list) => [order, ...list]);
      purchased.update((list) => [...new Set([...bought, ...list])]);
      removeFromCart(...bought);
      location.replace(paths.complete);
    }, 1800);
  }
</script>

<div class="lg:shell flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_26rem] lg:items-start lg:gap-6">
  <form class="grid gap-4 lg:gap-8" onsubmit={(event) => { event.preventDefault(); pay(); }}>
    <section class="panel" aria-labelledby="items-title">
      <div class="head flex items-baseline gap-4">
        <h2 id="items-title">商品明細</h2>
        <span class="text-body2 lg:text-body">共 {items.length} 項課程</span>
      </div>
      <ol class="px-3 lg:px-6">
        {#each items as item, index (item.slug)}
          <li class="flex min-h-28 items-center gap-3 border-b border-neutral-40 last:border-0 lg:min-h-22">
            <span class="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-body2 font-semibold text-white">
              {index + 1}
            </span>
            <span class="grow max-lg:max-w-48">{item.title}</span>
            <b class="mr-3 ml-auto shrink-0 font-semibold text-black">{formatPrice(item.price)}</b>
          </li>
        {/each}
      </ol>
    </section>

    <section class="panel" aria-labelledby="payment-title">
      <div class="head"><h2 id="payment-title">付款方式</h2></div>
      <div class="grid gap-10 px-3 py-9 lg:px-6" role="radiogroup" aria-labelledby="payment-title">
        {#each payments as { id, label, logos, note } (id)}
          <div>
            <label class="flex min-h-6 w-fit items-center gap-2">
              <input type="radio" class="radio" name="payment" value={id} bind:group={payment} />
              {label}
              <span class={["flex items-center gap-2", id === "installment" ? "ml-2" : "ml-4"]}>
                {#each logos as image (image.src)}
                  <img src={image.src} alt={image.alt} width={image.width} style="height:auto" />
                {/each}
              </span>
            </label>
            {#if payment === id}
              <div class="mt-4 ml-8 rounded-xl bg-neutral-10 p-3 lg:p-6">
                {#if id === "card"}
                  <div class="group relative">
                    <div class="grid max-w-120 grid-cols-2 gap-x-4 gap-y-2.5">
                      <TextField
                        class="col-span-2"
                        label="信用卡卡號"
                        placeholder="**** **** **** ****"
                        inputmode="numeric"
                        autocomplete="off"
                        bind:value={() => card.number, (value) => (card.number = formatCard(value))}
                        error={cardErrors.number}
                      />
                      <TextField
                        label="信用卡有限期限"
                        placeholder="MM / YY"
                        inputmode="numeric"
                        autocomplete="off"
                        bind:value={() => card.expiry, (value) => (card.expiry = formatExpiry(value))}
                        error={cardErrors.expiry}
                      />
                      <TextField
                        label="卡片背面後三碼"
                        placeholder="CVC / CVV"
                        inputmode="numeric"
                        autocomplete="off"
                        bind:value={() => card.cvc, (value) => (card.cvc = digits(value).slice(0, 3))}
                        error={cardErrors.cvc}
                      />
                    </div>
                    <!-- 填寫卡片時才出現，平常不影響版面 -->
                    <p class="pointer-events-none absolute rounded-lg bg-primary-10 p-3 text-body2 text-primary-120 opacity-0 transition-opacity group-focus-within:opacity-100 max-lg:inset-x-0 max-lg:bottom-full max-lg:mb-2 max-lg:shadow-card lg:top-6 lg:right-0 lg:w-54">
                      這是切版練習，不會扣款，也不會送出或儲存卡片資料。請用任意 16 碼測試，不要輸入真的卡號。
                    </p>
                  </div>
                  <p class="mt-4 text-tiny lg:text-body2">
                    本公司採用喬睿科技 TapPay 金流交易系統，消費者刷卡時直接在銀行端系統中交易，本公司不會留下您的信用卡資料，以保障你的權益，資料傳輸過程採用嚴密的 SSL 2048bit 加密技術保護。
                  </p>
                {:else}
                  <p>{note}</p>
                {/if}
              </div>
            {/if}
          </div>
        {/each}
      </div>
    </section>

    <section class="panel max-lg:-mt-px" aria-labelledby="invoice-title">
      <div class="head invoice"><h2 id="invoice-title">發票選項</h2></div>
      <div class="px-6 py-4">
        <button type="button" class="btn btn-outline" onclick={fillLastInvoice}>帶入上次結帳資料</button>
        <div class="mt-6 grid gap-x-4 gap-y-6 lg:grid-cols-2">
          <TextField
            label="姓名"
            placeholder="請填寫真實姓名"
            autocomplete="name"
            bind:value={invoice.name}
            error={invoiceErrors.name}
          />
          <TextField
            label="聯絡用電子信箱"
            type="email"
            placeholder="請填寫電子信箱"
            autocomplete="email"
            bind:value={invoice.email}
            error={invoiceErrors.email}
          />
          <div>
            <label for="invoice-type">發票類型 <span class="text-alert" aria-hidden="true">*</span></label>
            <select id="invoice-type" class="field mt-1.25" bind:value={invoice.type}>
              <option value="personal">電子發票</option>
              <option value="company">統編發票</option>
            </select>
            <p class="hint mt-2">如需開立統編，請選擇統編發票</p>
          </div>
          {#if invoice.type === "personal"}
            <div>
              <label for="invoice-delivery">領取方式 <span class="text-alert" aria-hidden="true">*</span></label>
              <select
                id="invoice-delivery"
                class="field mt-1.25"
                bind:value={invoice.delivery}
                onchange={() => (invoice.carrier = "")}
              >
                <option value="learning">存在 Learning 中，中獎寄信通知</option>
                <option value="mobile">手機條碼載具</option>
                <option value="citizen">自然人憑證</option>
              </select>
            </div>
            {#if invoice.delivery !== "learning"}
              <TextField
                class="lg:col-start-2"
                label={invoice.delivery === "mobile" ? "手機條碼載具" : "自然人憑證"}
                placeholder={invoice.delivery === "mobile" ? "/ABC1234" : "AB12345678901234"}
                autocomplete="off"
                bind:value={() => invoice.carrier, (value) => (invoice.carrier = value.toUpperCase())}
                error={invoiceErrors.carrier}
              />
            {/if}
          {:else}
            <TextField
              label="公司抬頭"
              placeholder="請填寫公司抬頭"
              autocomplete="organization"
              bind:value={invoice.company}
              error={invoiceErrors.company}
            />
            <TextField
              label="統一編號"
              placeholder="請填寫 8 碼統一編號"
              inputmode="numeric"
              autocomplete="off"
              bind:value={() => invoice.taxId, (value) => (invoice.taxId = digits(value).slice(0, 8))}
              error={invoiceErrors.taxId}
            />
            <TextField
              label="郵遞區號"
              placeholder="請填寫郵遞區號"
              inputmode="numeric"
              autocomplete="postal-code"
              bind:value={() => invoice.zip, (value) => (invoice.zip = digits(value).slice(0, 6))}
              error={invoiceErrors.zip}
            />
            <TextField
              class="lg:col-span-2"
              label="地址"
              placeholder="請填寫發票寄送地址"
              autocomplete="street-address"
              bind:value={invoice.address}
              error={invoiceErrors.address}
            />
          {/if}
        </div>
      </div>
    </section>
    <button class="sr-only" tabindex="-1" aria-hidden="true" disabled={!valid}>送出</button>
  </form>

  <OrderSummary count={items.length} {total} label="同意並付款" disabled={!valid} onaction={pay} />
</div>

<dialog
  bind:this={processing}
  aria-label="正在處理您的訂單"
  oncancel={(event) => event.preventDefault()}
  class="processing w-[min(100%-3rem,27.5rem)] rounded-card bg-white pt-19.75 pb-19.5 shadow-card outline-none"
>
  <div class="grid justify-items-center gap-14.5" role="status">
    <div class="flex gap-4" aria-hidden="true">
      {#each [0, 0.15, 0.3] as delay (delay)}
        <span class="size-3 animate-dot rounded-full bg-black" style="animation-delay:{delay}s;opacity:{1 - delay * 1.8}"></span>
      {/each}
    </div>
    <div class="grid justify-items-center gap-4">
      <img src={logo} alt="Learning" width="200" height="32" />
      <p class="text-h6 font-semibold text-black">正在處理您的訂單</p>
    </div>
  </div>
</dialog>

<style>
  .panel {
    background: var(--color-white);
  }
  .head {
    padding: 1rem 0.75rem 0.9375rem;
    border-bottom: 1px solid var(--color-neutral-40);
  }
  .head h2 {
    font-size: var(--text-body);
    line-height: 1.5;
  }
  .invoice {
    padding: 1rem 1.5rem 0.875rem;
  }
  .invoice h2 {
    font-size: var(--text-h5);
    line-height: 1.25;
  }
  .hint {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: var(--text-body2);
  }
  .hint::before {
    width: 1rem;
    height: 1rem;
    background: var(--color-primary);
    content: "";
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-51 -51 102 102' stroke='%23000' stroke-width='29' stroke-linecap='round'%3E%3Cpath d='M0 0v-35M0 0l33.300-10.800M0 0l20.600 28.300M0 0l-20.600 28.300M0 0l-33.300-10.800'/%3E%3C/svg%3E")
      center / contain no-repeat;
  }
  .processing::backdrop {
    backdrop-filter: blur(0.5rem);
  }
  @media (width >= 64rem) {
    .panel {
      border-radius: var(--radius-card);
    }
    .head {
      padding: 0.96875rem 1.5rem;
    }
    .head h2 {
      font-size: var(--text-h5);
      line-height: 1.2;
    }
  }
</style>
