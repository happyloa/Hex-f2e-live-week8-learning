import { expect, open, test } from "./test";

/** 章節導覽跳過去後，區塊標題要停在導覽列下方，不能被蓋住或跑掉。 */
for (const slug of ["html-css-website", "python-basics"])
  test(`章節導覽停在正確的位置：${slug}`, async ({ page, isMobile }) => {
    await open(page, `/courses/${slug}/`);
    const tabs = page.locator("[data-course-tabs]");
    for (const id of ["questions", "units", "teacher", "intro", "questions"]) {
      const tab = tabs.locator(`a[href="#${id}"]`);
      await tab.click();
      await expect
        .poll(() =>
          page
            .locator(`#${id}`)
            .evaluate((section) => Math.round(section.getBoundingClientRect().top)),
        )
        .toBe(isMobile ? 200 : 240);
      await expect(tab).toHaveAttribute("aria-current", "true");
    }
  });
