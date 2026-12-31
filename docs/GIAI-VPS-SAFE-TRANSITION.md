# Chuyển nguồn website VF: quy trình riêng an toàn
Không chạy script cũ vps-release-giai.sh --apply. Bộ mới không tự cắt chuyển, đổi remote, thay DNS/Nginx, hay chạy trên production. Toàn bộ thao tác service, cấp bản sao DB, viết backup và rollback cần quản trị viên phê duyệt đúng phạm vi. Giữ root checkout /opt/vinfast-landing nguyên trạng, kể cả origin và deploy/vinfast.conf không theo dõi. Không đưa .env, inspect JSON, DB, ảnh khách hàng, private key hoặc backup lên GitHub/chat.

## 1. Clone độc lập và khóa exact SHA
Tách cửa sổ triển khai; không có ai khác deploy/backup, không tắt app đang chạy. Xác minh host key GitHub từ tài liệu chính thức, deploy key read-only đã được chủ tài khoản cấp. Không tạo token cứng trong URL.
```bash
umask 077
REF=giai/vps-safe-transition-20261229
SHA='<40 hex đã đối chiếu trên GitHub>'
[[ "$SHA" =~ ^[a-f0-9]{40}$ ]] || exit 1
CAND="/opt/vinfast-releases/$SHA"
[[ ! -e "$CAND" ]] || exit 1
mkdir -p /opt/vinfast-releases
git clone --single-branch --branch "$REF" git@github.com:fanstung/vinfast-landing.git "$CAND"
test "$(git -C "$CAND" rev-parse HEAD)" = "$SHA" || exit 1
git -C "$CAND" switch --detach "$SHA"
bash "$CAND/deploy/scripts/vps-safe-preflight.sh" --check "$CAND" "$SHA"
```
Preflight read-only (tạo thư mục tạm root-only rồi xóa, không service mutation). Cổng 3001, project, live volumes, env, SHA, tree hash so với import (152fa08b…), 18 SQL journal + supplemental schema đối chiếu live ledger. Nếu tree khác, dừng: so sánh và giải thích từng file trong clone riêng; **không reset/graft/merge history production**. Nếu production ledger thiếu khác hash, timestamp hoặc schema, dừng và lập phương án migration riêng. Trạng thái HEAD remote khác không phải bằng chứng code giống nhau. Kiểm tra live container mounts bổ sung như rclone.conf/bind/env, profile cron; nếu nào khác cấu hình mới, đối chiếu chính xác trước khi tiếp tục (checker có chủ đích dừng khi thấy mount lạ).
Kiểm tra dung lượng đủ với `df -h`, size uploads/backups/DB, CPU/RAM và Docker images; ưu tiên build một image, giới hạn đồng thời. Nếu không đủ 4 GB RAM khi build, stage/build máy khác được phê duyệt, không hy sinh website. Không prune.

## 2. Backup local và xác minh
Chỉ khi đã duyệt ghi backup. Kiểm tra dung lượng trước và khóa thay đổi release. Root-only /var/backups/vinfast, giữ riêng, không chia sẻ.
```bash
bash "$CAND/deploy/scripts/vps-safe-preflight.sh" --backup
# Chọn chính xác thư mục snapshot mới, không dùng glob.
B='<đường dẫn snapshot cụ thể>'
test -f "$B/SNAPSHOT_COMPLETE" && (cd "$B" && sha256sum --check SHA256SUMS)
```
Snapshot gồm pg_dump -Fc, danh mục restore, uploads/backups tar, env gốc, compose, git SHA/status/remote, config Nginx và chứng chỉ nếu hiện diện; inspect JSON có secret nên toàn bộ mode root-only. Giữ backup theo chính sách nội bộ và có ổ đĩa đủ. Dump online là nhất quán logic PG tại thời điểm snapshot, không bảo đảm đồng nhất thời điểm với media; quiesce write khi backup cuối. Danh sách pg_restore -l chỉ là kiểm tra cấu trúc, bắt buộc test restore. Không copy nguyên dữ liệu khách hàng ra ngoài VPS; test DB stage chỉ trong môi trường hạn chế/phê duyệt. Không tự restore production.

