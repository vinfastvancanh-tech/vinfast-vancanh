# VinFast e-bike PDP (`ebike-pdp-v2`) — tài liệu thiết kế

Trang chi tiết xe máy điện theo layout chính thức VinFast (`ebike-pdp-v2`): không clone header/mega menu/form Drupal của hãng; dùng shell marketing đại lý + CTA về `/#lienhe`.

## Cách dùng

1. Đọc [00-overview.md](./00-overview.md) và chốt **4 quyết định mở** (ảnh, giá/CTA, form, DB).
2. Triển khai **theo thứ tự số**; mỗi file là một phần bạn có thể yêu cầu riêng: *"Làm phần 04"*.

| Phần | File | Deliverable ngắn |
|------|------|------------------|
| 0 | [00-overview.md](./00-overview.md) | Phạm vi, cố định vs động, reference |
| 1 | [01-routing-and-data.md](./01-routing-and-data.md) | Route `/xe/[slug]`, schema `pdp_content`, API |
| 2 | [02-shell-subnav.md](./02-shell-subnav.md) | Layout PDP, subnav sticky, scroll-spy |
| 3 | [03-hero.md](./03-hero.md) | Hero skyline + logo + ảnh xe |
| 4 | [04-product-summary.md](./04-product-summary.md) | Giá & màu, pill màu, 3 chỉ số |
| 5 | [05-warranty.md](./05-warranty.md) | Hai thẻ bảo hành |
| 6 | [06-features.md](./06-features.md) | Stage + 4 callout + key cards |
| 7 | [07-highlights.md](./07-highlights.md) | Carousel chi tiết |
| 8 | [08-specs.md](./08-specs.md) | Panel tối, tab trái / accordion mobile |
| 9 | [09-ecosystem.md](./09-ecosystem.md) | Hệ sinh thái + CTA showroom |
| 10 | [10-catalog-integration.md](./10-catalog-integration.md) | Popup catalog → `/xe/{slug}` |
| 11 | [11-admin-and-seed.md](./11-admin-and-seed.md) | Admin JSON, seed Amio S |
| — | [12-hero-tagline-db-pending.md](./12-hero-tagline-db-pending.md) | Tagline dưới hero — mock, chưa DB |
| — | [13-product-summary-db-pending.md](./13-product-summary-db-pending.md) | Giá & màu, mã màu, badge pin, 3 metric — mock, chưa DB |
| — | [14-features-db-pending.md](./14-features-db-pending.md) | Features, infoItems, highlight — mock, chưa DB |
| — | [15-highlights-db-pending.md](./15-highlights-db-pending.md) | Carousel highlights — mock, chưa DB |
| — | [16-warranty-db-pending.md](./16-warranty-db-pending.md) | Bảo hành — default global, override optional |
| — | [17-specs-db-pending.md](./17-specs-db-pending.md) | Specs nền đen, groups, notes — mock, chưa DB |

## Reference

- HTML mẫu: trang `ebike-pdp-v2` (Amio S) — class `ebike-pdp-v2`, section `data-ebike-pdp-section`.
- Screenshot tham chiếu: Evo Grand Premia (cùng template, khác số liệu/ảnh).

## Trạng thái codebase (2026-12-07)

Route `/xe/[slug]` (mock `amio-s` where noted):

| Section | Component | Data nguồn | Doc DB pending |
|---------|-----------|------------|----------------|
| Hero + tagline | `vehicle-pdp-hero-*` | `vehicle-pdp-hero-presets.ts` | [12](./12-hero-tagline-db-pending.md) |
| Product summary | `vehicle-pdp-product-summary.tsx` | API giá/màu + preset | [13](./13-product-summary-db-pending.md) |
| Bảo hành | `vehicle-pdp-warranty.tsx` | `vehicle-pdp-warranty-content.ts` | [16](./16-warranty-db-pending.md) |
| Features | `vehicle-pdp-features.tsx` | `vehicle-pdp-features-presets.ts` | [14](./14-features-db-pending.md) |
| Highlights | `vehicle-pdp-highlights.tsx` | `vehicle-pdp-highlights-presets.ts` | [15](./15-highlights-db-pending.md) |
| Specs | `vehicle-pdp-specs.tsx` | `vehicle-pdp-specs-presets.ts` | [17](./17-specs-db-pending.md) |

Chưa làm: ecosystem (9), subnav (2), catalog (10), admin (11).