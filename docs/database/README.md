# Database — tổng quan & thiết kế lại (3NF)

Tài liệu chốt **mô hình quan hệ** trước migration tiếp theo: landing có thể chỉnh hero/banner, thông tin đại lý, block “Về chúng tôi”; PDP có **thông số kỹ thuật** đủ dữ liệu mà không nhét toàn bộ trang vào một cột JSON.

**Nguyên tắc**

- **3NF:** mỗi fact một chỗ; không lặp nhóm spec/slide/đoạn văn trong JSON khi có quan hệ 1–n rõ ràng.
- **Tối giản:** không EAV (`key`/`value` vô hạn); không bảng “mọi thứ” — chỉ tách chỗ có **danh sách lặp** hoặc **cấu hình site 1 đại lý**.
- **Carousel hero:** `COUNT(landing_hero_slides WHERE active) = 1` → hiển thị như hero cố định; `> 1` → carousel; `0` → fallback asset mặc định (FE).
- **PDP:** ưu tiên chuẩn hóa **specs** trước; các section khác (hero PDP, features, highlights…) cùng pattern, triển khai theo phase (cuối doc).

---

## 1. Bảng hiện có (production schema)

### 1.1 Auth — `src/server/db/schema/auth.ts`

| Bảng | Mục đích |
|------|----------|
| `user` | Tài khoản admin/editor |
| `session` | Phiên đăng nhập |
| `account` | OAuth / credential provider |
| `verification` | Mã xác minh |

### 1.2 Ứng dụng — `src/server/db/schema/app.ts`

| Bảng | Mục đích | Ghi chú |
|------|----------|---------|
| `vehicles` | Catalog + giá + `gallery` (màu/ảnh) | `spec_note` text lẻ — **sẽ gộp vào** `vehicle_spec_notes` |
| `blog_posts` | Tin tức | |
| `contact_submissions` | Lead form | `email`, `metadata` (leadPosition…) |
| `landing_promo` | Một banner promo (singleton `id=default`) | Khác hero chính |
| `rate_limits` | Chống spam API | |
| `admin_audit_log` | Nhật ký thao tác admin | |

**Chưa có trong DB (đang mock FE):**

- Toàn bộ PDP section (`vehicle-pdp-*-presets.ts`), trừ field catalog trên `vehicles`.
- Landing hero cố định (`hero-section.tsx`), địa chỉ/map trong `contact-section.tsx`.
- Block “Giới thiệu đại lý / Về VinFast Vân Canh” (UI mẫu — chưa có component riêng trên `page.tsx`).

---

## 2. Vấn đề nếu chỉ dùng `vehicles.pdp_content` JSONB

Đề xuất cũ trong [01-routing-and-data.md](../vinfast-ebike-pdp/01-routing-and-data.md) nhanh để ship UI, nhưng:

| Vấn đề | Hậu quả |
|--------|---------|
| Nhóm spec + rows lặp trong JSON | Khó admin từng dòng, khó validate, khó diff/audit |
| Gộp site + xe vào JSON vehicle | Trùng địa chỉ/phone trên landing và footer |
| Một blob lớn mỗi lần sửa specs | Ghi đè nhầm section khác |

→ **Specs và nội dung site** nên là bảng quan hệ; JSON chỉ dùng cho `gallery` màu xe (đã có) hoặc **override tạm** nếu cần sau này.

---

## 3. Thiết kế mới — Site (landing, 1 đại lý)

Singleton: một dòng `id = 'default'` (hoặc PK uuid cố định seed). Không nhân bản đại lý trong scope hiện tại.

### 3.1 `dealer_profile`

Thông tin cửa hàng / liên hệ / map (dùng ở header, footer, contact, nút “Xem đường đến showroom”).

| Cột | Kiểu | Ví dụ |
|-----|------|--------|
| `id` | text PK | `default` |
| `display_name` | text NOT NULL | VinFast Vân Canh |
| `dealer_type_label` | text | Đại lý xe máy điện VinFast 3S |
| `phone` | text | 09… |
| `email` | text | lienhe@… |
| `address_full` | text | 58–60 đường 422B, xã Sơn Đồng, Hà Nội |
| `google_maps_url` | text | Link Google Maps (CTA + map embed) |
| `maps_embed_url` | text NULL | iframe embed (tuỳ chọn) |
| `updated_at` | timestamp | |

**3NF:** mỗi thuộc tính phụ thuộc `id`; không lưu địa chỉ trùng trong từng component.

