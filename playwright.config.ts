import { defineConfig, devices } from "@playwright/test";

const port = 4321;
/** 設定 BASE_URL 時改測那個網址，例如已部署的網站。 */
const baseURL = process.env.BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL,
    // 用電腦上已安裝的 Chrome，不必另外下載瀏覽器。
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: "mobile.spec.ts",
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testMatch: ["mobile.spec.ts", "course-tabs.spec.ts"],
      use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 }, channel: "chrome" },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npx wrangler dev --ip 127.0.0.1 --port ${port}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});
