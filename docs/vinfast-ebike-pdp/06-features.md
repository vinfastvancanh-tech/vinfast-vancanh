# Phần 6 — Tính năng (Features)

**Yêu cầu agent:** *"Làm phần 6 PDP"*

## Goal

Eyebrow + title; ảnh xe giữa; 4 callout quanh ảnh; khối key cards (2 cột desktop, swiper mobile).

## Reference

- `section[data-ebike-pdp-section="features"]`
- Callout: icon + title UPPERCASE + mô tả
- Key cards: "Công nghệ pin LFP", "Cách bảo quản thông minh" (Amio S)

## Component

- `vehicle-pdp-features.tsx`
- `vehicle-pdp-feature-callout.tsx` (icon 20px, title 20px, mô tả 16px — tái sử dụng ×4)

## Dữ liệu `pdp_content.features`

| Field | |
|-------|--|
| `sectionLabel` | Riêng `hero.tagline` (VD Siêu phẩm xe học đường) |
| `headline` | VD Không bằng lái - Đậm cá tính - Bật chất riêng |
| `stageImageDesktopSrc`, `stageImageMobileSrc` | Banner stage |
| `infoItems[]` | `iconKey`, `title`, `description`, `sortOrder`, `imageSrc?`, `isHighlighted` (max 2) |

Chi tiết DB: [14-features-db-pending.md](./14-features-db-pending.md). Icon: `public/assets/e-scooter/icons/`.

## Cố định

- `id="pdp-features"`.
- Bố cục 2 cột callout trái/phải (desktop); mobile xếp dọc hoặc carousel callout đơn giản.
- Key cards: desktop grid; mobile Embla/Swiper nếu project đã có dependency.

## Kiểm tra

- [ ] Đủ 4 callout không vỡ layout khi text dài.
- [ ] Icon từ `iconKey`, không URL DB.

## Phụ thuộc

Phần 1, icon map (cùng file với phần 6 hoặc `vehicle-pdp-icons.tsx`).