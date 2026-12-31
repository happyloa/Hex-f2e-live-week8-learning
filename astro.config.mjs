import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://hex-f2e-live-week8-learning.piafyoyo06.workers.dev",
  trailingSlash: "always",
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [
    svelte(),
    sitemap({ filter: (page) => !/\/(account|cart|checkout|ui-kit|learn|partials|login|register|forgot-password|notifications)\//.test(page) }),
  ],
  vite: { plugins: [tailwindcss()] },
});