### 3.2 `landing_hero_copy`

Phần chữ **trái** hero landing (không carousel).

| Cột | Kiểu |
|-----|------|
| `id` | text PK `default` |
| `eyebrow` | text |
| `headline` | text |
| `cta_label` | text |
| `cta_href` | text |
| `updated_at` | timestamp |

### 3.3 `landing_hero_slides`

Phần **ảnh phải** — 1 hoặc nhiều slide.

| Cột | Kiểu |
|-----|------|
| `id` | uuid PK |
| `image_src` | text NOT NULL |
| `image_src_mobile` | text NULL |
| `alt_text` | text NOT NULL |
| `sort_order` | integer NOT NULL |
| `is_active` | boolean DEFAULT true |
| `created_at` / `updated_at` | timestamp |

**FE:** `activeSlides = slides.filter(is_active).sort(sort_order)` → length 1: static; length > 1: carousel.

### 3.4 `about_section`

Meta block “Giới thiệu đại lý” (ảnh mẫu UI).

| Cột | Kiểu |
|-----|------|
| `id` | text PK `default` |
| `eyebrow` | text | GIỚI THIỆU ĐẠI LÝ |
| `title` | text | Về VinFast Vân Canh |
| `maps_cta_label` | text | Xem đường đến showroom |
| `updated_at` | timestamp |

Link map: **`dealer_profile.google_maps_url`** (không copy vào đây).

### 3.5 `about_paragraphs`

Nội dung “profile custom” — nhiều đoạn, thứ tự admin chỉnh.

| Cột | Kiểu |
|-----|------|
| `id` | uuid PK |
| `sort_order` | integer NOT NULL |
| `body` | text NOT NULL |
| `updated_at` | timestamp |

**3NF:** mỗi đoạn một hàng; không mảng paragraph trong JSON.

---

## 4. Thiết kế mới — PDP thông số (per vehicle)

Quan hệ: `vehicles` 1 — 1 `vehicle_pdp_specs_meta` (optional); 1 — n `vehicle_spec_groups` — n `vehicle_spec_rows`; 1 — n `vehicle_spec_notes`.

### 4.1 `vehicle_pdp_specs_meta`

| Cột | Kiểu |
|-----|------|
| `vehicle_id` | uuid PK, FK → `vehicles.id` ON DELETE CASCADE |
| `section_title` | text NOT NULL |
| `subtitle` | text NOT NULL |
| `updated_at` | timestamp |

### 4.2 `vehicle_spec_groups`

| Cột | Kiểu |
|-----|------|
| `id` | uuid PK |
| `vehicle_id` | uuid FK → `vehicles.id` ON DELETE CASCADE |
| `title` | text NOT NULL |
| `sort_order` | integer NOT NULL |

UNIQUE gợi ý: `(vehicle_id, sort_order)` hoặc admin reorder bằng transaction.

### 4.3 `vehicle_spec_rows`

| Cột | Kiểu |
|-----|------|
| `id` | uuid PK |
| `group_id` | uuid FK → `vehicle_spec_groups.id` ON DELETE CASCADE |
| `label` | text NOT NULL |
| `value` | text NOT NULL |
| `sort_order` | integer NOT NULL |

### 4.4 `vehicle_spec_notes`

| Cột | Kiểu |
|-----|------|
| `id` | uuid PK |
| `vehicle_id` | uuid FK → `vehicles.id` ON DELETE CASCADE |
| `body` | text NOT NULL |
| `sort_order` | integer NOT NULL |

**Migration dữ liệu:** `vehicles.spec_note` (nếu có) → 1 dòng `vehicle_spec_notes` `sort_order=0`; mock `amio-s` seed vào bảng này.

**Loader PDP:** JOIN `meta` + groups + rows + notes → shape giống `PdpSpecsPreset` hiện tại → component không đổi.

---

## 5. Sơ đồ ER (tóm tắt)

