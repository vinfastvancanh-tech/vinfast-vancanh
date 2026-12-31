# Hero tagline — chờ chốt DB (chưa migration)

## UI

Ngay **dưới** banner skyline + ảnh xe: một dòng căn giữa (VD Amio S: **Siêu phẩm xe học đường**).

- Component: `src/components/marketing/vehicle-pdp/vehicle-pdp-hero-tagline.tsx`
- HTML tham chiếu VinFast: `ebike-pdp-v2-hero__copy` → `h2` tagline

## Trạng thái hiện tại

| Việc | Trạng thái |
|------|------------|
| Hiển thị trên web | Mock trong `src/lib/vehicle-pdp-hero-presets.ts` theo `slug` |
| Migration / cột DB | **Chưa làm** — đợi chốt toàn bộ `pdp_content` |
| API public | Chưa trả `tagline` |

## Đề xuất field (khi migration)

Trong JSON `vehicles.pdp_content` (hoặc cột riêng nếu sau này tách):

```ts
hero: {
  tagline?: string;           // "Siêu phẩm xe học đường"
  logoImageSrc?: string;
  vehicleImageSrc?: string;
  vehicleImageDesktopSrc?: string;
  // background*: optional — đang dùng asset shared cố định
}
```

## Mock data hiện có

| `slug` | `hero.tagline` |
|--------|----------------|
| `amio-s` | Siêu phẩm xe học đường |

Thêm xe khác: bổ sung entry trong `PRESETS` cho đến khi admin/seed đọc từ DB.

## Việc làm sau khi chốt data

1. Migration `pdp_content` jsonb (theo [01-routing-and-data.md](./01-routing-and-data.md)).
2. Seed / admin nhập `hero.tagline`.
3. Xóa hoặc thu hẹp `vehicle-pdp-hero-presets.ts` (chỉ fallback dev).
4. Page `/xe/[slug]`: `tagline` từ API/DB, không từ preset.