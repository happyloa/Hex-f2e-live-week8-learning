import type { Locator } from "@playwright/test";
import { expect, open, test } from "./test";

/** 文字佔幾行 */
const lines = (locator: Locator) =>
  locator.evaluate((element) =>
    Math.round(element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight)),
  );

// 設計稿只有 1920 和 375，中間的寬度最容易擠壞。
for (const width of [1024, 1100, 1200, 1280])
  test.describe(`${width}px 寬`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("首頁和分類頁的標題不會擠成很多行", async ({ page }) => {
      await open(page, "/");
      expect(await lines(page.getByRole("heading", { name: "火熱募資課程" }))).toBe(1);
      const explore = page.getByRole("heading", { name: /想學什麼嗎/ });
      expect(await lines(explore)).toBeLessThanOrEqual(2);
      await open(page, "/category/programming/");
      expect(await lines(explore)).toBeLessThanOrEqual(2);
    });

    test("購買卡不會蓋住課程內容", async ({ page }) => {
      await open(page, "/courses/html-css-website/");
      const card = (await page.locator("aside[data-purchase]").boundingBox())!;
      for (const id of ["reviews", "questions"]) {
        const section = page.locator(`#${id}`);
        await section.scrollIntoViewIfNeeded();
        const box = (await section.boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(card.x);
        expect(await section.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      }
    });

    test("購物車的課名和金額放得下", async ({ page }) => {
      await open(page, "/cart/");
      for (const title of await page.locator("ul li h2").all())
        expect((await title.boundingBox())!.width).toBeGreaterThan(150);
      for (const price of await page.locator("main").getByText(/^NT\$ [\d,]+$/).filter({ visible: true }).all())
        expect(await lines(price)).toBe(1);
    });
  });
