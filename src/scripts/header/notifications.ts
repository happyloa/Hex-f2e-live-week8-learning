import { notificationsRead, sample } from "@/lib/store";

/** 通知的已讀狀態，選單和通知頁共用。 */
export function startNotifications() {
  // 新註冊的帳號沒買過課程，不會收到開課通知。
  if (!sample.get())
    document.querySelectorAll("[data-notification=funded]").forEach((item) => item.parentElement!.remove());
  const items = [...document.querySelectorAll<HTMLElement>("[data-notification]")];
  const ids = [...new Set(items.map((item) => item.dataset.notification!))];
  const readAll = document.querySelectorAll<HTMLButtonElement>("[data-read-all]");

  items.forEach((item) =>
    item.addEventListener("click", () =>
      notificationsRead.update((list) => [...new Set([...list, item.dataset.notification!])]),
    ),
  );
  readAll.forEach((button) => button.addEventListener("click", () => notificationsRead.set(ids)));
  notificationsRead.subscribe((list) => {
    items.forEach((item) =>
      item.toggleAttribute("data-read", list.includes(item.dataset.notification!)),
    );
    const done = ids.every((id) => list.includes(id));
    readAll.forEach((button) => (button.disabled = done));
    document.querySelectorAll<HTMLElement>("[data-unread-dot]").forEach((dot) => (dot.hidden = done));
  });
}