## 3. Staging hoàn toàn độc lập
Lệnh sau có tác động **chỉ trên staging** đã phê duyệt. Tạo env stage mode 600 với các giá trị stage độc lập, không source .env production. Giá trị staging dành cho mạng localhost/internal. Tắt GA4 từ build args; không worker, cron, email hoặc rclone.
```bash
S="vf-stage-${SHA:0:12}"
[[ "$S" == vf-stage-* ]] || exit 1
docker ps -a --filter "label=com.docker.compose.project=$S"
# Nếu đã có container/volume/project stage, dừng để kiểm tra; dùng tên stage khác rõ ràng. Không xóa mù.
E=$(mktemp /var/tmp/vf-stage-env.XXXXXX)
chmod 600 "$E"
printf 'VF_RELEASE_IMAGE=vinfast-landing:%s\nSTAGE_AUTH_SECRET=%s\nSTAGE_API_KEY=%s\n' "$SHA" "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > "$E"
F="$CAND/deploy/docker-compose.stage-isolated.yml"
STAGE=(docker compose --project-directory "$CAND" --env-file "$E" -p "$S" -f "$F")
C=$(mktemp); I=$(mktemp); chmod 600 "$C" "$I"
"${STAGE[@]}" config --format json > "$C"
docker inspect vinfast-app vinfast-worker > "$I"
python3 "$CAND/deploy/scripts/check-vps-isolation.py" stage "$C" "$I" "$S" || exit 1
rm -f "$C" "$I"
# Build trước, không gián đoạn live và không ghi đè tag :local.
docker build --build-arg NEXT_PUBLIC_GA4_MEASUREMENT_ID='' --build-arg NEXT_PUBLIC_GA4_PRIVACY_READY=false -t "vinfast-landing:$SHA" "$CAND"
# Stage only; check rendered config một lần nữa trước khi thực thi.
"${STAGE[@]}" up -d postgres redis
PGST=$("${STAGE[@]}" ps -q postgres)
test "$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$PGST")" = "$S" || exit 1
docker exec "$PGST" pg_isready -U stage -d stage || exit 1
# Restore bản dump vào DB stage rỗng ONLY; no-owner/no-privileges, fail first error.
docker exec -i "$PGST" pg_restore --exit-on-error --no-owner --no-privileges -U stage -d stage < "$B/postgres.dump"
# Kiểm tra migration metadata/schema stage, count tài liệu/xe tại mức tổng hợp, không xuất records.
# Media stage: nếu được phép dùng dữ liệu đã copy, chỉ restore vào volume stage xác nhận riêng (không bắt buộc để test schema).
"${STAGE[@]}" up -d --no-deps app
"${STAGE[@]}" ps
curl -fsS --max-time 10 http://127.0.0.1:13001/api/health >/dev/null
```
Network internal có thể khiến host probe khác phiên bản Docker; nếu không truy cập được không publish 0.0.0.0; kiểm tra qua `docker exec` trong stage. Không coi curl 200 là đủ. Kiểm tra log migration, ledger trước/sau (không thay đổi), homepage, article canonical/JSON-LD/byline (staging noindex), product pages, legacy redirects, admin login và thao tác test với dữ liệu stage. Xác nhận datePublished cũ vẫn giữ, updatedAt thay đổi khi sửa; không gọi production từ stage và không submit khách hàng thật. Không chạy price sync apply trên production. Tắt staging sau khi xác minh đúng project, sử dụng project command `stop`; không tự xóa volume or backup. Khi stage có dữ liệu thật, chỉ giữ đủ thời gian theo chính sách và xóa an toàn sau phê duyệt. Không chạy down -v.
Nếu port 13001 đã có thật, dừng/đổi cấu hình port và checker có review, không chiếm port. Lưu SHA và full image ID (`docker image inspect -f '{{.Id}}' "vinfast-landing:$SHA"`), log kết quả kiểm thử (không secret) trong hồ sơ nội bộ.

