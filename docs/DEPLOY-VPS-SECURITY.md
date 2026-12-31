# VPS / production — bảo mật (làm khi deploy)

Checklist này **không** thay `.env` tự động — cấu hình trên server khi setup.

## Secrets (bắt buộc random, không dùng default dev)

```bash
# Ví dụ tạo secret
openssl rand -hex 32
```

| Biến | Ghi chú |
|------|--------|
| `BETTER_AUTH_SECRET` | ≥ 32 byte random |
| `LANDING_API_KEY` | Random dài; tách dev/prod |
| `IP_HASH_PEPPER` | Random; dùng hash IP form liên hệ |

Sau khi `pnpm db:seed-admin` xong:

```env
ALLOW_PUBLIC_SIGNUP=false
```

## Nginx / proxy

- Terminate HTTPS tại nginx; app listen HTTP nội bộ.
- Chỉ thử HSTS trên máy chủ HTTPS của tên miền chính theo hướng dẫn bên dưới. Không áp dụng cho tên miền con và không yêu cầu preload.
- **`X-Forwarded-For` / `X-Real-IP`**: chỉ tin header từ **nginx**, strip header do client gửi thẳng vào app. Cấu hình:

```nginx
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header Host $host;
```

- Đặt `APP_URL` / `BETTER_AUTH_URL` = URL HTTPS domain chính.

## Header app (đã có trong `next.config.ts`)

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`

## Thử header trên HTTPS của vinfastvancanh.vn

[Đoạn cấu hình Nginx](../deploy/nginx/public-https-headers.snippet) cần được bật riêng. Triển khai mã ứng dụng không tự kích hoạt. HSTS 300 giây chỉ là bước thử ngắn, được gia hạn trên mỗi phản hồi HTTPS. Trình duyệt đã nhận chính sách sẽ buộc HTTPS ngay cả khi chứng thư gặp lỗi. Chính sách quyền chỉ chặn camera và micro. Chức năng gọi điện dùng liên kết `tel:`, Maps vẫn có thể hiển thị toàn màn hình. Không hạn chế vị trí, script, iframe hay hành động gửi form.

1. Chạy `python3 tests/nginx-public-headers.py -v` với OpenSSL và Nginx cục bộ. Có thể chỉ định `NGINX_BIN` bằng đường dẫn tuyệt đối. Test dùng TLS tạm và dữ liệu giả trên loopback.
2. Trước khi duyệt áp dụng, kiểm tra trực tiếp chuỗi chứng thư công khai, thời hạn và cơ chế gia hạn ở nơi kết thúc TLS. Kiểm tra HTTP chuyển đúng đường dẫn sang HTTPS và HTTPS trả 200 tại `/`, `/xe/evo`, `/tin-tuc`, `/api/health`, `/robots.txt`, `/sitemap.xml`. Nếu chỉ nhìn thấy chứng thư proxy, hoãn bật đến khi xác minh độc lập.
3. Kiểm tra cấu hình hiệu lực tại chỗ. Chỉ dùng trong khối `server` riêng cho `vinfastvancanh.vn` chỉ nghe HTTPS, không dùng cho HTTP, admin, www hoặc máy chủ mặc định. Nếu HTTP và HTTPS chung khối thì dừng. Giữ cấu hình Certbot hiện có. Không chép đè bằng `vinfast.conf` hay chạy lại script cấp SSL. Nếu upstream hoặc CDN đã cấp một trong hai header thì phải xử lý trùng lặp trước.
4. Kiểm tra `add_header` ở cả `http`, `server` và từng `location`. Theo mặc định, thêm `add_header` ở cấp con có thể làm mất mọi header kế thừa từ cấp cha. Dừng nếu chưa bảo toàn được chính sách hiện hữu. Sao lưu cấu hình đang dùng. Sau phê duyệt, đặt tệp tại `/etc/nginx/snippets/public-https-headers.snippet` và thêm đúng một dòng `include /etc/nginx/snippets/public-https-headers.snippet;` trong khối đã xác minh.
5. Chỉ reload sau khi `nginx -t` đạt. Kiểm lại GET cả sáu đường dẫn từ bên ngoài, gồm phản hồi cache và lỗi giả lập trên staging. HTTPS phải có đúng một bản mỗi header, giữ ba header của Next. HTTP không có HSTS. Kiểm tra Maps, các nút liên hệ và trạng thái đồng ý đo lường. Không gửi form thật.
6. Khi cần hoàn tác, giữ TLS hợp lệ, đặt HSTS thành `max-age=0` và bỏ dòng Permissions-Policy. Kiểm tra cú pháp, reload và xác minh phản hồi HTTPS. Trình duyệt cần nhận giá trị 0 hoặc đợi hết 300 giây kể từ phản hồi cũ cuối cùng. Sau khi hết hạn, khôi phục cấu hình đã sao lưu, kiểm tra lại và reload.

Chưa thêm CSP. Cần kiểm tra script nội tuyến của Next, Maps, GA4 sau đồng ý và form trước khi thực thi. Hiện chưa có nơi nhận báo cáo nội bộ đã duyệt. Không cấu hình gửi báo cáo ra dịch vụ ngoài.

## Hai hostname (VinFast Vân Canh)

| Host | Env |
|------|-----|
| `https://vinfastvancanh.vn` | `SEO_CANONICAL_URL`, `APP_URL` |
| `https://admin.vinfastvancanh.vn` | `ADMIN_PUBLIC_HOST`, `BETTER_AUTH_URL` |

Chi tiết SEO + nginx: [seo/CONFIG.md](./seo/CONFIG.md).

## Khuyến nghị tiếp theo

- Rate limit đăng nhập (better-auth plugin hoặc nginx `limit_req`).
- Cloudflare Turnstile trên form liên hệ.
- Backup Postgres + monitor `CONTACT_RATE_LIMIT` khi DB chậm.

Chi tiết API/key: [SECURITY.md](./SECURITY.md).