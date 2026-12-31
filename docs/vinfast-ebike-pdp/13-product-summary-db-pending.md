# Product summary — chờ chốt DB (chưa migration)

## UI

Hai cột (ảnh + pill màu | tên, badge pin, giá, 3 chỉ số, CTA). Component: `vehicle-pdp-product-summary.tsx`.

Tham chiếu: `section[data-ebike-pdp-section="product-summary"]`, `id="pdp-product-summary"`.

## Trạng thái hiện tại

| Việc | Trạng thái |
|------|------------|
| Giá niêm yết | API `vehicles.priceWithBattery` (đơn vị triệu) |
| Gallery / đổi màu | API `colorVariants[]` (`id`, `label`, `imageSrc`, `sort`) |
| Ảnh summary (theme + màu) | Mock `images` trong preset — `themeImageSrc`, `frame`, `colorImagesByVariantId` |
| Mã màu swatch | Mock `colorSwatchesByVariantId` trong preset theo `colorVariants[].id` |
| Badge loại pin | Mock `batteryBadge`: `swap` → "Xe đổi pin", `dual` → "Xe máy điện 02 pin"; icon `swap-icon-battery.svg` |
| 3 chỉ số (description metrics) | Mock `keyFeatures[3]`; có `templateId` gợi ý enum admin |
| CTA | Một nút **Liên hệ tư vấn** → `/#tuvan` (không đặt cọc / chi phí lăn bánh) |
| Migration / `pdp_content` | **Chưa làm** |

Preset: `src/lib/vehicle-pdp-product-summary-presets.ts` — hiện có `amio-s`.

## Đề xuất field (khi migration)

### `vehicles.gallery[]` (mở rộng từng biến thể màu)

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| `id` | string | Giữ `slugify(label)` hoặc id ổn định |
| `label` | string | VD "Đỏ Tươi" |
| `imageSrc` | string | Ảnh xe theo màu |
| `sort` | number | Thứ tự pill |
| **`colorCode`** | string | **Mới** — hex `#RRGGBB` (bắt buộc cho swatch) |
| `swatchImageSrc` | string? | Optional — ảnh chấm VinFast thay hex |

### `vehicles.pdp_content.productSummary`

```ts
productSummary: {
  batteryBadge: "swap" | "dual";  // hiển thị label cố định theo enum
  images: {
    themeImageSrc: string;       // 1 ảnh theme / fallback
    frame: { width: number; height: number };  // khung cố định UI (tránh nhảy khi đổi màu)
    colorImagesByVariantId: Record<
      string,                     // = gallery[].id
      { imageSrc: string }        // ảnh PDP riêng từng màu (có thể khác ảnh catalog)
    >;
  };
  keyFeatures: [
    {
      templateId?: PdpKeyFeatureTemplateId;  // admin chọn từ ~5–6 mẫu
      title: string;   // label dài (có thể auto từ template + placeholder)
      value: string;   // "~25"
      unit: string;    // "km/h"
    },
    // ... đúng 3 phần tử
  ];
}
```

### Enum gợi ý `templateId` (admin select, rồi điền value/unit)

| `templateId` | Tiêu đề mẫu (VN) |
|--------------|------------------|
| `max_speed_sport` | Tốc độ tối đa (1 người 65 kg/Chế độ Sport) |
| `range_per_charge` | Quãng đường di chuyển |
| `max_power` | Công suất tối đa |
| `range_dual_battery` | Quãng đường (2 pin) |
| `charge_time` | Thời gian sạc |
| `battery_warranty` | Bảo hành pin |

**Lưu ý:** Cho phép **title tự nhập** thay vì enum nếu xe đặc thù; enum chỉ để nhập nhanh 5–6 câu lặp lại. Mỗi xe **chọn đúng 3** dòng.

## Mock `amio-s`

- `batteryBadge`: `swap`
- `colorSwatchesByVariantId`: khớp id seed `slugify(photo.label)` — VD `vinfast-amio-s-mau-do-tuoi`
- `images`: theme `/assets/model-15-0.webp`, frame `900×600`, map 5 màu → `model-15-0` … `model-15-4`
- Ba metric: tốc độ ~25 km/h, quãng đường ~65 km, công suất ~800 W

## Việc làm sau khi chốt data

1. Migration: `colorCode` trên gallery + `pdp_content.productSummary`.
2. Admin: form chọn `batteryBadge`, 3× (template hoặc title tùy chỉnh + value + unit), mã màu từng variant.
3. API public trả `productSummary` + `colorCode` trên từng variant.
4. Thu hẹp/xóa `vehicle-pdp-product-summary-presets.ts`.

## Anchor CTA

- PDP dùng `/#tuvan`.
- Trang chủ: `id="tuvan"` (cùng block với `id="lienhe"`) trong `contact-section.tsx`.