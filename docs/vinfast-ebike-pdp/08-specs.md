# Phần 8 — Thông số sản phẩm (Specs)

**Yêu cầu agent:** *"Làm phần 8 PDP"*

## Goal

Section nền **đen**: trái danh sách nhóm, phải panel key-value; mobile accordion.

## Reference

- `section[data-ebike-pdp-section="specs"]`
- Nhóm Amio S: "Khung vỏ & Hệ thống", "Pin", "Động cơ & Vận hành"
- Footnote "Lưu ý" 3 bullet

## Component

- `vehicle-pdp-specs.tsx`

## Dữ liệu

- `sectionTitle`, `subtitle`, `groups[]`, `notes[]` — xem [17-specs-db-pending.md](./17-specs-db-pending.md)
- `vehicles.specNote` — có thể merge vào `notes` sau

## Cố định

- `id="pdp-specs"`.
- Template 3 bullet disclaimer (minh họa, quãng đường, thay đổi không báo trước).
- CTA dưới specs trên VinFast: Đặt cọc / Lái thử → đại lý: **Tư vấn** `#lienhe` only (unless 00 says otherwise).

## Hành vi desktop

- Click nhóm → panel phải cập nhật (client state).
- Nhóm đầu active mặc định.

## Hành vi mobile

- Accordion từng nhóm (giống HTML mobile specs).

## Kiểm tra

- [ ] Contrast chữ trắng/xám trên nền đen.
- [ ] Bảng dài scroll được trong panel.

## Phụ thuộc

Phần 1, 2.