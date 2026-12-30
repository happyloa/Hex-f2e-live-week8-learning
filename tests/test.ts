import { expect, test as base, type Page } from "@playwright/test";

interface Options {
  /** 測試開始時就已登入 */
  member: boolean;
}

/** 每個測試結束時，頁面不能有程式錯誤、主控台錯誤或載入失敗的檔案。 */
export const test = base.extend<Options>({
  member: [false, { option: true }],
  page: async ({ page, member }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("response", (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    if (member)
      await page.addInitScript(() => {
        // 只在第一頁登入，之後才測得到登出。
        if (sessionStorage.getItem("signed-in")) return;
        sessionStorage.setItem("signed-in", "1");
        localStorage.setItem(
          "learning:member",
          JSON.stringify({ name: "Jessica", email: "jessica@example.com" }),
        );
      });
    await use(page);
    expect(errors).toEqual([]);
  },
});

export { expect };

/** 等頁面上的 Svelte 元件都能操作。捲到附近才載入的元件不算。 */
export async function ready(page: Page) {
  await expect(page.locator('astro-island[ssr]:not([client="visible"])')).toHaveCount(0);
}

export async function open(page: Page, path: string) {
  await page.goto(path);
  await ready(page);
}

/** 自訂的下拉選單 */
export async function choose(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).click();
}
