# Thông số sản phẩm (Specs) — chờ chốt DB (chưa migration)

## UI

Section `data-ebike-pdp-section="specs"`, `id="pdp-specs"`, nền **đen** (`bg-black`).

- **sectionTitle**: tiêu đề 48px light, trắng — cùng token `PDP_SECTION_TITLE_CLASS` (đổi màu chữ)
- **subtitle**: 20px, `#9a9a9a`, căn giữa (giống tầng phụ section features, không uppercase)
- **Desktop**: cột trái nav nhóm; cột phải panel `#141414` hiển thị `rows` của nhóm active
- **Mobile**: accordion — mỗi nhóm mở/đóng, nội dung rows trong panel tối
- **notes[]**: block “Lưu ý:” — **mỗi xe một danh sách bullet riêng**

Component: `src/components/marketing/vehicle-pdp/vehicle-pdp-specs.tsx` (client)  
Mock: `src/lib/vehicle-pdp-specs-presets.ts` — `amio-s`.

## Trạng thái hiện tại

| Việc | Trạng thái |
|------|------------|
| Render | Khi `resolvePdpSpecsPreset(slug)` có dữ liệu |
| `vehicles.specNote` API | Chưa merge vào UI — chỉ mock `notes[]` trong preset |
| Migration | **Chưa làm** |

## Đề xuất schema DB

### `vehicles.pdp_content.specs`

```ts
specs: {
  sectionTitle: string;       // "Thông số sản phẩm"
  subtitle: string;             // "Thông số kỹ thuật chi tiết VinFast Amio S"
  groups: PdpSpecGroup[];
  notes: string[];              // 0..n bullet — khác nhau theo xe
}

type PdpSpecGroup = {
  id: string;
  title: string;                // "Khung vỏ & Hệ thống"
  sortOrder: number;
  rows: PdpSpecRow[];
}

type PdpSpecRow = {
  id: string;
  label: string;
  value: string;
  sortOrder: number;
}
```

### Gộp với `vehicles.specNote` (tùy chọn)

| Cách | Ghi chú |
|------|---------|
| Chỉ `specs.notes[]` | Đủ cho PDP đầy đủ disclaimers |
| `specNote` + `specs.notes` | Merge: hiển thị `specNote` đầu danh sách hoặc thay bullet cuối |

## Mock `amio-s`

- 3 nhóm: Khung vỏ & Hệ thống (9 rows), Pin (5), Động cơ & Vận hành (5)
- 3 bullet lưu ý như trang VinFast (minh họa, quãng đường, hotline)

## Không lưu DB (cố định FE)

- Layout 2 cột desktop, accordion mobile
- Màu panel `#141414`, typography label/value
- Container `max-w-7xl`

## Việc làm sau

1. Migration `pdp_content.specs` + Zod validate `groups[].rows` không rỗng.
2. Admin: CRUD nhóm + dòng spec, reorder, editor `notes` (rich text hoặc textarea từng dòng).
3. API / loader trả specs theo slug.
4. Thu hẹp `vehicle-pdp-specs-presets.ts`.

## Liên kết

- [08-specs.md](./08-specs.md)