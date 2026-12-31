import { expect, open, test } from "./test";

test("探索選單可以換分類和主題，按 Esc 關閉", async ({ page }) => {
  await open(page, "/");
  await page.locator("[data-menu=explore]").click();
  const menu = page.locator("#menu-explore");
  const programming = menu.locator("[data-category-panel=programming]");
  await menu.locator('[data-topic="網頁前端"]').hover();
  await expect(programming.locator('[data-topic=""]')).toHaveText("所有程式");
  await expect(programming.locator("[data-topics]").filter({ visible: true })).toHaveCount(3);
  await menu.locator("[data-category=music]").hover();
  await expect(menu.locator("[data-category-panel=music] [data-panel-title]")).toHaveText(
    "熱門音樂課程",
  );
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.locator("[data-menu=explore]")).toBeFocused();
});

test("探索選單可以只用鍵盤走完", async ({ page }) => {
  await open(page, "/");
  const trigger = page.locator("[data-menu=explore]");
  const menu = page.locator("#menu-explore");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(menu.locator("[data-category]").first()).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(menu.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(menu.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("訪客看不到通知的未讀標記", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator("[data-unread-dot]").filter({ visible: true })).toHaveCount(0);
});

test("搜尋欄沒填會提醒，填了才搜尋", async ({ page }) => {
  await open(page, "/");
  const header = page.locator("header");
  const field = page.locator("#header-search");
  const clear = header.getByRole("button", { name: "清除搜尋文字" });
  await expect(field).toHaveAttribute("type", "search");
  await expect(clear).toBeHidden();
  await header.getByRole("button", { name: "搜尋", exact: true }).click();
  await expect(page.locator("#header-search-hint")).toBeVisible();
  await field.fill("音樂");
  await expect(page.locator("#header-search-hint")).toBeHidden();
  await clear.click();
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await field.fill("python");
  await field.press("Enter");
  await page.waitForURL("**/courses/?q=python");
});

test("主視覺輪播循環切換", async ({ page }) => {
  await open(page, "/");
  const dots = page.locator("[data-hero-dot]");
  const next = page.locator("[data-hero-next]");
  await next.click();
  await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
  await next.click();
  await next.click();
  await expect(dots.nth(0)).toHaveAttribute("aria-current", "true");
  await page.locator("[data-hero-prev]").click();
  await expect(dots.nth(2)).toHaveAttribute("aria-current", "true");
});

test("課程列的箭頭會往後捲", async ({ page }) => {
  await open(page, "/");
  const row = page.locator("section[aria-labelledby=hot-title]");
  await row.scrollIntoViewIfNeeded();
  await row.locator("[data-next]").click();
  await expect
    .poll(() => row.locator("[data-track]").evaluate((track) => track.scrollLeft))
    .toBeGreaterThan(100);
});

test.describe("已登入", () => {
  test.use({ member: true });

  test("會員選單與通知", async ({ page }) => {
    await open(page, "/");
    await page.locator("[data-menu=member]").click();
    await expect(page.locator("#menu-member").getByText("訂單記錄")).toBeVisible();
    await page.locator("[data-menu=notifications]").click();
    await expect(page.locator("#menu-member")).toBeHidden();
    await expect(page.locator("#menu-notifications")).toBeVisible();
    await page.locator("#menu-notifications [data-read-all]").click();
    await expect(page.locator("[data-unread-dot]").first()).toBeHidden();
  });

  test("1024px 寬時選單不會超出畫面", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await open(page, "/");
    for (const name of ["explore", "member"]) {
      await page.locator(`[data-menu=${name}]`).click();
      const box = (await page.locator(`#menu-${name}`).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(1024);
    }
  });
});
