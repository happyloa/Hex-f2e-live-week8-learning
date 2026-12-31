import { expect, open, ready, test } from "./test";

test("搜尋建議可以用方向鍵選取，找不到時推薦關鍵字", async ({ page }) => {
  await open(page, "/");
  const field = page.locator("header input[type=search]").first();
  await field.click();
  await expect(page.getByText("熱門搜尋")).toBeVisible();
  await field.fill("python");
  const options = page.getByRole("listbox", { name: "搜尋建議" }).getByRole("option");
  await expect(options.first()).toContainText("Python");
  await field.fill("zzz");
  await expect(page.getByText("找不到「zzz」的課程")).toBeVisible();
  await field.press("Escape");
  await expect(page.getByText("找不到「zzz」的課程")).toBeHidden();
  await field.fill("python");
  await expect(options.first()).toContainText("Python");
  await field.press("ArrowDown");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await field.press("Enter");
  await page.waitForURL(/\/courses\/[^/]+\/$/);
});

test("搜尋過的關鍵字會留在最近搜尋，也可以清除", async ({ page }) => {
  await open(page, "/courses/?q=攝影");
  const field = page.locator("header input[type=search]").first();
  await field.fill("<b>吉他</b>");
  await field.press("Enter");
  await page.waitForURL("**/courses/?q=*");
  await open(page, "/");
  await field.click();
  await expect(page.getByText("最近搜尋")).toBeVisible();
  await expect(page.getByRole("option", { name: "<b>吉他</b>" })).toBeVisible();
  await page.getByRole("button", { name: "清除", exact: true }).click();
  await expect(page.getByText("最近搜尋")).toHaveCount(0);
});

test("列表篩選後可以按上一頁，也可以清除條件", async ({ page }) => {
  await open(page, "/courses/?q=zzz");
  await expect(page.getByText("找不到符合的課程")).toBeVisible();
  await page.getByRole("button", { name: "清除條件" }).click();
  await expect(page.getByText("找不到符合的課程")).toBeHidden();
  await expect(page).toHaveURL(/\/courses\/$/);
  await page.goBack();
  await expect(page.getByText("找不到符合的課程")).toBeVisible();
});

test("購物車移除後可以復原，清空後推薦其他課程", async ({ page }) => {
  await open(page, "/cart/");
  const items = page.locator("ul li h2");
  await expect(items).toHaveCount(3);
  const title = await items.first().textContent();
  await page.getByRole("button", { name: /移除|刪除/ }).first().click();
  await expect(items).toHaveCount(2);
  await page.getByRole("button", { name: "復原" }).click();
  await expect(items).toHaveCount(3);
  await expect(items.first()).toHaveText(title!);

  await page.evaluate(() => localStorage.setItem("learning:cart", "[]"));
  await open(page, "/cart/");
  await expect(page.getByRole("heading", { name: "大家都在看" })).toBeVisible();
});

test("復原只放回刪掉的課程，不會改到其他課程的勾選", async ({ page }) => {
  await open(page, "/cart/");
  const boxes = page.locator("ul li input[type=checkbox]");
  await boxes.nth(0).uncheck();
  await page.getByRole("button", { name: "刪除" }).first().click();
  await expect(boxes).toHaveCount(2);
  await boxes.nth(1).uncheck();
  await page.getByRole("button", { name: "復原" }).click();
  await expect(boxes).toHaveCount(3);
  await expect(boxes.nth(0)).not.toBeChecked();
  await expect(boxes.nth(1)).toBeChecked();
  await expect(boxes.nth(2)).not.toBeChecked();
  await expect(page.getByText("1 項課程小計").first()).toBeVisible();
});

test("儲存的資料壞掉時改用初始值", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("learning:cart", "null");
    localStorage.setItem("learning:progress", "[]");
    localStorage.setItem("learning:searches", "{");
  });
  await open(page, "/cart/");
  await expect(page.locator("ul li h2")).toHaveCount(3);
});

test.describe("登入後", () => {
  test.use({ member: true });

  test("買過的課程顯示進度，按鈕帶到教室", async ({ page }) => {
    await open(page, "/courses/python-basics/");
    await expect(page.getByText("已完成 14 / 36 個單元").filter({ visible: true }).first()).toBeVisible();
    await page.locator("[data-buy]").filter({ visible: true }).first().click();
    await page.waitForURL("**/learn/python-basics/**");
  });

  test("可以送出、刪除和復原評價", async ({ page }) => {
    await open(page, "/courses/python-basics/");
    await page.locator("#reviews").scrollIntoViewIfNeeded();
    const reviews = page.locator("#reviews");
    await reviews.getByRole("radio", { name: "4 顆星，很不錯" }).check({ force: true });
    await reviews.getByLabel("評價內容").fill("練習題的份量剛好");
    await reviews.getByRole("button", { name: "送出評價" }).click();
    await expect(reviews.getByText("練習題的份量剛好")).toBeVisible();
    await reviews.getByRole("button", { name: "刪除", exact: true }).click();
    await expect(reviews.getByText("練習題的份量剛好")).toHaveCount(0);
    await page.getByRole("button", { name: "復原" }).click();
    await expect(reviews.getByText("練習題的份量剛好")).toBeVisible();
  });

  test("選超商付款會加上手續費", async ({ page }) => {
    await open(page, "/cart/");
    await page.getByRole("button", { name: /結帳/ }).filter({ visible: true }).first().click();
    await page.waitForURL("**/checkout/**");
    await ready(page);
    await expect(page.getByText("手續費", { exact: true })).toHaveCount(0);
    await page.getByRole("radio", { name: "超商付款" }).check();
    const summary = page.getByRole("complementary");
    await expect(summary.getByText("手續費", { exact: true })).toBeVisible();
    await expect(summary.getByText("NT$ 5,805")).toBeVisible();
  });

  test("結帳填到一半會列出缺的欄位，點了跳到第一個", async ({ page }) => {
    await open(page, "/checkout/");
    await expect(page.getByText(/還有 \d+ 個欄位要填/)).toHaveCount(0);
    await page.getByLabel("信用卡卡號").fill("4111111111111111");
    await page.getByRole("button", { name: /還有 4 個欄位要填/ }).filter({ visible: true }).click();
    await expect(page.getByLabel("信用卡有限期限")).toBeFocused();
  });
});
