const number = new Intl.NumberFormat("en-US");

export const formatNumber = (value: number) => number.format(value);
export const formatPrice = (value: number) => `NT$ ${number.format(value)}`;
/** 評分固定顯示一位小數 */
export const formatRating = (value: number) => value.toFixed(1);

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} 小時`, rest && `${rest} 分`].filter(Boolean).join(" ");
}

/** 125 → 02:05 */
export const formatClock = (seconds: number) =>
  [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

/** 2024-01-05 → 2024/01/05 */
export const formatDate = (value: string) => value.replaceAll("-", "/");
