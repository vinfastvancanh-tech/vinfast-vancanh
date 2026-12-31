/** Giá niêm yết kiểu VinFast: `9,6 triệu đồng` (giá API đang lưu đơn vị triệu). */
export function formatPdpListPriceMillions(millions: number): string {
  const formatted = new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: Number.isInteger(millions) ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(millions);
  return `${formatted} triệu đồng`;
}