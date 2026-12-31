import { paths } from "@/lib/paths";
import { member } from "@/lib/store";
import { flash } from "@/lib/toast";

/** 登入狀態、會員名稱與登出按鈕。 */
export function startMember() {
  member.subscribe((current) => {
    document.documentElement.toggleAttribute("data-member", Boolean(current));
    if (current)
      document
        .querySelectorAll("[data-member-name]")
        .forEach((element) => (element.textContent = current.name));
  });
  document.querySelectorAll("[data-logout]").forEach((button) =>
    button.addEventListener("click", () => {
      member.set(null);
      flash("已登出");
      location.assign(paths.home);
    }),
  );
}
