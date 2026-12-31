import { expect, open, test } from "./test";

test.use({ member: true });

test("從上次的單元接著上課，換單元與標記完成都會記住", async ({ page }) => {
  await open(page, "/learn/python-basics/");
  await expect(page.getByText("第 15 單元，共 36 單元")).toBeVisible();
  await expect(page.getByText("已完成 14 / 36")).toBeVisible();

  await page.getByRole("button", { name: "標記為完成" }).click();
  await expect(page.getByText("已完成 15 / 36")).toBeVisible();
  await page.getByRole("button", { name: "下一個單元", exact: true }).click();
  await expect(page.getByText("第 16 單元，共 36 單元")).toBeVisible();

  await open(page, "/learn/python-basics/");
  await expect(page.getByText("第 16 單元，共 36 單元")).toBeVisible();
  await expect(page.getByText("已完成 15 / 36")).toBeVisible();
});

test("單元播完會標記完成，倒數後可以立即播放下一個", async ({ page }) => {
  await open(page, "/learn/python-basics/?unit=15");
  const player = page.getByRole("group", { name: "播放器" });
  const slider = player.getByRole("slider", { name: "播放進度" });
  await slider.press("End");
  await slider.press("ArrowLeft");
  await player.getByRole("button", { name: "播放", exact: true }).last().click();
  await expect(player.getByText("秒後播放下一個單元")).toBeVisible();
  await expect(page.getByText("已完成 15 / 36")).toBeVisible();
  await player.getByRole("button", { name: "立即播放" }).click();
  await expect(page.getByText("第 16 單元，共 36 單元")).toBeVisible();
  await expect(player.getByRole("button", { name: "暫停" }).last()).toBeVisible();
});

test("筆記可以新增、刪除和復原", async ({ page }) => {
  await open(page, "/learn/python-basics/");
  await expect(page.getByText("還沒有筆記")).toBeVisible();
  await page.getByLabel("筆記內容").fill("先畫流程圖再寫程式");
  await page.getByRole("button", { name: "新增筆記" }).click();
  const note = page.getByRole("listitem").filter({ hasText: "先畫流程圖再寫程式" });
  await expect(note).toBeVisible();
  await note.getByRole("button", { name: "刪除這則筆記" }).click();
  await expect(note).toHaveCount(0);
  await page.getByRole("button", { name: "復原" }).click();
  await expect(note).toBeVisible();
});

test("寫筆記時不會自動換單元，筆記記在開始寫的地方", async ({ page }) => {
  await open(page, "/learn/python-basics/?unit=15");
  const player = page.getByRole("group", { name: "播放器" });
  const slider = player.getByRole("slider", { name: "播放進度" });
  await slider.press("End");
  await slider.press("ArrowLeft");
  await page.getByLabel("筆記內容").fill("這段要再看一次");
  await player.getByRole("button", { name: "播放", exact: true }).last().click();
  await expect(player.getByText("寫完筆記後播放下一個單元")).toBeVisible();
  await page.getByRole("button", { name: "新增筆記" }).click();
  await expect(page.getByText("第 16 單元，共 36 單元")).toBeVisible({ timeout: 10_000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("learning:notes")!));
  expect(saved[0].unit).toBe(14);
});

test("點過播放器後快捷鍵仍然有效", async ({ page }) => {
  await open(page, "/learn/python-basics/?unit=15");
  const player = page.getByRole("group", { name: "播放器" });
  const pause = player.getByRole("button", { name: "暫停" }).last();
  await player.getByRole("button", { name: "播放", exact: true }).last().click();
  await expect(pause).toBeVisible();
  await page.keyboard.press("k");
  await expect(player.getByRole("button", { name: "播放", exact: true }).last()).toBeVisible();
  await page.keyboard.press(" ");
  await expect(pause).toBeVisible();
});

test("最後一個單元是作業時，完成後回到我的課程", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("learning:purchased", '["html-css-website"]'),
  );
  await open(page, "/learn/html-css-website/?unit=142");
  await page.getByRole("button", { name: "我完成了" }).click();
  await page.getByRole("link", { name: "回到我的課程" }).click();
  await page.waitForURL("**/account/");
});

test("只是打開教室不會留下進度", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("learning:progress", "{}"));
  await open(page, "/learn/python-basics/");
  await page.goto("/courses/python-basics/");
  expect(await page.evaluate(() => localStorage.getItem("learning:progress"))).toBe("{}");
  await expect(page.getByText("還沒開始上課").filter({ visible: true }).first()).toBeVisible();
});

test("全部單元完成後出現完課畫面", async ({ page }) => {
  await page.addInitScript(() => {
    const done = Array.from({ length: 35 }, (_, index) => index);
    localStorage.setItem(
      "learning:progress",
      JSON.stringify({ "python-basics": { done, last: 35, time: 0 } }),
    );
  });
  await open(page, "/learn/python-basics/?unit=36");
  await page.getByRole("button", { name: "標記為完成" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("已完成 36 / 36")).toBeVisible();
});

test("在其他分頁登出後，教室回到登入頁", async ({ page, context }) => {
  await open(page, "/learn/python-basics/");
  const other = await context.newPage();
  await other.goto("/");
  await other.evaluate(() => localStorage.setItem("learning:member", "null"));
  await page.waitForURL("**/login/?next=%2Flearn%2Fpython-basics%2F");
});

test("還沒買的課程不能上課", async ({ page }) => {
  await open(page, "/learn/html-css-website/");
  await expect(page.getByRole("heading", { name: "你還沒有這堂課" })).toBeVisible();
  await page.getByRole("link", { name: "看課程介紹" }).click();
  await page.waitForURL("**/courses/html-css-website/");
});

test("沒登入時教室會先請使用者登入", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await page.goto("/learn/python-basics/");
  await page.waitForURL("**/login/**");
  await context.close();
});
