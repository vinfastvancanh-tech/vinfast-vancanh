# Highlights carousel — chờ chốt DB (chưa migration)

## UI

Section `data-ebike-pdp-section="highlights"`, `id="pdp-highlights"`.

- **sectionTitle**: tiêu đề section — cùng typography `VehiclePdpSectionTitle` (48px light) như bảo hành / features headline
- **slides[]**: mỗi slide = ảnh (desktop + mobile) + **description** (chữ 16px căn trái dưới ảnh)
- **Desktop (`lg+`)**: hiển thị **4** card / hàng; **mobile**: 1 card
- Carousel **vòng lặp** (1→2→…→N→1), dịch **1 slide** mỗi lần — không nhảy ngược về đầu
- Điều khiển: **kéo ngang** (`cursor-grab` / `grabbing`) + **nút prev/next** (không dùng chấm pagination)
- `aria-roledescription="carousel"` + vùng `aria-live` khi đổi slide

Component:

- `src/components/marketing/vehicle-pdp/vehicle-pdp-highlights.tsx` (client)
- `src/components/marketing/vehicle-pdp/vehicle-pdp-highlight-card.tsx`

Mock: `src/lib/vehicle-pdp-highlights-presets.ts` — hiện có `amio-s`.

## Trạng thái hiện tại

| Việc | Trạng thái |
|------|------------|
| Hiển thị web | Chỉ khi `resolvePdpHighlightsPreset(slug)` trả preset (mock `amio-s`) |
| Ảnh slide | Local `public/assets/e-scooter/amio-s/hinh-anh-vinfast-amio-s-slider-content-{1..5}-{desktop,mobile}.webp` |
| Migration / API | **Chưa làm** |
| Swiper / Embla | **Không dùng** — carousel thuần React + `translate3d` + clone 3× track |

## Đề xuất schema DB

### `vehicles.pdp_content.highlights`

```ts
highlights: {
  sectionTitle: string;           // VD "Công nghệ Pin tiên tiến"
  slides: PdpHighlightSlide[];
}

type PdpHighlightSlide = {
  id: string;                     // uuid hoặc slug ổn định (admin)
  sortOrder: number;              // thứ tự carousel
  description: string;            // caption dưới ảnh; có thể dùng làm alt SEO
  imageDesktopSrc: string;        // URL/CDN — >= 1024px
  imageMobileSrc: string;         // URL/CDN — < 1024px
}
```

### Quy tắc nghiệp vụ (gợi ý)

| Quy tắc | Ghi chú |
|---------|---------|
| `slides.length` | ≥ 1; không giới hạn cứng — UI loop với mọi N > 1 |
| `sortOrder` | Unique per xe; FE sort tăng dần |
| `description` | Bắt buộc; độ dài admin validate (VD ≤ 500 ký tự) |
| Ảnh | Hai biến thể desktop/mobile giống VinFast Drupal `picture` |

### Không lưu DB (cố định FE)

| Hạng mục | Giá trị |
|----------|---------|
| Số card / viewport | `4` desktop, `1` mobile |
| Gap slide | 20px |
| Tỉ lệ khung ảnh | `aspect-[4/5]` mobile, `sm:aspect-[3/4]` |
| Nền section | `bg-white` |
| Container | `max-w-7xl` + padding đồng bộ PDP |

## Mock `amio-s`

| `sortOrder` | `description` (rút gọn) |
|-------------|-------------------------|
| 1 | Màn hình LED color… |
| 2 | Cốp xe 12L… |
| 3 | Pin dưới sàn để chân… |
| 4 | Giảm xóc thủy lực… |
| 5 | Phanh cơ… |

`sectionTitle`: **Công nghệ Pin tiên tiến**

## HTML VinFast tham chiếu

- Wrapper: `ebike-pdp-v2-highlights__clip` → carousel `data-ebike-pdp-highlights-carousel`
- Card: `ebike-pdp-v2-card` → `__media` (`picture`) + `__content` (description)
- Site hãng: Swiper + clone slide; đại lý: logic tương đương không phụ thuộc Swiper

## Việc làm sau khi chốt data

1. Migration `pdp_content.highlights` + Zod trong `vehicle-pdp-types.ts` (đồng bộ tên field với mock).
2. Admin: CRUD slides, kéo thả `sortOrder`, upload/cặp ảnh desktop/mobile, preview carousel.
3. API public / server loader trả `highlights` theo `slug`.
4. Page `/xe/[slug]`: render khi `slides.length > 0`, không phụ thuộc preset file.
5. Thu hẹp hoặc xóa `vehicle-pdp-highlights-presets.ts` (chỉ fallback dev).

## Liên kết

- Thiết kế tổng: [07-highlights.md](./07-highlights.md)
- JSON gợi ý tổng: [01-routing-and-data.md](./01-routing-and-data.md) — cập nhật `highlights` khi migration