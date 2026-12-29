export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const digits = (value: string) => value.replace(/\D/g, "");

/** 每四碼一組：1234 5678 9012 3456 */
export const formatCard = (value: string) =>
  digits(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

/** 月 / 年：10 / 30 */
export const formatExpiry = (value: string) => {
  const numbers = digits(value).slice(0, 4);
  return numbers.length > 2 ? `${numbers.slice(0, 2)} / ${numbers.slice(2)}` : numbers;
};

export function isFutureExpiry(value: string, now = new Date()) {
  const [, month, year] = /^(\d{2}) \/ (\d{2})$/.exec(value) ?? [];
  if (!month || !year || Number(month) < 1 || Number(month) > 12) return false;
  return new Date(2000 + Number(year), Number(month), 1) > now;
}

/** 手機條碼：斜線加七碼英數或 + - . */
export const isMobileBarcode = (value: string) => /^\/[0-9A-Z.+-]{7}$/.test(value);
/** 自然人憑證：兩碼英文加十四碼數字 */
export const isCitizenCertificate = (value: string) => /^[A-Z]{2}\d{14}$/.test(value);

/** 登入後要回到的頁面，只接受站內路徑。 */
export function safeNext(value: string | null, fallback: string) {
  if (!value) return fallback;
  try {
    const url = new URL(value, location.origin);
    return url.origin === location.origin && value.startsWith("/")
      ? url.pathname + url.search + url.hash
      : fallback;
  } catch {
    return fallback;
  }
}
