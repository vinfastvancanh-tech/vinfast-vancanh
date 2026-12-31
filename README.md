# VinFast Vân Canh — Next.js + Hono + PostgreSQL

Landing đại lý xe máy điện 3S: marketing site, blog, form liên hệ, admin quản trị xe/blog/ưu đãi/liên hệ.

## Yêu cầu

- Node 20+
- Docker (chỉ Postgres)

## Docker (app + worker)

Next.js gộp **FE + API** trong service `app`; `worker` chạy BullMQ + rclone. Chi tiết và test backup Drive: [docs/DOCKER-COMPOSE.md](docs/DOCKER-COMPOSE.md).

```bash
docker compose up -d --build
```

## Khởi chạy local (không Docker app)

```bash
cp .env.example .env
docker compose up -d postgres redis
pnpm db:migrate
# Lần đầu: ALLOW_PUBLIC_SIGNUP=true trong .env rồi tạo admin
pnpm db:seed-admin
pnpm dev
```

Bảng màu mặc định tự thêm khi admin mở palette (bảng trống). Xe và ảnh cấu hình qua `/admin`, không còn seed catalogue.

Mở [http://localhost:3000](http://localhost:3000).

- Admin: `/admin` — đăng nhập tại `/login`
- API health: `/api/health`
- Public API cần header `X-Landing-Key` (chỉ dùng server-side / Server Actions)

## Cấu trúc

- `src/app/(marketing)` — landing + `/tin-tuc`
- `src/app/admin` — quản trị
- `src/app/api/[[...route]]` — Hono BFF
- `src/app/api/auth` — better-auth
- `legacy/` (gitignore) — HTML gốc tham chiếu tùy chọn

## Ảnh (media)

- Catalog tĩnh: `public/assets/` (logo, nền PDP mặc định, icon, promo).
- Admin upload: `uploads/` trên máy chủ, serve qua `/api/media/...`; backup cloud qua `pnpm worker` + rclone → Google Drive. Xem [docs/DEPLOY-LOCAL-MEDIA-GDRIVE.md](docs/DEPLOY-LOCAL-MEDIA-GDRIVE.md).
- Admin xe: nhiều **màu**, mỗi màu một ảnh + select xem trước; blog dùng upload riêng.

## Scripts

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Dev server |
| `npm run db:migrate` | Áp migration Drizzle |
| `pnpm db:seed-admin` | Tài khoản admin lần đầu (`SEED_ADMIN_*`) |

Xem thêm [docs/SECURITY.md](docs/SECURITY.md).

## UI audit (Playwright MCP + multi-agent)

1. Bật MCP: file `.cursor/mcp.json` → reload Cursor.
2. `pnpm ui-audit:auth` sau khi DB + dev server chạy.
3. Quy trình 3 agent: xem [AGENTS.md](AGENTS.md), registry [docs/ui-audit/pages-registry.md](docs/ui-audit/pages-registry.md), báo cáo [docs/ui-audit/tickets/triage/report.md](docs/ui-audit/tickets/triage/report.md).