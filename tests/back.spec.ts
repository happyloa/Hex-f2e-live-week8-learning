import { expect, open, test } from "./test";

// Playwright 預設關閉上一頁快取，一般的 Chrome 會開。
test.use({ member: true, launchOptions: { ignoreDefaultArgs: ["--disable-back-forward-cache"] } });

for (const path of ["/account/orders/", "/learn/python-basics/"])
  test(`登出後按上一頁，從快取回來也看不到會員內容：${path}`, async ({ page }) => {
    await open(page, path);
    await page.goto("/");
    await page.locator("[data-menu=member]").click();
    await page.locator("#menu-member [data-logout]").click();
    await expect(page.getByText("已登出")).toBeVisible();
    await page.evaluate(() => history.back());
    await page.waitForURL(`**/login/?next=${encodeURIComponent(path)}`);
  });

test("在會員頁登出再按上一頁，會回到登入頁", async ({ page }) => {
  await open(page, "/account/orders/");
  await page.locator("[data-menu=member]").click();
  await page.locator("#menu-member [data-logout]").click();
  await page.waitForURL((url) => url.pathname === "/");
  await page.evaluate(() => history.back());
  await page.waitForURL("**/login/?next=%2Faccount%2Forders%2F");
});
