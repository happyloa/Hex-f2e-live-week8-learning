import { expect, open, test } from "./test";

test("手機選單進入分類再返回，最後前往登入", async ({ page }) => {
  await open(page, "/");
  await page.locator("[data-open-dialog=mobile-menu]").click();
  await page.locator("[data-submenu=programming]").click();
  const submenu = page.locator("[data-submenu-panel=programming]");
  await expect(submenu.getByText("網頁前端")).toBeVisible();
  await submenu.locator("[data-submenu-back]").click();
  await expect(page.locator("[data-menu-root]")).toBeVisible();
  await page.locator("#mobile-menu").getByRole("link", { name: "登入 / 註冊" }).click();
  await page.waitForURL("**/login/**");
});

test("手機選單可以展開搜尋列，也可以關閉", async ({ page }) => {
  await open(page, "/");
  const menu = page.locator("#mobile-menu");
  await page.locator("[data-open-dialog=mobile-menu]").click();
  await menu.getByRole("button", { name: "搜尋課程" }).click();
  const field = page.locator("#mobile-search");
  await expect(field).toBeFocused();
  await menu.getByRole("button", { name: "關閉搜尋" }).click();
  await expect(field).toBeHidden();
  await menu.getByRole("button", { name: "關閉選單" }).click();
  await expect(menu).toBeHidden();

  await page.locator("[data-open-dialog=mobile-menu]").click();
  await menu.getByRole("button", { name: "搜尋課程" }).click();
  await field.fill("Python");
  await field.press("Enter");
  await page.waitForURL("**/courses/?q=Python");
});

test("手指拖曳主視覺會換張", async ({ page }) => {
  await open(page, "/");
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x === undefined ? [] : [{ x, y: 250 }],
    });
  await touch("touchStart", 300);
  for (let x = 290; x >= 150; x -= 20) await touch("touchMove", x);
  await touch("touchEnd");
  await expect(page.locator("[data-hero-dot]").nth(1)).toHaveAttribute("aria-current", "true");
});

for (const width of [320, 360, 375, 640, 768])
  test(`課程列表的人數不會折行或被蓋住：${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await open(page, "/category/programming/");
    const counts = page.locator("[data-list] article").getByText("位同學加入").filter({ visible: true });
    const heights = await counts.evaluateAll((items) => items.map((item) => item.clientHeight));
    expect(heights.length).toBeGreaterThan(10);
    expect(Math.max(...heights)).toBeLessThan(24);
    // 評分不能蓋到人數
    const overlaps = await counts.evaluateAll((items) =>
      items.filter((item) => {
        const text = document.createRange();
        text.selectNodeContents(item);
        const a = text.getBoundingClientRect();
        const b = item.parentElement!.nextElementSibling!.getBoundingClientRect();
        return a.right > b.left && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      }).length,
    );
    expect(overlaps).toBe(0);
  });

for (const path of ["/", "/category/programming/", "/courses/html-css-website/", "/cart/"])
  test(`320px 寬不會左右捲動：${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

test("320px 寬看得到完整的問答分頁", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, "/courses/html-css-website/");
  const pages = page.getByRole("navigation", { name: "問答分頁" });
  await pages.scrollIntoViewIfNeeded();
  for (let current = 2; current <= 10; current++) {
    await pages.getByRole("button", { name: "下一頁" }).click();
    await expect(pages.locator("[aria-current=page]").filter({ visible: true })).toHaveText(String(current));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test.describe("已登入", () => {
  test.use({ member: true });

  test("從手機選單登出", async ({ page }) => {
    await open(page, "/");
    await page.locator("[data-open-dialog=mobile-menu]").click();
    await page.locator("[aria-controls=menu-tab-member]").click();
    await expect(page.locator("#menu-tab-member").getByText("訂單記錄")).toBeVisible();
    await page.locator("#mobile-menu [data-logout]").click();
    await expect(page.locator("html")).not.toHaveAttribute("data-member");
  });

  test("控制列收起後，點畫面中央先叫出控制列，再點才暫停", async ({ page }) => {
    await open(page, "/learn/python-basics/?unit=15");
    const player = page.getByRole("group", { name: "播放器" });
    const controls = player.locator(".controls");
    await player.getByRole("button", { name: "播放", exact: true }).last().tap();
    await expect(controls).toHaveCSS("opacity", "0", { timeout: 6000 });
    const box = (await player.boundingBox())!;
    const tap = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await tap();
    await expect(controls).toHaveCSS("opacity", "1");
    await expect(player).toHaveAttribute("data-playing");
    await tap();
    await expect(player).not.toHaveAttribute("data-playing");
  });

  test("購物車的金額列可以展開，捲到底停在頁尾上方", async ({ page }) => {
    await open(page, "/cart/");
    await page.getByRole("button", { name: "展開明細" }).click();
    await page.getByRole("button", { name: "收合明細" }).click();
    const bar = page.locator("div.sticky.bottom-0");
    await expect(bar).toBeInViewport();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(async () => {
        const [a, b] = [await bar.boundingBox(), await page.locator("footer").boundingBox()];
        return a!.y + a!.height <= b!.y + 1;
      })
      .toBe(true);
  });

  test("結帳頁在 320px 寬不會左右捲動", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "/checkout/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