```mermaid
erDiagram
  dealer_profile ||--|| landing_hero_copy : "singleton"
  dealer_profile ||--o{ about_paragraphs : "site_about"
  about_section ||--o{ about_paragraphs : "displays"
  landing_hero_slides }o--|| dealer_profile : "same_site"

  vehicles ||--o| vehicle_pdp_specs_meta : "1_0..1"
  vehicles ||--o{ vehicle_spec_groups : "has"
  vehicle_spec_groups ||--o{ vehicle_spec_rows : "has"
  vehicles ||--o{ vehicle_spec_notes : "has"

  vehicles {
    uuid id PK
    text slug UK
    text name
    jsonb gallery
  }

  dealer_profile {
    text id PK
    text display_name
    text phone
    text email
    text address_full
    text google_maps_url
  }

  landing_hero_slides {
    uuid id PK
    text image_src
    int sort_order
    bool is_active
  }

  vehicle_spec_groups {
    uuid id PK
    uuid vehicle_id FK
    text title
    int sort_order
  }

  vehicle_spec_rows {
    uuid id PK
    uuid group_id FK
    text label
    text value
  }
```

*(Trong diagram, `about_section` là singleton meta; `about_paragraphs` chỉ FK logic theo site — không cần `dealer_id` nếu chỉ 1 đại lý.)*

---

## 6. PDP các section khác (phase 2 — cùng pattern 3NF)

Tránh thêm JSON blob; chỉ thêm bảng khi có **danh sách lặp**:

| Section UI | Bảng đề xuất |
|------------|----------------|
| Hero PDP | `vehicle_pdp_hero` (1:1): tagline, logo_src, vehicle_img_* |
| Product summary | `vehicle_pdp_summary` + `vehicle_pdp_summary_metrics` |
| Warranty | `vehicle_pdp_warranty_cards` (2 rows hoặc type enum) |
| Features | `vehicle_pdp_feature_stage` + `vehicle_pdp_feature_callouts` + `vehicle_pdp_feature_highlights` |
| Highlights carousel | `vehicle_highlight_slides` (giống mock slides) |
| Ecosystem | `vehicle_pdp_ecosystem` (1:1) hoặc bỏ nếu global |

Chi tiết field map từ preset → cột: xem `docs/vinfast-ebike-pdp/*-db-pending.md`.

---

## 7. So sánh nhanh: hiện tại vs đề xuất

| Miền | Hiện tại | Đề xuất 3NF |
|------|----------|-------------|
| Landing hero | Hard-code TSX + 1 ảnh | `landing_hero_copy` + `landing_hero_slides` |
| Địa chỉ / map / phone | Hard-code contact | `dealer_profile` |
| Về chúng tôi | Chưa có / mock ảnh | `about_section` + `about_paragraphs` |
| PDP specs | `vehicle-pdp-specs-presets.ts` | 4 bảng `vehicle_*spec*` |
| PDP còn lại | Presets TS | Phase 2 — bảng con, không `pdp_content` monolith |

---

## 8. Thứ tự migration đề xuất

| # | Migration | Nội dung |
|---|-----------|----------|
| 1 | `0007_site_profile_hero_about.sql` | `dealer_profile`, `landing_hero_*`, `about_*` + seed Vân Canh |
| 2 | `0007_vehicle_specs_3nf.sql` ✅ | `vehicle_pdp_specs_meta`, groups, rows, notes + backfill `spec_note` |
| 3 | API public | `GET /api/public/site`, mở rộng `GET /vehicles/:slug` với specs |
| 4 | Admin | CRUD slides, profile, about paragraphs, spec editor |
| 5 | FE | Hero carousel, About section, PDP specs từ API |
| 6 | Phase 2 | Hero PDP, features, highlights tables |

---

## 9. API shape gợi ý (public)

```ts
// GET /api/public/site
{
  profile: DealerProfile,
  hero: { copy: LandingHeroCopy, slides: LandingHeroSlide[] },
  about: { section: AboutSection, paragraphs: { sortOrder, body }[] }
}

// GET /api/public/vehicles/:slug (mở rộng)
{
  ...vehicleCatalogFields,
  pdpSpecs?: {
    sectionTitle, subtitle,
    groups: { id, title, sortOrder, rows: [...] }[],
    notes: string[]
  }
}
```

---

## 10. Checklist chốt trước khi code migration

- [ ] Đồng ý **không** dùng `vehicles.pdp_content` JSON làm store chính.
- [ ] `about_paragraphs` — plain text hay markdown? (đề xuất: plain / markdown nhẹ).
- [ ] Hero slide: có cần **video** không? (nếu không → chỉ `image_src*`).
- [ ] `spec_note` trên catalog: ẩn sau khi migrate hay giữ sync 1 chiều?

Khi chốt, bước tiếp theo: thêm file Drizzle `schema/site.ts` + `schema/vehicle-pdp-specs.ts` và migration `0007`/`0008`.