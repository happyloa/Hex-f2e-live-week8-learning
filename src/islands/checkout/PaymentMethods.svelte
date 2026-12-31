<script lang="ts">
  import TextField from "../TextField.svelte";
  import { checkCard, payments, type Card, type Logos } from "@/lib/checkout";
  import { digits, formatCard, formatExpiry } from "@/lib/validation";
  import Panel from "./Panel.svelte";

  interface Props {
    icons: Logos;
    selected: string;
    card: Card;
  }

  let { icons, selected = $bindable(), card = $bindable() }: Props = $props();
  const errors = $derived(checkCard(card));
</script>

<Panel id="payment-title" title="付款方式">
  <div class="grid gap-10 px-3 py-9 lg:px-6" role="radiogroup" aria-labelledby="payment-title">
    {#each payments as { id, label, logos, note } (id)}
      <div>
        <label class="flex min-h-6 w-fit items-center gap-2">
          <input type="radio" class="radio" name="payment" value={id} bind:group={selected} />
          {label}
          <span class={["flex items-center gap-2", id === "installment" ? "ml-2" : "ml-4"]}>
            {#each logos as name (name)}
              <img src={icons[name].src} alt={icons[name].alt} width={icons[name].width} style="height:auto" />
            {/each}
          </span>
        </label>
        {#if selected === id}
          <div class="mt-4 ml-8 rounded-xl bg-neutral-10 p-3 lg:p-6">
            {#if id === "card"}
              <div class="group relative">
                <div class="grid max-w-120 grid-cols-2 gap-x-4 gap-y-2.5">
                  <TextField
                    class="col-span-2"
                    label="信用卡卡號"
                    name="number"
                    placeholder="**** **** **** ****"
                    inputmode="numeric"
                    autocomplete="off"
                    bind:value={() => card.number, (value) => (card.number = formatCard(value))}
                    error={errors.number}
                  />
                  <TextField
                    label="信用卡有限期限"
                    name="expiry"
                    placeholder="ＭＭ / YY"
                    inputmode="numeric"
                    autocomplete="off"
                    bind:value={() => card.expiry, (value) => (card.expiry = formatExpiry(value))}
                    error={errors.expiry}
                  />
                  <TextField
                    label="卡片背面後三碼"
                    name="cvc"
                    placeholder="CVC / CVV"
                    inputmode="numeric"
                    autocomplete="off"
                    bind:value={() => card.cvc, (value) => (card.cvc = digits(value).slice(0, 3))}
                    error={errors.cvc}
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
</Panel>
