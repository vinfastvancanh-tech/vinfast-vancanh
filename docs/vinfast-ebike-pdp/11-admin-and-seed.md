# Phần 11 — Admin & seed nội dung

**Yêu cầu agent:** *"Làm phần 11 PDP"*

## Goal

Sửa `pdp_content` qua admin; có dữ liệu mẫu Amio S để so với HTML VinFast.

## Admin

- `src/components/admin/vehicle-form.tsx`: textarea JSON `pdpContent` + validate Zod on save.
- `src/server/hono/routes/admin/vehicles.ts`: accept/persist `pdpContent`.
- Helper: link "Xem PDP" mở `/xe/{slug}` tab mới.

## API public

- `src/server/hono/routes/public/vehicles.ts`: strip hoặc include `pdpContent` tùy nhu cầu preview.

## Seed

- `scripts/seed-amio-s-pdp.ts` hoặc block trong `scripts/seed.ts`.
- Map copy/URL từ trang Amio S chính thức (hero, 5 highlights, spec groups).
- Chạy: `npx tsx -r dotenv/config scripts/migrate.ts` nếu chưa có cột.

## Kiểm tra

- [ ] Save JSON lỗi → báo lỗi admin, không ghi DB.
- [ ] Save OK → reload PDP thấy đủ section.
- [ ] Xe không có `pdp_content`: fallback tối thiểu (chỉ giá + gallery) hoặc ẩn section trống — **chốt policy** trong task.

## Phụ thuộc

Phần 1–9 (biết schema thực tế đã dùng).

## Policy fallback (đề xuất)

- Có `gallery` + giá → vẫn render phần 4.
- Thiếu `features`/`highlights`/`specs` → **không render** section đó (tránh layout vỡ).