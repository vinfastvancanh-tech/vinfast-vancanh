# Phần 0 — Tổng quan

## Mục tiêu

Xây trang **PDP xe máy điện** trên site đại lý: cùng **thứ tự section** và **cảm giác visual** với vinfastauto.com (`ebike-pdp-v2`), nhưng:

- Header/footer = layout marketing hiện có.
- Không OneTrust, GTM, reCAPTCHA, form lead Drupal.
- CTA mua/tư vấn → **`/#lienhe`** (hoặc form riêng nếu bạn chọn ở mục Quyết định).

## Map section (thứ tự bắt buộc)

```
Subnav → Hero → Product summary → Warranty → Features → Highlights → Specs → Ecosystem → (Lead)
```

Anchor `id` (gợi ý, khớp subnav VinFast):

| Anchor | Section |
|--------|---------|
| `#pdp-product-summary` | Giá & màu |
| `#pdp-features` | Tính năng |
| `#pdp-specs` | Thông số |
| `#pdp-map-cta` | Hệ sinh thái |

## Cố định (template) — không cần nhập từng xe

- Cấu trúc layout từng section, spacing, breakpoint (mobile &lt; 1024px).
- Nhãn subnav tiếng Việt (4 mục trên + CTA tư vấn).
- Khung warranty: tiêu đề section + 2 card (icon xe / icon pin).
- Khung product summary: luôn tối đa **3** chỉ số nổi bật + nhãn "Giá niêm yết".
- Khung features: **4** callout (2 cột trái/phải) + vùng key cards (2 item desktop; carousel mobile).
- Khung specs: theme tối, **menu nhóm** trái + **panel** phải (desktop); accordion (mobile).
- Bullet "Lưu ý" cuối specs (3 dòng template chuẩn VinFast).
- Ecosystem: layout 2 stat + CTA (nội dung số liệu có thể hardcode site-wide).
- Map icon key → Lucide trong code (`src/lib/vehicle-pdp-icons.tsx` khi implement).

## Động — theo `vehicles` + `pdp_content`

| Dữ liệu | Nguồn |
|---------|--------|
| Tên, slug, category, giá pin kèm/thuê pin | `vehicles` |
| Ảnh theo màu | `vehicles.gallery` (ưu tiên) hoặc `pdp_content.productSummary.colors` |
| Ghi chú ngắn | `vehicles.specNote` |
| Link trang hãng | `vehicles.vinfastSourceUrl` (tùy chọn hiển thị) |
| Hero, callout, highlights, nhóm thông số | `vehicles.pdp_content` (JSON) |

## Quyết định cần chốt trước khi code

Ghi lại lựa chọn khi duyệt (sửa trực tiếp file này):

1. **Ảnh:** `[ ]` CDN VinFast tạm  `[ ]` Host tại đại lý (`public/` hoặc storage).
2. **CTA giá:** `[ ]` Chỉ tư vấn  `[ ]` Thêm link đặt cọc/shop VinFast.
3. **Lead:** `[ ]` Chỉ `/#lienhe`  `[ ]` Form cuối trang PDP (họ tên, SĐT).
4. **DB:** `[ ]` Thêm lại cột `pdp_content`  `[ ]` Đã có cột từ lần migrate trước — giữ nguyên.

## Acceptance chung (mọi phần)

- Responsive khớp reference (desktop 1024px+).
- Không phụ thuộc CSS Drupal Porto; dùng Tailwind + component React trong repo.
- Một xe publish với `pdp_content` hợp lệ → trang đọc được, không 404 do lỗi SQL.