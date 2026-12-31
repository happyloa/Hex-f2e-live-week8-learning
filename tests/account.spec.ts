import { expect, open, test } from "./test";

test("會員頁要先登入", async ({ page }) => {
  await page.goto("/account/");
  await page.waitForURL("**/login/?next=%2Faccount%2F");
});

test("登入後不會被帶到其他網站", async ({ page, baseURL }) => {
  await open(page, "/login/?next=//evil.example/x");
  await page.getByRole("button", { name: /Google/ }).click();
  await page.waitForURL((url) => url.pathname !== "/login/");
  expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
});

test("註冊時檢查兩次密碼", async ({ page }) => {
  await open(page, "/register/");
  const submit = page.getByRole("button", { name: "立即註冊" });
  const confirm = page.getByPlaceholder("請再輸入一次密碼");
  await page.getByPlaceholder("請輸入電子信箱").fill("jessica@example.com");
  await page.getByPlaceholder("請輸入密碼").fill("abcdefgh");
  await confirm.fill("abcdefgx");
  await confirm.blur();
  await expect(page.getByText("兩次輸入的密碼不一樣")).toBeVisible();
  await expect(submit).toBeDisabled();
  await confirm.fill("abcdefgh");
  await submit.click();
  await page.waitForURL((url) => url.pathname === "/");

  // 新帳號沒有示範內容，也不會帶到前一個帳號的發票資料
  expect(await page.evaluate(() => localStorage.getItem("learning:invoice"))).toBe("null");
  await open(page, "/notifications/");
  await expect(page.locator("main [data-notification]")).toHaveCount(1);
  await open(page, "/account/");
  await expect(page.locator("[data-my-courses] [data-empty]")).toBeVisible();
  await open(page, "/account/orders/");
  await expect(page.locator("details")).toHaveCount(0);
  await open(page, "/account/works/");
  await expect(page.getByText("還沒有作品")).toBeVisible();
});

test.describe("已登入", () => {
  test.use({ member: true });

  test("我的課程可以依狀態篩選", async ({ page }) => {
    await open(page, "/account/");
    const courses = page.locator("[data-course]").filter({ visible: true });
    await expect(courses).toHaveCount(4);
    await page.locator("[data-state=finished]").click();
    await expect(courses).toHaveCount(1);
    await page.locator("[data-state=waiting]").click();
    await expect(page.locator("[data-my-courses] [data-empty]")).toBeVisible();
  });

  test("修改顯示名稱", async ({ page }) => {
    await open(page, "/account/profile/");
    await page.getByLabel("顯示名稱").fill("小明");
    await page.getByRole("button", { name: "儲存" }).click();
    await expect(page.locator("main [data-member-name]")).toHaveText("小明");
  });

  test("通知開關會記住設定，也可以清除示範資料", async ({ page }) => {
    await open(page, "/account/settings/");
    const promotion = page.getByRole("switch", { name: /優惠消息/ });
    await promotion.check();
    await page.reload();
    await expect(promotion).toBeChecked();
    await page.getByRole("button", { name: "清除示範資料" }).click();
    await page.locator("[data-reset]").click();
    await page.waitForURL((url) => url.pathname === "/");
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  });

  test("登出後按上一頁看不到會員頁", async ({ page }) => {
    await open(page, "/account/orders/");
    await page.locator("[data-menu=member]").click();
    await page.locator("#menu-member [data-logout]").click();
    await page.waitForURL((url) => url.pathname === "/");
    await page.goBack();
    await page.waitForURL("**/login/?next=%2Faccount%2Forders%2F");
  });

  test("在其他分頁登出後，會員頁回到登入頁", async ({ page, context }) => {
    await open(page, "/account/");
    const other = await context.newPage();
    await other.goto("/");
    await other.evaluate(() => localStorage.setItem("learning:member", "null"));
    await page.waitForURL("**/login/?next=%2Faccount%2F");
  });
});
