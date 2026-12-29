import type { IconName } from "./icons";
import { paths } from "@/lib/paths";

interface NavigationLink {
  label: string;
  href: string;
  icon: IconName;
}

export const memberLinks: NavigationLink[][] = [
  [
    { label: "個人檔案", href: paths.profile, icon: "user" },
    { label: "我的收藏", href: paths.favorites, icon: "bookmark" },
    { label: "帳號設定", href: paths.settings, icon: "settings" },
  ],
  [
    { label: "訂單記錄", href: paths.orders, icon: "order" },
    { label: "作業成果", href: paths.works, icon: "edit" },
  ],
];

export const footerLinks = [
  { label: "常見問題", href: paths.faq },
  { label: "關於我們", href: paths.about },
  { label: "隱私權政策", href: paths.privacy },
  { label: "使用者條款", href: paths.terms },
];

export const notifications: {
  id: string;
  kind: "system" | "course";
  title: string;
  text: string;
  time: string;
  href: string;
}[] = [
  {
    id: "maintenance",
    kind: "system",
    title: "系統通知",
    text: "6 月 30 日 02:00 網站系統排程更新",
    time: "4 天前",
    href: paths.faq,
  },
  {
    id: "funded",
    kind: "course",
    title: "募資開課",
    text: "您購買的募資課程已成功開課！將於 3 天後公布課程內容，請留意開課通知。",
    time: "7 天前",
    href: paths.account,
  },
];
