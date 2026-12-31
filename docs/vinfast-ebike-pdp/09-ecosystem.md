# Phần 9 — Hệ sinh thái (Map CTA)

**Yêu cầu agent:** *"Làm phần 9 PDP"*

## Goal

Block "Hệ sinh thái toàn diện" + 2 stat + CTA tìm showroom + ảnh map/bản đồ.

## Reference

- `section[data-ebike-pdp-section="map-cta"]`
- Stats: "Mua xe thuận tiện", "Nạp năng lượng dễ dàng" + mô tả

## Component

- `vehicle-pdp-ecosystem.tsx`

## Dữ liệu

**Mặc định hardcode** (giống VinFast):

- Title + mô tả chung
- Stat copy + số "155.000+"
- Ảnh desktop/mobile shared ecosystem

`pdp_content.ecosystem` chỉ khi cần override từng xe (thường không).

## Cố định

- `id="pdp-map-cta"`.
- CTA primary: link nội bộ nếu có trang showroom, hoặc `vinfastauto.com/.../tim-kiem-showroom-tram-sac`.

## Kiểm tra

- [ ] Layout 2 cột desktop (copy | ảnh).
- [ ] Subnav anchor "Hệ sinh thái" trỏ đúng.

## Phụ thuộc

Phần 2.

## Sau phần 9

Trang PDP coi như đủ section; phần 10–11 tích hợp catalog + CMS.