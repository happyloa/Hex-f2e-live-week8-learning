const number = new Intl.NumberFormat("en-US");

export const formatNumber = (value: number) => number.format(value);
export const formatPrice = (value: number) => `NT$ ${number.format(value)}`;
/** 評分固定顯示一位小數 */
export const formatRating = (value: number) => value.toFixed(1);

/** 125 → 02:05 */
export const formatClock = (seconds: number) =>
  [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

/** 02:05 → 125 */
export const parseClock = (clock: string) =>
  clock.split(":").reduce((total, part) => total * 60 + Number(part), 0);

/** 今天的日期：2024-01-05 */
export const today = () => new Intl.DateTimeFormat("sv-SE").format(new Date());

/** 2024-01-05 → 2024/01/05 */
export const formatDate = (value: string) => value.replaceAll("-", "/");
