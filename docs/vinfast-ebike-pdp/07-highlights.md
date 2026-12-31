# Phần 7 — Highlights (gallery carousel)

**Yêu cầu agent:** *"Làm phần 7 PDP"*

## Goal

Carousel ảnh chi tiết + caption — `ebike-pdp-v2-highlights` (Swiper trên VinFast).

## Reference

- Section title có thể: "Công nghệ Pin tiên tiến" (Amio S) — **động** theo JSON.
- 5 slides: màn hình, cốp, pin sàn, giảm xóc, phanh...

## Component

- `vehicle-pdp-highlights.tsx`

## Dữ liệu

- `pdp_content.highlights.sectionTitle`
- `pdp_content.highlights.slides[]`: `{ id, sortOrder, imageDesktopSrc, imageMobileSrc, description }`

Chi tiết DB / mock: [15-highlights-db-pending.md](./15-highlights-db-pending.md).

## Cố định (đã implement)

- Desktop 4 card / hàng; mobile 1; carousel loop; kéo + prev/next (không chấm pagination).
- `aria` carousel / live region ngắn.

## Kiểm tra

- [ ] Vuốt/chuyển slide trên mobile.
- [ ] Ảnh lazy load trừ slide đầu.

## Phụ thuộc

Phần 1; carousel lib (Embla đã dùng site hoặc thêm nhẹ).

## Không làm

Specs (phần 8).