# Cấu trúc mã — VinFast landing (monolith Next.js + Hono)

Tham chiếu: **Ragenta** (`features/` + `server/modules/`), **Vecura** (app mỏng, `lib` theo domain). Một repo, một process Next — API Hono mount tại `/api`.

## `src/app/` — routing Next (mỏng)

- `(marketing)/`, `(auth)/`, `admin/` — page/layout only.
- `api/[[...route]]` — Hono (`@/server/api/app`).
- `api/marketing/*` — BFF cache (giữ nguyên).

## `src/features/` — UI + client theo domain

| Feature | Nội dung |
|---------|-----------|
| `marketing/` | Trang chủ, header/footer, hero, SEO client, `landing-api*` |
| `vehicles/` | Catalog, PDP, preset/motion ảnh xe |
| `blog/` | Markdown/blocks, editor helpers |
| `contact/` | Form, server action |
| `admin/` | CMS, hooks admin, `admin-api`, auth client |
| `seo/` | JSON-LD |
| `shared/` | `utils`, `format`, hooks UI, motion |

Quy ước giống Ragenta:

```
features/<domain>/
  components/
  lib/
  hooks/          # khi chỉ domain đó dùng
  actions/        # optional (contact, blog)
```

## `src/components/`

Chỉ **dùng chung toàn app**: `ui/` (shadcn), `providers.tsx`.

## `src/server/` — backend

| Path | Vai trò |
|------|---------|
| `api/` | Hono `app.ts`, `admin.router.ts`, `public.router.ts`, middleware |
| `modules/<domain>/` | Layered API (Ragenta-style), ví dụ `blog/`, `vehicle/` |
| `shared/` | Cross-cutting: `app-url`, `redis-cache`, `rate-limit`, `slug`, `audit`, … |
| `config/` | `env.ts` |
| `auth/` | Better Auth (`auth.ts` + `index.ts`) |
| `db/` | Drizzle client + `schema/` |
| `media/`, `queue/`, `jobs/`, `backup/` | Hạ tầng (giữ tên cũ, gọi từ modules) |

### Layer trong mỗi module (`src/server/modules/<domain>/`)

Các file **không** nằm phẳng ở root module — xếp trong subfolder:

```
modules/blog/
  controllers/   # *.controller.ts
  services/      # *.service.ts
  repositories/  # *.repository.ts
  dto/           # *.dto.ts
  routes/        # *.routes.ts — mount từ admin.router / public.router
  lib/           # helper domain (tùy module: cache, revalidate, registry…)
```

| Subfolder | Vai trò |
|-----------|---------|
| `dto/` | Zod — body/query |
| `repositories/` | Drizzle / DB |
| `services/` | Nghiệp vụ + gọi repo |
| `controllers/` | HTTP → service |
| `routes/` | Hono wire |
| `lib/` | Logic dùng chung trong module (không HTTP) |

Ví dụ import: `@/server/modules/blog/routes/blog.admin.routes`, `@/server/modules/vehicle/repositories/vehicle.repository`.

Script di chuyển (đã chạy): `scripts/reorganize-module-folders.mjs`.

Controller dùng `src/server/api/validated-request.ts` khi cần type an toàn cho `c.req.valid()` ngoài callback route.

Module map (API):

- `vehicle/` — admin + public vehicles, color palette, PDP DB helpers
- `landing/` — site settings, revalidate, sitemap URLs
- `blog/`, `contact/`, `promo/`, `notifications/`, `media/`, `backup/`

## `scripts/`

- `refactor-structure.mjs` / `refactor-fix-imports.mjs` — một lần di chuyển folder (không chạy lại trừ khi biết rõ).

## Import

- Luôn dùng alias `@/…` (không `@/lib/…` cũ — đã chuyển vào `features/*/lib`).
- Auth: `@/server/auth` (barrel `server/auth/index.ts`).

## Chưa tách repo

Khác Ragenta (frontend/backend repo riêng), VinFast giữ monolith để deploy một Docker image; cấu trúc thư mục vẫn tách **feature** vs **module** để sau này tách được nếu cần.