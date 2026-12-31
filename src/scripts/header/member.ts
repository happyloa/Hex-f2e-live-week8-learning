import { paths } from "@/lib/paths";
import { member } from "@/lib/store";
import { flash } from "@/lib/toast";

/** 登入狀態、會員名稱與登出按鈕。 */
export function startMember() {
  let leaving = false;
  member.subscribe((current) => {
    document.documentElement.toggleAttribute("data-member", Boolean(current));
    if (current)
      document
        .querySelectorAll("[data-member-name]")
        .forEach((element) => (element.textContent = current.name));
    // 在其他分頁登出，或登出後按上一頁回到會員頁時，不能再顯示會員的內容。
    else if (!leaving && document.documentElement.hasAttribute("data-members-only"))
      location.replace(`${paths.login}?next=${encodeURIComponent(location.pathname + location.search)}`);
  });
  document.querySelectorAll("[data-logout]").forEach((button) =>
    button.addEventListener("click", () => {
      leaving = true;
      member.set(null);
      flash("已登出");
      location.assign(paths.home);
    }),
  );
}
