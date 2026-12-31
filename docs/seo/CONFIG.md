# Cấu hình SEO & domain — VinFast Vân Canh

## Domain thực tế

| Vai trò | URL |
|---------|-----|
| **Web khách (Google index)** | `https://vinfastvancanh.vn` |
| **Admin riêng (không index)** | `https://admin.vinfastvancanh.vn` |
| **Logo OG / schema** | `/assets/logo-vinvc.png` |
| **Tên đại lý, địa chỉ, SĐT, email** | Admin → **Cài đặt → Thông tin** (JSON-LD + footer) |

---

## `.env` production (một container, hai host trỏ cùng app)

```env
# Domain chính — SEO, canonical, sitemap, OG
SEO_CANONICAL_URL=https://vinfastvancanh.vn
SEO_INDEXING_ENABLED=true
SEO_DEFAULT_OG_IMAGE=/assets/logo-vinvc.png

APP_URL=https://vinfastvancanh.vn
NEXT_PUBLIC_APP_URL=https://vinfastvancanh.vn

# Auth chỉ trên subdomain admin
BETTER_AUTH_URL=https://admin.vinfastvancanh.vn
ADMIN_PUBLIC_HOST=admin.vinfastvancanh.vn

ALLOW_PUBLIC_SIGNUP=false
```

**Middleware** (`src/middleware.ts`): trên `vinfastvancanh.vn`, `/admin` và `/login` → chuyển sang `admin.vinfastvancanh.vn`. Trên host admin, mọi path marketing → về domain chính.

Local dev: không set `ADMIN_PUBLIC_HOST` → middleware tắt, vẫn `/admin` trên `localhost:3000`.

---

## DNS (VPS)

| Bản ghi | Giá trị |
|---------|---------|
| `vinfastvancanh.vn` | A → IP VPS |
| `admin.vinfastvancanh.vn` | A (cùng IP) hoặc CNAME |
| `www` | Tuỳ chọn: 301 → `vinfastvancanh.vn` |

HTTPS (Let's Encrypt) cho **cả hai** hostname trên nginx.

---

## Subdomain admin — SEO

Không cần file SEO riêng. Trên host admin (nếu lỡ mở bằng `APP_URL` admin):

- Đặt `SEO_INDEXING_ENABLED=false` **chỉ khi** bạn chạy **hai deployment** tách biệt.
- Setup **một app + hai host** (khuyến nghị): indexing bật theo `SEO_CANONICAL_URL`; admin host chỉ redirect, không có layout marketing → không JSON-LD trên admin.

---

## File trong repo

| File | Vai trò |
|------|--------|
| `src/app/robots.ts` | robots.txt (domain chính) |
| `src/app/sitemap.ts` | Sitemap URL `https://vinfastvancanh.vn/...` |
| `src/lib/seo-origin.ts` | Canonical luôn = `SEO_CANONICAL_URL` |
| `src/components/seo/json-ld.tsx` | Organization ← cài đặt admin |
| `src/middleware.ts` | Tách host public / admin |

## Search Console

1. Thêm property `https://vinfastvancanh.vn`
2. Gửi sitemap: `https://vinfastvancanh.vn/sitemap.xml`
3. **Không** submit `admin.vinfastvancanh.vn`