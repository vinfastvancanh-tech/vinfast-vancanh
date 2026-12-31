# VPS local + Google Drive (rclone + BullMQ)

## Nguyên tắc

| Lớp | Vai trò |
|-----|--------|
| **`uploads/`** trên VPS | Nguồn chính — file đã lưu entity; serve qua `/api/media/...` |
| **`uploads/_staging/`** | Ảnh khi đang thêm/sửa form **chưa bấm Lưu** — chỉ local, **không** backup Drive |
| **`/api/media/*`** | Serve ảnh từ disk (cache dài) |
| **`backups/db/slot-N.sql.gz`** | Backup PostgreSQL xoay vòng trên VPS (`DB_BACKUP_SLOT_COUNT`, mặc định 5) |
| **`cloud_backup_jobs` (Postgres)** | Ledger từng file cần lên Drive: `pending` → `processing` → `completed` / `failed` |
| **Redis + BullMQ** | Worker xử lý dần; BullMQ retry ngắn hạn |
| **rclone** | Đồng bộ lên Google Drive (`RCLONE_REMOTE`) |

User **không đợi** rclone: upload chỉ ghi disk + `media_uploads` (pending). Sau **Lưu** form → promote `_staging/...` → ghi `cloud_backup_jobs` + đẩy queue.

## Vòng đời media admin

1. **Upload** (form mở): ghi `uploads/_staging/{kind}/{uploadId}/...`, URL `/api/media/_staging/...`, **không** queue Drive.
2. **Lưu** xe/blog/landing: `claimMediaUrls` — rename sang thư mục production, cập nhật URL trong DB, enqueue backup Drive.
3. **Bỏ form / không lưu**: cron `purgeOrphanMediaUploads` — staging pending xóa sau `STAGING_MEDIA_RETENTION_HOURS` (mặc định **24h**); orphan production pending sau `ORPHAN_MEDIA_RETENTION_DAYS` (mặc định **3 ngày**).

## Giới hạn Google Drive / rclone (cần lưu ý)

| Vấn đề | Triệu chứng | Hướng xử lý |
|--------|-------------|-------------|
| **OAuth client dùng chung** (rclone mặc định) | `403 rate_limit_exceeded` / quota client | Tạo **OAuth Desktop** trên GCP project riêng, gắn `client_id`/`client_secret` trong `rclone.conf`, thêm test user trên consent screen |
| **Quota API** | Nhiều job song song, lỗi 403/429 | Giảm `CLOUD_BACKUP_WORKER_CONCURRENCY` (vd. 1–2); tránh backup hàng loạt file staging (đã chặn bằng `_staging`) |
| **Dung lượng Drive** | `storageQuotaExceeded` | Dọn remote hoặc nâng gói; DB backup xoay slot local nhưng Drive **tích lũy** theo tên file — cần chính sách retention phía Drive nếu cần |
| **DB dump lớn** | Job fail timeout | Tăng retry (`CLOUD_BACKUP_JOB_ATTEMPTS`); dump đã nén `.sql.gz` |

Staging + purge ngắn giúp **không đẩy rác** lên Drive khi user chỉ thử upload rồi đóng form.

## Process trên VPS

```bash
docker compose up -d          # postgres + redis (+ app/worker nếu dùng compose)
pnpm db:migrate && pnpm start # hoặc pm2
pnpm worker                   # BullMQ → rclone
pnpm cron                     # DB 03:00, purge 04:00, reconcile cloud 05:00
```

## rclone (một lần)

```bash
rclone config   # remote Google Drive, ví dụ: gdrive-vinfast
# .env:
# RCLONE_REMOTE=gdrive-vinfast:vinfast-vc-backup
# RCLONE_MEDIA_DEST=media
# RCLONE_DB_DEST=db
```

Docker: mount `rclone.conf` (xem `docker-compose.override.example.yml`). Kiểm tra: `rclone lsd gdrive-vinfast:`

## Biến môi trường liên quan

- `STAGING_MEDIA_RETENTION_HOURS=24` — dọn `_staging` pending
- `ORPHAN_MEDIA_RETENTION_DAYS=3` — dọn pending production còn sót
- `REDIS_URL`, `RCLONE_REMOTE`, `CLOUD_BACKUP_*` — queue + retry

## Di chuyển từ public/uploads

1. Copy ảnh cũ: `public/uploads/*` → `uploads/` (cùng cấu trúc con).
2. URL upload mới: `/api/media/...`. Catalog seed vẫn dùng `/assets/` trong `public/assets/`.

## Retry & reconcile

1. Lưu entity / backup DB → tạo (hoặc reset) hàng trong **`cloud_backup_jobs`** (`pending`) → BullMQ.
2. `pnpm worker`: thành công → `completed`; lỗi → retry BullMQ (`CLOUD_BACKUP_JOB_ATTEMPTS`, mặc định 5); hết lần → `failed` + `last_error` (giữ nguyên, không xóa).
3. Cron **`CRON_CLOUD_BACKUP_RECONCILE_SCHEDULE`** (mặc định `0 5 * * *`) hoặc `pnpm job:cloud-backup-reconcile`: nếu **không có** hàng `pending`/`failed`/`processing` (stale) → không làm gì; ngược lại đẩy lại queue từng file còn thiếu trên Drive.
4. rclone `copyto` thêm `--retries 3` mỗi lần chạy.

`CLOUD_BACKUP_STALE_PROCESSING_MS` (mặc định 2h): job `processing` treo do worker chết → reset `pending` khi reconcile.