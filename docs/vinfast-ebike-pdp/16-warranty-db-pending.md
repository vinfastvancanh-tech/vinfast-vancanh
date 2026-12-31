# Bảo hành — chờ chốt DB (chưa migration)

## UI

Section `data-ebike-pdp-section="warranty"`, `id="pdp-warranty"`.

- **sectionTitle**: `VehiclePdpSectionTitle` (48px light)
- Hai thẻ ngang (grid `md:grid-cols-2`, full width trong `max-w-7xl`):
  - **Xe**: icon ebike + label + value (xanh `#1464f4`)
  - **Pin**: icon tròn xanh + battery + label + value
- Nền: ảnh `warranty-background.webp` — `background-size: contain`, `background-repeat: no-repeat`, `top center`

Component: `src/components/marketing/vehicle-pdp/vehicle-pdp-warranty.tsx`  
Nội dung mặc định: `src/lib/vehicle-pdp-warranty-content.ts` → `PDP_WARRANTY_CONTENT` (dùng cho **mọi** PDP hiện tại).

## Trạng thái hiện tại

| Việc | Trạng thái |
|------|------------|
| Hiển thị | Luôn render trên `/xe/[slug]` — chưa đọc `slug` / DB |
| Copy 6 năm xe / 8 năm pin | Cố định trong `PDP_WARRANTY_CONTENT` |
| Icon | `icon-ebike`, `swap-icon-battery` qua `vehicle-pdp-icons.ts` |
| Ảnh nền | Shared `/assets/e-scooter/warranty-background.webp` |
| Migration | **Chưa làm** — doc [05-warranty.md](./05-warranty.md) cho phép override sau |

## Đề xuất schema DB

### `vehicles.pdp_content.warranty` (optional)

Nếu **thiếu** hoặc `null` → FE fallback `PDP_WARRANTY_CONTENT` (chính sách đại lý mặc định).

```ts
warranty?: {
  sectionTitle?: string;
  vehicle: {
    label: string;    // "Thời hạn bảo hành xe"
    value: string;    // "6 năm/không giới hạn số km"
  };
  battery: {
    label: string;    // "Thời hạn bảo hành pin"
    value: string;    // "8 năm/không giới hạn số km"
  };
}
```

### Không lưu DB (cố định FE)

| Hạng mục | Ghi chú |
|----------|---------|
| `PDP_WARRANTY_BACKGROUND_SRC` | Có thể sau thành `pdp_content.warranty.backgroundSrc` nếu từng xe khác nền |
| Icon variant | Luôn map `iconKey` — không URL icon tự do |
| Layout / gradient card | Tailwind cố định trong component |

## Mock / default hiện tại

```ts
sectionTitle: "Thời hạn bảo hành xe máy điện"
vehicle: { label: "Thời hạn bảo hành xe", value: "6 năm/không giới hạn số km" }
battery: { label: "Thời hạn bảo hành pin", value: "8 năm/không giới hạn số km" }
```

## Việc làm sau khi chốt data

1. Migration `pdp_content.warranty` (optional object).
2. Admin: form 2 cặp label/value + title section; preview giữ layout.
3. Loader merge: `warranty = pdp_content.warranty ?? PDP_WARRANTY_CONTENT`.
4. Nếu có xe đặc biệt (pin khác thời hạn): chỉ sửa JSON xe đó.

## Liên kết

- [05-warranty.md](./05-warranty.md)