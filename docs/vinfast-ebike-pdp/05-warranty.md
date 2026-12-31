# Phần 5 — Bảo hành

**Yêu cầu agent:** *"Làm phần 5 PDP"*

## Goal

Hai card: bảo hành xe / bảo hành pin, nền ảnh nhạt — `ebike-pdp-v2-warranty`.

## Reference

- Title: "Thời hạn bảo hành xe máy điện"
- Card 1: `6 năm/không giới hạn số km`
- Card 2: `8 năm/không giới hạn số km`

## Component

- `vehicle-pdp-warranty.tsx`

## Dữ liệu

- **Default hardcode** trong component hoặc constant site.
- `pdp_content.warranty` optional override — schema: [16-warranty-db-pending.md](./16-warranty-db-pending.md).

## Cố định

- Background image URL shared (warranty-background.webp) hoặc CSS gradient tương đương.
- Icon xe: `public/assets/e-scooter/icon-ebike.svg` (CDN VinFast).
- Icon pin: `swap-icon-battery.svg` (cùng badge Xe đổi pin), trong vòng tròn xanh `#1464F4`.
- Nền: `warranty-background.webp`.
- Nội dung cố định: `src/lib/vehicle-pdp-warranty-content.ts`.

## Kiểm tra

- [ ] Hai card cạnh nhau desktop, stack mobile.
- [ ] Typography: label nhỏ, value xanh đậm lớn.

## Phụ thuộc

Phần 2 (nằm trong shell).