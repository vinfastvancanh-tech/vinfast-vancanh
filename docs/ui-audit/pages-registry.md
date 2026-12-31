# Page registry — UI audit

`BASE_URL` = `http://localhost:3000`. Cập nhật `samplePaths` nếu seed đổi.

## Marketing (public)

| pageId | Path | File | Auth | Phạm vi quét chi tiết |
|--------|------|------|------|------------------------|
| `marketing-home` | `/` | `src/app/(marketing)/page.tsx` | Không | Header anchors; `HeroCarousel`; `DealerIntroSection`; `#uudai` `PromoBanner`; `#xe` catalog filter/dialog/CTA; `#dichvu`; `#tintuc`; `#lienhe` form + map |
| `marketing-home-anchors` | `/#xe`, `/#uudai`, … | *(cùng home)* | Không | Click từng mục `SiteHeader`; scroll tới đúng section id |
| `marketing-news-list` | `/tin-tuc` | `src/app/(marketing)/tin-tuc/page.tsx` | Không | Grid bài; empty state; link slug |
| `marketing-news-detail` | `/tin-tuc/khai-truong-vinfast-van-canh` | `src/app/(marketing)/tin-tuc/[slug]/page.tsx` | Không | Metadata; markdown body; CTA; back link; 404 slug giả |
| `marketing-pdp` | `/xe/amio-s` | `src/app/(marketing)/xe/[slug]/page.tsx` | Không | PDP subnav; hero; summary/warranty/features/highlights/specs; lead footer form |

## Auth

| pageId | Path | File | Auth | Phạm vi quét |
|--------|------|------|------|----------------|
| `auth-login` | `/login` | `src/app/(auth)/login/page.tsx` | Public | Form email/password; lỗi mạng; redirect `/admin`; `?reason=forbidden` |

## Admin (session admin — dùng `.auth/admin.json`)

| pageId | Path | File | Role | Phạm vi quét |
|--------|------|------|------|----------------|
| `admin-dashboard` | `/admin` | `src/app/admin/page.tsx` | admin/editor | Cards shortcut |
| `admin-contacts` | `/admin/contacts` | `src/app/admin/contacts/page.tsx` | admin/editor | Table; pagination; dialog; đổi trạng thái |
| `admin-blog-list` | `/admin/blog-posts` | `src/app/admin/blog-posts/page.tsx` | admin/editor | List; nút viết bài |
| `admin-blog-new` | `/admin/blog-posts/new` | `src/app/admin/blog-posts/new/page.tsx` | admin/editor | Rich editor; draft/publish; unsaved guard |
| `admin-blog-edit` | `/admin/blog-posts/{id}` | `src/app/admin/blog-posts/[id]/page.tsx` | admin/editor | Mở bài seed đầu tiên từ API/list |
| `admin-landing-banner` | `/admin/landing/banner` | `src/app/admin/landing/banner/page.tsx` | **admin** | Slides; upload; preview modal; save |
| `admin-landing-promo` | `/admin/landing/promo` | `src/app/admin/landing/promo/page.tsx` | **admin** | Theme picker; preview; active toggle |
| `admin-settings-info` | `/admin/settings/information` | `src/app/admin/settings/information/page.tsx` | **admin** | Địa chỉ; map URL; social (đồng bộ footer) |
| `admin-settings-colors` | `/admin/settings/vehicle-colors` | `src/app/admin/settings/vehicle-colors/page.tsx` | **admin** | CRUD palette rows |
| `admin-vehicles-list` | `/admin/vehicles` | `src/app/admin/vehicles/page.tsx` | **admin** | Search/filter; pagination; thêm xe |
| `admin-vehicles-new` | `/admin/vehicles/new` | `src/app/admin/vehicles/new/page.tsx` | **admin** | `VehicleForm` sections |
| `admin-vehicles-edit` | `/admin/vehicles/{id}` | `src/app/admin/vehicles/[id]/page.tsx` | **admin** | Catalog tab + PDP nav |
| `admin-vehicles-pdp-summary` | `/admin/vehicles/{id}/pdp-summary` | …/pdp-summary/page.tsx | **admin** | Form + preview link |
| `admin-vehicles-pdp-features` | `/admin/vehicles/{id}/pdp-features` | …/pdp-features/page.tsx | **admin** | |
| `admin-vehicles-pdp-highlights` | `/admin/vehicles/{id}/pdp-highlights` | …/pdp-highlights/page.tsx | **admin** | |
| `admin-vehicles-pdp-specs` | `/admin/vehicles/{id}/pdp-specs` | …/pdp-specs/page.tsx | **admin** | |

**Xe mẫu cho `{id}` / PDP:** lấy `id` từ `/admin/vehicles` (xe có ảnh, slug PDP ví dụ `klara-s`).

## Redirect (không quét UI)

- `/admin/promo` → `/admin/landing/promo`