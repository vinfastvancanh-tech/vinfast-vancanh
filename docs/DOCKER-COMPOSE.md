# Docker Compose — app + worker + test backup cloud

## Kiến trúc service

| Service | Vai trò |
|---------|---------|
| **postgres** | DB |
| **redis** | Hàng đợi BullMQ |
| **app** | Next.js: marketing (FE) + `/api/*` (BFF / Hono) |
| **worker** | `pnpm worker` → job backup → **rclone** → Google Drive |
| **cron** | (profile `cron`) lịch backup DB + purge media |

Cùng **một image** `vinfast-landing:local`, khác `command`.

**Production trong container** (`next start` — mỗi lần đổi code cần `docker compose up -d --build app`):

```bash
pnpm compose:prod
# hoặc: docker compose up -d --build
docker compose --profile cron up -d   # thêm service cron (lịch backup/purge)
```

**Dev + hot reload (khuyên dùng khi sửa UI/API)** — mount source, `pnpm dev`, **không rebuild** mỗi lần lưu file:

```bash
pnpm compose:dev:build   # lần đầu hoặc sau khi đổi package.json / Dockerfile
pnpm compose:dev         # chỉ bật lại container
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f app
```

File overlay: `docker-compose.dev.yml` (volume `vinfast_node_modules` + polling cho Docker trên Windows).

### Vì sao có `docker-compose.override.yml`?

Không phải “tách stack thành 2 project”. Docker Compose **tự gộp**:

| File | Vai trò |
|------|--------|
| `docker-compose.yml` | Cấu hình chuẩn trong git — đủ postgres, redis, app, worker, cron |
| `docker-compose.override.yml` | **Tuỳ máy** (gitignore) — thường mount `rclone.conf` Windows vào worker/cron |

**Override không bắt buộc** để chạy web + form liên hệ. Chỉ cần khi backup **Google Drive** trong container: đường dẫn `C:/Users/.../rclone.conf` mỗi người khác nhau, không commit lên repo.

## Chạy lần đầu

```bash
cp .env.example .env
# Sửa BETTER_AUTH_SECRET, LANDING_API_KEY, SEED_ADMIN_*

# Lần đầu: seed xe + admin
set RUN_DB_SEED=true          # cmd
$env:RUN_DB_SEED="true"       # PowerShell
export RUN_DB_SEED=true       # bash

# .env: ALLOW_PUBLIC_SIGNUP=true (để seed tạo admin)

docker compose up -d --build
```

Mở http://localhost:3000 — admin: `/login` (email/password trong `SEED_ADMIN_*`).

Lần sau bỏ `RUN_DB_SEED` hoặc `false`.

## Bật backup lên Google Drive

### 1. rclone trên **máy bạn** (host)

```bash
rclone config
# remote: gdrive_vinfast, type: drive, đăng nhập Google
rclone lsd gdrive_vinfast:
```

### 2. Mount `rclone.conf` vào container

```bash
copy docker-compose.override.example.yml docker-compose.override.yml
```

Sửa đường dẫn file conf (Windows ví dụ):

`C:/Users/anhky/AppData/Roaming/rclone/rclone.conf`

Trong `.env` (hoặc override):

```env
RCLONE_REMOTE=gdrive_vinfast:vinfast-vc-backup
RCLONE_MEDIA_DEST=media
RCLONE_DB_DEST=db
```

### 3. Recreate worker

```bash
docker compose up -d --build worker
docker compose logs -f worker
```

Nếu thiếu `RCLONE_REMOTE`, log worker vẫn chạy nhưng job in: `Skip: RCLONE_REMOTE not set`.

---

## Test backup cloud (từng bước)

### A — Backup DB

```bash
docker compose exec app pnpm job:db-backup
```

Kiểm tra file local:

```bash
docker compose exec app ls -la backups/db
```

Trên worker (đã bật rclone), log kiểu:

`[cloud-backup] db slot 1 → db/slot-1.sql.gz`

Trên host:

```bash
rclone ls gdrive_vinfast:vinfast-vc-backup/db
```

### B — Backup ảnh upload

1. Đăng nhập admin → upload ảnh xe/blog.
2. `docker compose logs -f worker` — thấy `[cloud-backup] media → media/...`.
3. `rclone ls gdrive_vinfast:vinfast-vc-backup/media`

### C — Không có Drive (chỉ kiểm tra queue)

```bash
docker compose up -d
docker compose exec app pnpm job:db-backup
docker compose logs worker
# Skip: RCLONE_REMOTE not set — đúng khi chưa cấu hình cloud
```

### D — Cron theo lịch (tùy chọn)

```bash
docker compose --profile cron up -d cron
# CRON_DB_BACKUP_SCHEDULE trong .env, mặc định 03:00 Asia/Ho_Chi_Minh
```

---

## Lệnh hữu ích

```bash
docker compose ps
docker compose logs -f app worker
docker compose exec app pnpm db:seed-admin   # tạo admin (lần đầu)
docker compose down                     # giữ volumes
docker compose down -v                  # xóa cả DB/uploads volumes
```