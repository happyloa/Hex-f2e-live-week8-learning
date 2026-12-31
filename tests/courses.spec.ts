import { expect, open, test } from "./test";

test("課程列表可以換頁、選主題和排序", async ({ page }) => {
  await open(page, "/category/programming/");
  const list = page.locator("[data-list] > li").filter({ visible: true });
  await expect(list).toHaveCount(24);
  await page.locator("[data-pagination]").getByRole("button", { name: "第 2 頁" }).click();
  await expect(list).toHaveCount(2);
  await expect(page).toHaveURL(/page=2/);

  // 推薦課程的「話題最高」依評論數排
  await page.getByRole("button", { name: "話題最高" }).click();
  await expect(page.locator("[data-highlights] [data-course]").filter({ visible: true }).first()).toHaveAttribute("data-course", "html-css-website");

  const row = page.locator("[data-highlights] [data-course]").filter({ visible: true });
  await page.getByRole("group", { name: "推薦方式" }).getByRole("button", { name: "最新課程" }).click();
  await expect(row).toHaveCount(12);
  await expect(row.first()).toHaveAttribute("data-course", "playwright-testing");

  await page.locator('[data-topic-chip="網頁開發"]').click();
  await expect(page).toHaveURL(/topic=/);
  await page.reload();
  await expect(page.locator("[data-discovery]")).toBeHidden();
  await page.locator("[data-sort=price]").click();
  const prices = await list.evaluateAll((items) =>
    items.map((item) => Number((item as HTMLElement).dataset.price)),
  );
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual(prices.toSorted((a, b) => a - b));
});

test("搜尋課程", async ({ page }) => {
  await open(page, "/courses/?q=python");
  await expect(page.locator("[data-list] > li").filter({ visible: true })).not.toHaveCount(0);
  await open(page, "/courses/?q=zzzz");
  await expect(page.locator("[data-results] [data-empty]")).toBeVisible();
});

test("找不到的網址回應 404，而且不會被快取", async ({ request, baseURL }) => {
  const response = await request.get(new URL("/_astro/missing.css", baseURL).href);
  expect(response.status()).toBe(404);
  expect(response.headers()["cache-control"]).toBe("no-store");
});

test("課程介紹展開、章節與試看", async ({ page }) => {
  await open(page, "/courses/html-css-website/");
  await page.getByRole("button", { name: "展開更多" }).click();
  await expect(page.locator("[data-intro-more]")).toBeHidden();
  await expect(page.locator("[data-intro] p").last()).toBeInViewport();

  await page.getByRole("button", { name: "全部展開" }).click();
  await expect(page.locator("[data-units] details:not([open])")).toHaveCount(0);
  await page.locator("[data-open-dialog=trial]").first().click();
  const trial = page.getByRole("dialog", { name: "試看單元：課程說明" });
  await expect(trial).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trial).toBeHidden();
});

test("沒登入時收藏會先請使用者登入", async ({ page }) => {
  await open(page, "/courses/html-css-website/");
  await page.locator("[data-favorite]").first().click();
  await page.waitForURL("**/login/?next=*");
});

test.describe("已登入", () => {
  test.use({ member: true });

  test("收藏課程", async ({ page }) => {
    await open(page, "/courses/html-css-website/");
    await page.locator("[data-favorite]").first().click();
    await expect(page.getByText("已收藏")).toBeVisible();
    await open(page, "/account/favorites/");
    await expect(page.locator("[data-course]").filter({ visible: true })).toHaveCount(3);
  });

  test("在課程頁提問", async ({ page }) => {
    await open(page, "/courses/html-css-website/");
    await page.locator("#questions").scrollIntoViewIfNeeded();
    const question = "請問課程會教到 Flexbox 嗎？";
    await page.locator("#question").fill(question);
    await page.locator(".ask").getByRole("button").last().click();
    await expect(page.locator("#questions article").getByText(question)).toBeVisible();
  });
});
