# Phần 4 — Product summary (Giá & màu)

**Yêu cầu agent:** *"Làm phần 4 PDP"*

## Goal

Hai cột: trái đổi màu xe; phải tên, badge loại xe, giá, 3 metric, một CTA tư vấn.

## Reference

- `section[data-ebike-pdp-section="product-summary"]`
- Color: `ebike-pdp-v2-color-variant` + swatch pill
- Giá: "Giá niêm yết" + `9,6 triệu đồng` format VN

## Component

- `vehicle-pdp-product-summary.tsx`
- Client sub-component cho chọn màu (state).

## Dữ liệu

| Nguồn | Field |
|-------|--------|
| `vehicles.name` | Tiêu đề |
| `vehicles.priceWithBattery` | Giá niêm yết (format `X,X triệu đồng`) |
| `vehicles.gallery[]` | `id`, `label`, `imageSrc`, `sort`, **`colorCode`** (hex), optional `swatchImageSrc` |
| `pdp_content.productSummary` | `images` (theme + frame + ảnh theo màu), `batteryBadge`, `keyFeatures[3]` |

**keyFeatures** mỗi item: `templateId?` (enum ~5–6 mẫu), `value`, `unit`, `title` (label dài — chọn template hoặc tự nhập).

Chi tiết chờ DB: [13-product-summary-db-pending.md](./13-product-summary-db-pending.md).

## Cố định

- Section `id="pdp-product-summary"`.
- Badge icon pin (SVG shared hoặc Lucide `Battery`).
- Một nút **Liên hệ tư vấn** → `/#tuvan` (không đặt cọc, không chi phí lăn bánh trên site đại lý).

## Hành vi màu

- Một màu active; preview lớn đổi ảnh.
- Swatch: ảnh dot hoặc circle màu.
- Default: màu đầu gallery hoặc `data-ebike-pdp-default-color` tương đương.

## Kiểm tra

- [ ] Đổi màu không reload trang.
- [ ] Giá khớp `formatVnd` / triệu đồng nhất quán catalog.
- [ ] Mobile: ảnh trên, info dưới.

## Phụ thuộc

Phần 1 (gallery + giá), phần 2 (subnav link).