# Phần 3 — Hero

**Yêu cầu agent:** *"Làm phần 3 PDP"*

## Goal

Section đầu: nền skyline, logo chữ model (ảnh), ảnh xe hero, tagline — khớp `ebike-pdp-v2-hero`.

## Reference

- `section[data-ebike-pdp-section="hero"]`
- `h1` SEO: `VinFast {model}`
- Picture: background chung (`shared/e-scooter/...-hero`) + ảnh xe theo model (`e-scooter/amio-s/...`)

## Component

- `vehicle-pdp-hero.tsx`

## Dữ liệu (`pdp_content.hero` + vehicle)

| Field | Mô tả |
|-------|--------|
| `tagline` | VD: "Siêu phẩm xe học đường" |
| `logoImage` | WebP text logo model |
| `vehicleDesktop` / `vehicleMobile` | Ảnh xe PNG/WebP |
| `backgroundDesktop` / `backgroundMobile` | Optional; default URL shared VinFast hoặc asset local |

## Cố định

- Layout: visual trái/giữa + copy; class modifier `--with-visual` khi có logo.
- `loading="eager"` / `fetchpriority` cho LCP image (ảnh xe hoặc nền).

## Tagline dưới visual

- Component: `vehicle-pdp-hero-tagline.tsx` (ngay dưới banner + xe).
- Data: mock `tagline` trong `vehicle-pdp-hero-presets.ts` — **chưa DB** ([12-hero-tagline-db-pending.md](./12-hero-tagline-db-pending.md)).

## Kiểm tra

- [ ] Desktop/mobile đúng `srcset` (Next `Image` hoặc `<picture>`).
- [ ] `h1` một lần trên trang.
- [ ] Tagline hiển thị khi có trong preset/DB.
- [ ] Không CTA hero nếu Amio S reference để trống.

## Phụ thuộc

Phần 1, 2 (shell + anchor không bắt buộc trên hero).