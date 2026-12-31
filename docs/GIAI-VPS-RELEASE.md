# Triển khai VinFast Vân Canh — bản Giai
Mã đã chuẩn bị trong kho GitHub riêng fanstung/vinfast-landing; website thật chỉ thay đổi khi quản trị triển khai trên VPS. Không gửi mật khẩu, khóa riêng, file .env hoặc bản sao dữ liệu lên GitHub/chat.

## Trước khi triển khai
- Quản trị viên xác nhận VPS đang chạy đúng website, mã hiện hành ở /opt/vinfast-landing, tài khoản triển khai có quyền Docker/Git; Docker Compose >= 2.24.4, Python 3, flock.
- Cấp quyền đọc kho mới cho tài khoản triển khai (deploy key chỉ đọc hoặc cơ chế chính thức sẵn có). Xác minh SSH host key; không dán khóa cá nhân hay token vào URL.
- Xác nhận không có một đợt triển khai khác đang chạy; chọn thời gian phù hợp. Kiểm tra thay đổi hiện có và các secrets/URL trong .env trên VPS; không ghi đè file .env.
- Xác nhận chính xác SHA từ GitHub. Không đổi remote gốc một cách mù quáng.

## Lệnh do quản trị viên thực hiện tại VPS
```bash
cd /opt/vinfast-landing
# Nếu remote này chưa tồn tại:
git remote add giai-release git@github.com:fanstung/vinfast-landing.git
git fetch --no-tags giai-release main
# Điền SHA đã đối chiếu trên GitHub vào SHA:
SHA='<40-ký-tự-SHA-đã-xác-nhận>'
test "$(git rev-parse FETCH_HEAD)" = "$SHA" || exit 1
release=$(mktemp)
git show "$SHA":deploy/scripts/vps-release-giai.sh > "$release"
bash "$release" --check "$SHA"
# Chỉ sau khi khâu kiểm tra đạt và được phép triển khai:
bash "$release" --apply "$SHA"
rm -f "$release"
```
--check không đổi container, chỉ tải Git objects và kiểm tra cấu hình mục tiêu; không in secrets. --apply bảo toàn .env và volumes, sao lưu PostgreSQL, kiểm tra danh mục bản sao lưu, giữ tag ảnh cũ để rollback, build rồi cập nhật app/worker và cron nếu đang chạy. Không chạy down -v, không seed lại. Nếu có lỗi, dừng kiểm tra log; không tự restore DB đè lên dữ liệu mới. Giữ bản sao lưu trên máy chủ với quyền hạn chế.

## Xác minh sau triển khai
- /api/health, /robots.txt, /sitemap.xml: HTTPS đúng domain, không localhost, các trang xe/bài viết có canonical đúng; kiểm tra Google verification HTML.
- Thử URL xe cũ và www (www cần DNS + SSL chứng chỉ hợp lệ; xem deploy/nginx/www-redirect.conf.example; kiểm tra nginx -t trước khi reload). Không tự thay cấu hình DNS/SSL đang hoạt động.
- Kiểm tra đăng nhập quản trị, báo giá, biểu mẫu và các luồng đã có trong staging; không tạo khách hàng giả trên production. Sau đăng nhập Search Console đúng property, xác minh file và gửi sitemap. Đánh giá PageSpeed, không bảo đảm thứ hạng tìm kiếm.
- GA4 vẫn tắt mặc định. Chỉ bật khi có ID thật và cấu hình được duyệt theo GIAI-GA4-CONSENT.md. Hai biến build args được Compose truyền từ .env. Không cần bật GTM song song.
