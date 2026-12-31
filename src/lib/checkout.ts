import { digits, isCitizenCertificate, isEmail, isFutureExpiry, isMobileBarcode } from "./validation";

export type LogoName = "visa" | "mastercard" | "jcb" | "linePay" | "jkopay";
export type Logos = Record<LogoName, { src: string; alt: string; width: number }>;

interface Payment {
  id: string;
  label: string;
  logos: LogoName[];
  note?: string;
  /** 手續費 */
  fee?: number;
}

const cards: LogoName[] = ["visa", "mastercard", "jcb"];
export const payments: Payment[] = [
  { id: "card", label: "信用卡一次付清", logos: cards },
  {
    id: "installment",
    label: "信用卡分期",
    logos: cards,
    note: "下一步將連至第三方金流服務進行辦卡，您所有的交易資訊皆獲得安全保護。",
  },
  {
    id: "line-pay",
    label: "LINE Pay",
    logos: ["linePay"],
    note: "使用 LINE Pay 付款，可用 LINE Points 折抵。您將被導入「LINE Pay」付款頁面進行安全結帳。",
  },
  {
    id: "jkopay",
    label: "街口支付",
    logos: ["jkopay"],
    note: "可用街口幣折抵，街口支付全用戶不分等級，使用街利存帳戶付款享筆筆 2% 街口幣，回饋無上限！",
  },
  {
    id: "atm",
    label: "ATM 轉帳",
    logos: [],
    note: "下一步將連至第三方金流選擇銀行並取得繳費資訊",
  },
  {
    id: "store",
    label: "超商付款",
    logos: [],
    fee: 30,
    note: "超商付款將加收 NT$30 手續費，若募資失敗手續費將不進行退款。",
  },
];

export const emptyCard = { number: "", expiry: "", cvc: "" };
export type Card = typeof emptyCard;

export const emptyInvoice = {
  name: "",
  email: "",
  type: "personal",
  delivery: "learning",
  carrier: "",
  company: "",
  taxId: "",
  zip: "",
  address: "",
};
export type Invoice = typeof emptyInvoice;

/** 還沒填好時，用來提醒的欄位名稱 */
export const fieldLabels: Partial<Record<keyof Card | keyof Invoice, string>> = {
  number: "卡號",
  expiry: "期限",
  cvc: "後三碼",
  name: "姓名",
  email: "電子信箱",
  carrier: "載具",
  company: "公司抬頭",
  taxId: "統一編號",
  zip: "郵遞區號",
  address: "地址",
};

/** 每個欄位的錯誤訊息，空字串代表通過 */
type Errors<T> = Record<keyof T, string>;

export const checkCard = (card: Card): Errors<Card> => ({
  number: digits(card.number).length === 16 ? "" : "請輸入 16 碼卡號",
  expiry: isFutureExpiry(card.expiry) ? "" : "請輸入未過期的月 / 年",
  cvc: /^\d{3}$/.test(card.cvc) ? "" : "請輸入 3 碼",
});

function checkCarrier({ delivery, carrier }: Invoice) {
  if (delivery === "mobile" && !isMobileBarcode(carrier)) return "格式為 / 加上 7 碼英文或數字";
  if (delivery === "citizen" && !isCitizenCertificate(carrier)) return "格式為 2 碼英文加上 14 碼數字";
  return "";
}

/** 電子發票只看載具，統編發票只看公司資料。 */
export function checkInvoice(invoice: Invoice): Omit<Errors<Invoice>, "type" | "delivery"> {
  const personal = invoice.type === "personal";
  return {
    name: invoice.name.trim() ? "" : "請填寫姓名",
    email: isEmail(invoice.email) ? "" : "電子信箱格式不正確",
    carrier: personal ? checkCarrier(invoice) : "",
    company: personal || invoice.company.trim() ? "" : "請填寫公司抬頭",
    taxId: personal || /^\d{8}$/.test(invoice.taxId) ? "" : "請輸入 8 碼統一編號",
    zip: personal || /^\d{3}(\d{2,3})?$/.test(invoice.zip) ? "" : "請輸入 3 到 6 碼郵遞區號",
    address: personal || invoice.address.trim() ? "" : "請填寫地址",
  };
}

export const passes = (errors: Record<string, string>) =>
  Object.values(errors).every((error) => !error);
