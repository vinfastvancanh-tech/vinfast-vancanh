# SEO semantic audit — từng page

Rule: [.cursor/rules/marketing-seo-semantics.mdc](../../.cursor/rules/marketing-seo-semantics.mdc)  
Chỉ sửa thẻ HTML / metadata — **không** đổi CSS.

Cập nhật: 2026-12-23

## Marketing (public)

- [x] **`/` — Trang chủ** (`marketing-home`)  
  - Một H1: banner (`h1` slide hoặc `sr-only` fallback)  
  - Section `#xe`, `#uudai`, `#dichvu`, `#tintuc`, `#lienhe` có `aria-labelledby` + `h2`  
  - Giới thiệu đại lý: `section` + `h2` id  
  - Catalog / dịch vụ / tin: `article` + `h3` thẻ bài/xe  

- [x] **`/#anchor` — Anchor menu** (cùng home)  
  - Các `id` khớp `SiteHeader`: `xe`, `uudai`, `dichvu`, `tintuc`, `lienhe`  

- [x] **`/tin-tuc` — Danh sách tin** (`marketing-news-list`)  
  - `metadata` title + description  
  - Một `h1`; mỗi bài: `article` + `h2`  

- [x] **`/tin-tuc/[slug]` — Chi tiết bài** (`marketing-news-detail`)  
  - `generateMetadata` từ title/excerpt  
  - Một `h1`; nội dung markdown/HTML: `h1` → `h2` (không trùng H1 trang)  

- [x] **`/xe/[slug]` — PDP xe** (`marketing-pdp`)  
  - `generateMetadata`; H1 hero (`sr-only` + tên xe)  
  - Các block PDP: `section` + `h2` section (đã có sẵn)  

- [x] **404 marketing** (`not-found.tsx`)  
  - `metadata` title; `h1` “Không tìm thấy trang” (không `div` giả heading)  

## Auth

- [x] **`/login`** (`auth-login`)  
  - `main` landmark; một `h1` trong form  
  - `robots: noindex` (layout metadata)  

## Admin

Admin không nhắm SEO index — **không** đưa vào checklist heading public. (Giữ `noindex` nếu bổ sung sau.)

## SEO kỹ thuật (đã có)

- [x] `src/app/robots.ts`, `src/app/sitemap.ts` — chỉ khi `SEO_INDEXING_ENABLED` (domain chính)
- [x] Open Graph + Twitter — `src/lib/seo-metadata.ts`
- [x] JSON-LD Organization / Product / Article — `src/components/seo/json-ld.tsx`
- [x] Cấu hình env — [CONFIG.md](./CONFIG.md)

## Ghi chú kiểm tra tay

1. Mở từng URL → DevTools → Accessibility → **Heading** (1× H1).  
2. View Page Source → `<title>` / meta description / `og:` / JSON-LD.  
3. Bài blog có `# ` trong markdown vẫn hiển thị đúng cấp (render `h2`).  
4. Prod: `/robots.txt`, `/sitemap.xml` dùng `SEO_CANONICAL_URL`.