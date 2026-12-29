interface Env {
  ASSETS: { fetch(input: URL): Promise<Response> };
}

/**
 * 只有找不到靜態檔案時才會執行。
 * `_headers` 的長期快取也會套用到 404，部署同步的空檔若有人拿到 404，
 * 瀏覽器會把它當成樣式檔存一年，所以 404 改由這裡回應並禁止快取。
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const page = await env.ASSETS.fetch(new URL("/404/", request.url));
    const headers = new Headers(page.headers);
    headers.set("Cache-Control", "no-store");
    return new Response(page.body, { status: 404, headers });
  },
};
