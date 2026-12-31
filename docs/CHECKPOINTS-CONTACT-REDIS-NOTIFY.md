# Checkpoints — Liên hệ, Redis xe, thông báo admin

| CP | Nội dung | Trạng thái |
|----|----------|------------|
| **1** | Sửa gửi tư vấn (server action gọi thẳng DB, IP/device/phone rate limit), sửa admin Liên hệ (`isPending`, empty, lỗi) | ✅ |
| **2** | Cache Redis `GET /api/public/vehicles` + `/:slug`, bump version khi admin sửa xe | ✅ |
| **3** | Thông báo realtime: Redis pub/sub + SSE `/api/admin/notifications/stream`, chuông dashboard | ✅ |
| **4** | Inbox DB (`admin_notifications` + reads/user), đánh dấu đã đọc, SSE exponential backoff | ✅ |

## Env

- `REDIS_URL` — cache xe + pub/sub thông báo (cùng Redis queue).
- `VEHICLE_PUBLIC_CACHE_TTL_SECONDS` (mặc định 600).
- `CONTACT_RATE_LIMIT`, `CONTACT_RATE_WINDOW_MINUTES` — giới hạn theo IP, `deviceId`, SĐT.
- `LANDING_API_KEY` — vẫn cần cho marketing BFF; form dùng Server Action không phụ thuộc fetch nội bộ.

## CP4 — Inbox

- Bảng `admin_notifications` (1 contact = 1 notification), `admin_notification_reads` theo `userId`.
- `GET /api/admin/notifications/recent` → `items[].read`, `unreadCount`.
- `POST /api/admin/notifications/read` body `{ all: true }` hoặc `{ notificationId }`.
- Đánh dấu contact **đã đọc / lưu trữ** → tự mark notification của user đó.
- Backfill contact cũ: `pnpm job:backfill-admin-notifications`.