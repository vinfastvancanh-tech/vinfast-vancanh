# Phần 2 — Shell & subnav sticky

**Yêu cầu agent:** *"Làm phần 2 PDP"*

## Goal

Khung trang PDP + thanh điều hướng nội dung giống `ebike-pdp-v2-subnav` (logo, tên model, 4 link anchor, CTA tư vấn).

## Reference HTML

- `nav.ebike-pdp-v2-subnav`
- Links: `product-summary`, `features`, `specs`, `map-cta`
- CTA: scroll tới form/footer tư vấn → trên đại lý: `#lienhe` hoặc `#pdp-lead`

## Component gợi ý

- `src/components/marketing/vehicle-pdp/vehicle-pdp-shell.tsx`
- `src/components/marketing/vehicle-pdp/vehicle-pdp-subnav.tsx`

## Hành vi

- Subnav **sticky** dưới header marketing (z-index hợp lý, không đè mega menu — không có mega menu).
- **Scroll-spy:** active class cho link đang trong viewport (IntersectionObserver hoặc library nhẹ).
- Nút **scroll to top** (góc phải, như VinFast) — optional trong phần 2 hoặc ghép phần 8.

## Props (cố định + động)

| Prop | Nguồn |
|------|--------|
| `modelName` | `vehicle.name` |
| `subnavLinks` | Hardcode labels + `href` |
| `consultHref` | Hardcode `#lienhe` (hoặc theo quyết định 00) |

## Style gợi ý

- Nền trắng, border-bottom nhạt, logo VinFast nhỏ (asset đại lý hoặc logo marketing hiện có).
- Desktop: links ngang; mobile: có thể scroll ngang hoặc rút gọn label.

## Kiểm tra

- [ ] Click anchor cuộn mượt tới section (đã có `id` placeholder từ phần 1).
- [ ] Subnav không che nội dung hero khi load.
- [ ] Active state đổi khi scroll qua section.

## Phụ thuộc

Phần 1 (route + page mount shell).

## Không làm

Nội dung hero/summary (phần 3–4).