## 4. Cutover thủ công — cần phê duyệt riêng
Cấm chạy nếu preflight/stage chưa PASS, chưa có maintenance window hoặc chưa lưu image ID, env/mount/compose cũ. Không trực tiếp chạy block này tự động. Sau xác nhận không deploy song song, giữ FD lock trên /opt/vinfast-landing trong cùng shell (mọi công cụ triển khai phải dùng lock). Lưu image ID app/worker/cron độc lập, tag riêng để GC không xóa. Kiểm tra actual Compose project/volumes.
- Điều phối cửa sổ maintenance; dừng tiếp nhận ghi và worker/cron *gracefully*, kiểm tra queue, không mất job. Snapshot cuối theo bước 2 sau khi quiesce nếu app còn running trên loopback; nếu đã tắt app cần snapshot DB/media từ các volume an toàn theo quy trình quản trị viên. Không bắt buộc restore ngay.
- Xác minh env gốc, docker volume names khớp; kiểm tra worker cloud backup mount/override, cron và nginx hiện hữu; nếu setup ngoài chuẩn, không bỏ qua config cũ.
- Tái sử dụng project production nhưng dùng candidate root + explicit env override. Không dùng compose mặc định; không đụng Postgres/Redis.

```bash
# Thiết lập trong cửa sổ phê duyệt, dưới lock.
PROD=/opt/vinfast-landing
PROJECT=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' vinfast-app)
export VF_RELEASE_IMAGE="vinfast-landing:$SHA" VF_RELEASE_WORKER_IMAGE="vinfast-landing:$SHA" VF_RELEASE_CRON_IMAGE="vinfast-landing:$SHA" VF_PRODUCTION_ENV="$PROD/.env"
P=(docker compose --project-directory "$CAND" --env-file "$PROD/.env" -p "$PROJECT" -f "$CAND/docker-compose.yml" -f "$CAND/deploy/docker-compose.prod.yml" -f "$CAND/deploy/docker-compose.prod-source-override.yml")
# Trước cutover chạy lại checker bằng config và inspect JSON root-only; tuyệt đối không in config thô.
# Xác minh full image ID khớp image đã test staging và manifest. Tag old images BEFORE recreate.
"${P[@]}" up -d --no-build --no-deps app
# Health local và HTTPS, homepage, article, product, robots, sitemap, admin, logs; exact image ID.
# Nếu fail: STOP, rollback. Chỉ tiếp tục nếu app healthy và test xác nhận.
"${P[@]}" up -d --no-build --no-deps worker
# Nếu cron đã chạy trước đó mới bật lại sau kiểm tra:
# "${P[@]}" --profile cron up -d --no-build --no-deps cron
```
Cùng project, chỉ recreate app/worker/cron; app port 127.0.0.1:3001 và DB/Redis tồn tại nguyên trạng. Container mount /app/drizzle candidate read-only; xác minh migration không đổi. Kiểm tra worker logs và queue, nginx -t read-only, không sửa DNS/SSL/nginx. Không deploy thêm thay đổi chưa scope.

## 5. Rollback thủ công
Trên fail smoke test, dừng tiếp tục, giữ backup và logs. Nếu ledger/schema trước-sau không đổi: giữ dữ liệu hiện hành, dùng checkout /opt/vinfast-landing cũ và **override rollback riêng** pin mỗi image cũ theo manifest; không cần git reset, không cần đổi remote. Để Compose không build lại, sử dụng `up -d --no-build --no-deps app`, kiểm tra health và exact image ID; sau đó worker và cron theo trạng thái trước đây. Lấy lại chính xác các file Compose/override và project đã lưu (giữ original path), kiểm tra volume identites trước rollback. Không dùng tag :local nếu đã bị ghi đè. Ví dụ override lưu local trong backup root-only, values lấy từ manifest đã tag:
```yaml
services:
  app:
    image: vinfast-landing:rollback-APP-<id>
  worker:
    image: vinfast-landing:rollback-WORKER-<id>
  cron:
    image: vinfast-landing:rollback-CRON-<id>
```
Nếu migration/schema đổi, không tự rollback image nếu chưa rõ tương thích, và tuyệt đối không restore dump cũ lên database mới có thể có khách hàng phát sinh. Giữ maintenance, phân tích và xin quyết định rollback DB có đối soát dữ liệu mới. Nginx và hostname không đổi.
