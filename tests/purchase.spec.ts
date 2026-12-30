import { choose, expect, open, ready, test } from "./test";

test("從加入購物車、登入到完成訂購", async ({ page }) => {
  await open(page, "/courses/python-basics/");
  await page.locator("[data-add-cart]").first().click();
  await expect(page.getByText("已加入購物車")).toBeVisible();

  await open(page, "/cart/");
  const items = page.locator("ul li h2");
  await expect(items).toHaveCount(4);
  await page.locator("ul li input[type=checkbox]").nth(2).uncheck();
  await page.getByRole("button", { name: "刪除" }).nth(1).click();
  await expect(page.getByText("2 項課程小計").first()).toBeVisible();
  await page.getByRole("button", { name: "前往結帳" }).first().click();

  await page.waitForURL("**/login/?next=*");
  await ready(page);
  const login = page.getByRole("button", { name: "立即登入" });
  await expect(login).toBeDisabled();
  await page.getByPlaceholder("請輸入電子信箱").fill("jessica@example.com");
  await page.getByPlaceholder("請輸入密碼").fill("abcdefgh");
  await login.click();

  await page.waitForURL("**/checkout/");
  await ready(page);
  const pay = page.locator("aside").getByRole("button", { name: "同意並付款" });
  await expect(pay).toBeDisabled();
  await page.getByLabel("信用卡卡號").fill("1234428023840234");
  await expect(page.getByLabel("信用卡卡號")).toHaveValue("1234 4280 2384 0234");
  await page.getByLabel("信用卡有限期限").fill("1239");
  await page.getByLabel("卡片背面後三碼").fill("494");
  await page.getByRole("button", { name: "帶入上次結帳資料" }).click();
  await expect(pay).toBeEnabled();

  await choose(page, "發票類型", "統編發票");
  await expect(pay).toBeDisabled();
  await expect(page.getByRole("combobox", { name: "領取方式" })).toHaveCount(0);
  await page.getByLabel("公司抬頭").fill("六角學院");
  await page.getByLabel("統一編號").fill("12345678");
  await page.getByLabel("郵遞區號").fill("800");
  await page.getByLabel("地址").fill("高雄市");
  await expect(pay).toBeEnabled();

  await choose(page, "發票類型", "電子發票");
  await choose(page, "領取方式", "手機條碼載具");
  await expect(pay).toBeDisabled();
  await page.getByPlaceholder("/ABC1234").fill("/abc1234");
  await expect(pay).toBeEnabled();
  await pay.click();
  await expect(page.getByRole("dialog", { name: "正在處理您的訂單" })).toBeVisible();
  await page.waitForURL("**/checkout/complete/");

  await open(page, "/account/orders/");
  await expect(page.locator("details")).toHaveCount(3);
  await open(page, "/cart/");
  await expect(items).toHaveCount(1);
});

test("購物車是空的", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("learning:cart", "[]"));
  await open(page, "/cart/");
  await expect(page.getByText("購物車還沒有商品")).toBeVisible();
});

test.describe("已登入", () => {
  test.use({ member: true });

  test("沒有選任何課程時不能進入結帳", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("learning:cart", "[]"));
    await page.goto("/checkout/");
    await page.waitForURL("**/cart/");
  });

  test("切換付款方式會顯示各自的說明", async ({ page }) => {
    await open(page, "/checkout/");
    for (const [name, note] of [
      ["信用卡分期", "進行辦卡"],
      ["LINE Pay", "LINE Points"],
      ["街口支付", "街口幣折抵"],
      ["ATM 轉帳", "取得繳費資訊"],
      ["超商付款", "NT$30 手續費"],
    ] as const) {
      await page.getByRole("radio", { name }).check();
      await expect(page.getByText(note)).toBeVisible();
    }
    await expect(page.getByLabel("信用卡卡號")).toHaveCount(0);
  });

  test("下拉選單可以用鍵盤操作", async ({ page }) => {
    await open(page, "/checkout/");
    const select = page.getByRole("combobox", { name: "領取方式" });
    await select.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(select).toHaveAttribute("aria-expanded", "false");
    await expect(select).toContainText("存在 Learning 中");
    await page.keyboard.press("Enter");
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect(select).toContainText("自然人憑證");
    await expect(page.getByPlaceholder("AB12345678901234")).toBeVisible();
  });
});
