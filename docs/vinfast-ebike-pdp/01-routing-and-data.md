# Phần 1 — Routing & dữ liệu

**Yêu cầu agent:** *"Làm phần 1 PDP"* / *"01-routing-and-data"*

## Goal

Có route public `/xe/[slug]`, load xe `published`, parse `pdp_content` an toàn; chưa cần UI đẹp — có thể placeholder section.

## Route

- File: `src/app/(marketing)/xe/[slug]/page.tsx`
- `generateMetadata` từ `name` + mô tả ngắn.
- `notFound()` nếu slug không tồn tại hoặc không publish.

## Server loader

- `src/server/lib/get-published-vehicle.ts` — query Drizzle, **không** gọi fetch nội bộ qua HTTP.
- Export type cho page + sections.

## Schema DB

- Cột `vehicles.pdp_content` `jsonb` nullable.
- Migration: `drizzle/0006_vehicle_pdp_content.sql` (tạo lại nếu đã xóa).
- Cập nhật `src/server/db/schema/app.ts`.

## Zod — `src/lib/vehicle-pdp-types.ts`

Cấu trúc gợi ý (tối thiểu cho các phần sau):

```ts
pdpContent: {
  hero?: { tagline?, backgroundDesktop?, backgroundMobile?, logoImage?, vehicleDesktop?, vehicleMobile? }
  productSummary?: { productType?: string, keyFeatures?: { value, unit, title }[] }
  warranty?: { vehicle?, battery? }  // default 6/8 năm trong UI nếu thiếu
  features?: { eyebrow?, title?, imageDesktop?, imageMobile?, callouts?: [...], keyCards?: [...] }
  highlights?: {
    sectionTitle: string
    slides: { id: string; sortOrder: number; imageDesktopSrc: string; imageMobileSrc: string; description: string }[]
  }
  // warranty optional override — xem 16-warranty-db-pending.md
  specs?: {
    sectionTitle: string
    subtitle: string
    groups: { id: string; title: string; sortOrder: number; rows: { id: string; label: string; value: string; sortOrder: number }[] }[]
    notes: string[]
  }
  ecosystem?: { title?, description?, stats?, ctaHref? }  // optional override
}
```

- `iconKey` enum cho callout/key card (không URL icon).

## API (tùy chọn phần 1)

- Mở rộng `GET /api/public/vehicles/:slug` trả `pdpContent` đã parse — hữu ích cho preview; page vẫn ưu tiên server loader.

## Kiểm tra xong phần 1

- [ ] `npm run build` (hoặc `tsc`) pass.
- [ ] Migration chạy trên DB dev.
- [ ] `/xe/amio-s` render (placeholder) khi có bản ghi publish.
- [ ] Slug sai → 404.

## Phụ thuộc

Không (phần đầu tiên nên code).

## Không làm trong phần 1

- UI section chi tiết (phần 2–9).
- Admin form (phần 11).