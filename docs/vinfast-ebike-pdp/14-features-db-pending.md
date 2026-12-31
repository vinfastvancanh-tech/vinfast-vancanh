# Features / thông tin xe — chờ chốt DB (chưa migration)

## UI

Section `data-ebike-pdp-section="features"`, `id="pdp-features"`.

- **sectionLabel** (riêng hero tagline): VD *Siêu phẩm xe học đường*
- **headline**: VD *Không bằng lái - Đậm cá tính - Bật chất riêng*
- Ảnh stage desktop/mobile (`picture`)
- 4 callout quanh ảnh (desktop) / xếp dưới (mobile)
- Tối đa **2** mục `isHighlighted` → khối card phía dưới

Component: `vehicle-pdp-features.tsx`  
Icon map: `src/lib/vehicle-pdp-icons.ts` → `public/assets/e-scooter/icons/`  
Mock: `src/lib/vehicle-pdp-features-presets.ts` (`amio-s`)

## Tách field với hero

| Field | Vị trí | Ghi chú |
|-------|--------|---------|
| `hero.tagline` | Dưới banner hero | Mock `vehicle-pdp-hero-presets.ts` |
| `features.sectionLabel` | Đầu section features | **Cột/field riêng** — copy có thể trùng nhưng admin sửa độc lập |

## Đề xuất schema DB

### `vehicles.pdp_content.features`

```ts
features: {
  sectionLabel: string;
  headline: string;
  stageImageDesktopSrc: string;
  stageImageMobileSrc: string;
  infoItems: PdpFeatureInfoItem[];
}

type PdpFeatureInfoItem = {
  id: string;
  iconKey: string;       // khóa FE, không URL — xem vehicle-pdp-icons.ts
  title: string;           // VD "CÔNG NĂNG"
  description: string;
  sortOrder: number;
  imageSrc?: string | null;  // ảnh riêng từng mục (admin upload sau)
  isHighlighted: boolean;    // true → section dưới; tối đa 2 / xe
}
```

### Icon keys hiện có

| `iconKey` | File |
|-----------|------|
| `icon-lightning` | `icons/icon-lightning.svg` |
| `icon-pen-outlined` | `icons/icon-pen-outlined.svg` |
| `icon-chip-outlined` | `icons/icon-chip-outlined.svg` |
| `icon-shield-outlined` | `icons/icon-shield-outlined.svg` (tạm local nếu CDN không có) |
| `icon-ebike` | Bảo hành xe |
| `swap-icon-battery` | Pin / badge / highlight bảo quản |

## Mock `amio-s`

- Banner: `amio-s/hinh-anh-vinfast-amio-s-information-banner-{desktop,mobile}.webp`
- 4 callout + 2 highlight (LFP, bảo quản pin) như trang VinFast

## Việc làm sau

1. Migration `pdp_content.features` + validate `isHighlighted` ≤ 2.
2. Admin: CRUD `infoItems`, chọn `iconKey`, upload `stageImage*` và `imageSrc` từng mục.
3. Thu hẹp `vehicle-pdp-features-presets.ts`.