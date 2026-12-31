# Deploy: ảnh + cache marketing

**Kiến trúc media/backup hiện tại:** [DEPLOY-LOCAL-MEDIA-GDRIVE.md](./DEPLOY-LOCAL-MEDIA-GDRIVE.md) (VPS `uploads/` + Drive qua rclone + BullMQ).

## TanStack Query (marketing)

| Lớp | Mục đích |
|-----|----------|
| RSC `revalidate = 60` | HTML SEO |
| `/api/marketing/*` | BFF + `Cache-Control` |
| TanStack Query | Hydrate + client cache 5 phút |

Xem các file `src/lib/landing-*`, `src/hooks/use-landing-queries.ts`.