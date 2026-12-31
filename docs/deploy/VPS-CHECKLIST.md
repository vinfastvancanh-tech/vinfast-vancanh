# Checklist deploy VPS — VinFast Vân Canh

Domain: `vinfastvancanh.vn` · Admin: `admin.vinfastvancanh.vn` · **Không** rclone/GDrive ở bước đầu.

## Trước khi deploy

- [x] DNS A → IP VPS (cả apex và `admin`)
- [x] SSH port `24700`, deploy key GitHub
- [x] Clone `/opt/vinfast-landing`

## Trên VPS (lần đầu)

- [x] Docker Engine + Compose plugin (2026-12-23)
- [x] Nginx + Certbot HTTPS cả 2 host
- [x] `.env` production tại `/opt/vinfast-landing/.env`
- [x] `docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml up -d --build`
- [x] Seed admin lần đầu (`RUN_DB_SEED=true`) → `ALLOW_PUBLIC_SIGNUP=false`
- [x] App bind `127.0.0.1:3001` — nginx `deploy/nginx/vinfast.conf`
- [ ] UFW (tuỳ chỉnh): mở `24700`, `80`, `443`; đóng public DB/Redis

## Ẩn IP / API

- App listen `127.0.0.1:3000` only (prod compose overlay)
- Nginx `default_server` → `444` khi gọi bằng IP
- `APP_URL` / `NEXT_PUBLIC_APP_URL` = domain HTTPS, **không** IP
- Postgres/Redis không publish port ra ngoài

## Sau deploy

- [ ] `https://vinfastvancanh.vn` — trang chủ
- [ ] `https://admin.vinfastvancanh.vn/login` — admin
- [ ] `/api/health` qua domain
- [ ] `ALLOW_PUBLIC_SIGNUP=false`

## Cập nhật code (sau khi push GitHub)

```bash
cd /opt/vinfast-landing
bash deploy/scripts/vps-update.sh
```

Hoặc từ máy dev (PowerShell): SSH + `git pull` + `docker compose … up -d --build` (xem chat / `deploy/vm-access.local.md`).

## Chưa làm (user yêu cầu bỏ qua)

- [ ] rclone / Google Drive backup

Chi tiết bảo mật: `docs/DEPLOY-VPS-SECURITY.md`.