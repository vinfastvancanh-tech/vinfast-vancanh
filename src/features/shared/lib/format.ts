export function formatVnd(millions: number): string {
  return `${Math.round(millions * 1_000_000).toLocaleString("vi-VN")} ₫`;
}