# IndexNow cho trang xe và bài viết

CLI Python 3.11+ dùng thư viện chuẩn, chạy độc lập trên một máy vận hành được phép. Mặc định tắt. Không thay CMS, PostgreSQL, worker hay lịch chạy. Không dùng tài khoản quản trị. Không cần dịch vụ trả phí. Mốc thiết kế 0a67916586ba233c5bb1adb08b531335e997eed0.

## Cách hoạt động

- src/server/modules/landing/lib/seo-sitemap-urls.ts chỉ chọn vehicles.isPublished và blogPosts.status published. src/app/sitemap.ts xuất updatedAt thành lastmod. CLI chỉ quan sát kết quả đã công khai sau commit, không móc vào yêu cầu lưu. Trang chủ và danh sách tin dùng để kiểm tra tính đầy đủ, không gửi.
- init lấy mốc một lần, đọc từng trang chi tiết trong sitemap, không gọi IndexNow. SQLite ngoài repo chỉ lưu URL công khai, thời điểm, băm nội dung và hạn chờ. Chạy lại init trên trạng thái đã có sẽ dừng.
- plan chỉ đọc và báo số lượng. send đối chiếu URL mới, đổi lastmod hoặc biến mất. Chỉ nhận HTTPS đúng host với slug ASCII thường thuộc /xe/ và /tin-tuc/. Không nhận truy vấn, fragment, redirect hay host khác. Kiểm tra HTML 200, canonical, H1, robots, so băm phần chính gồm liên kết và ảnh, bỏ số lượt xem và các vùng động. URL bị gỡ phải từng công khai, vắng trong sitemap và trả 404/410. Đổi slug có thể tạo hai thông báo. Nếu URL cũ chuyển hướng thì chặn lô để kiểm tra thủ công.
- Trước POST kiểm tra robots, khóa và sitemap lần hai. Thay đổi bất thường, nội dung thiếu hoặc phản hồi mâu thuẫn sẽ dừng. Một tiến trình mỗi tệp trạng thái, một POST tối đa 10 URL mỗi lượt, đợi ít nhất 5 phút sau khi nhận. Dùng duy nhất https://api.indexnow.org/indexnow. Chỉ truyền host, key, keyLocation và urlList.
- HTTP 200 hoặc 202 ghi nhận lô đã nhận. 202 vẫn chờ xác minh khóa. Không có cam kết lập chỉ mục. Lỗi không tiêu thụ thay đổi. Sau lỗi POST chờ ít nhất 1 giờ, tôn trọng Retry-After dạng số giây nếu dài hơn. Với HTTP-date, dừng lịch và kiểm tra thời điểm thủ công. Không tự lặp trong tiến trình. Nếu timeout hoặc hỏng sau khi gửi trước commit, lần sau có thể lặp lô. Không có bảo đảm exactly-once.

## Kích hoạt riêng sau khi được duyệt

1. Chạy `python3 scripts/test_indexnow_delta.py`. Kiểm thử dùng miền .invalid, HTTP giả và SQLite trong bộ nhớ.
2. Tạo khóa riêng cho IndexNow bằng `openssl rand -hex 16`. Dùng đúng 32 ký tự hex này làm INDEXNOW_KEY. Bố trí tệp tĩnh UTF-8 tại https://vinfastvancanh.vn/<key>.txt với nội dung duy nhất chính khóa, HTTP 200 text/plain không redirect. Ví dụ đặt trong public/ ở bản triển khai đã duyệt, kiểm tra tệp thực tế sau đóng gói. Đây là khóa công khai để chứng minh quyền kiểm soát host. Tuyệt đối không tái sử dụng token nội bộ.
3. Dùng thư mục bền vững riêng quyền 0700, ngoài webroot và repo, chỉ tài khoản chạy CLI có quyền ghi. Đặt INDEXNOW_STATE là đường dẫn tuyệt đối đến tệp SQLite mới tại đó. Dùng cùng đường dẫn cho mọi lần chạy. Chỉ khởi tạo khi sitemap và website hoạt động bình thường.

```sh
export INDEXNOW_STATE=/var/lib/vancanh-indexnow/state.sqlite
python3 scripts/indexnow_delta.py init
python3 scripts/indexnow_delta.py plan
```

4. Sau một thay đổi công khai hợp lệ đã duyệt, kiểm tra plan. Khi có quyền gửi thật, đặt INDEXNOW_KEY trong môi trường vận hành và chạy `INDEXNOW_ENABLED=1 python3 scripts/indexnow_delta.py send`. Lên lịch bằng cron của hệ thống hiện có, cách nhau 10 phút, dùng đường dẫn tuyệt đối và cùng môi trường. Không chạy trong CI. Không gọi thêm endpoint Bing. Kiểm tra mã HTTP và báo cáo IndexNow ở Bing Webmaster Tools. Mã thoát 0 là đã xong hoặc không có thay đổi, 2 là dừng hoặc đang chờ. Để tắt, bỏ lịch và gỡ INDEXNOW_ENABLED, giữ trạng thái.
5. Nếu mất trạng thái, khởi tạo lại chỉ sau khi kiểm tra. Mốc mới bỏ qua thay đổi trước mốc. Không sửa SQLite để ép gửi cả sitemap. Kiểm tra thủ công nếu trên 10 URL biến mất hoặc số ứng viên vượt mức lớn hơn giữa 20 và một nửa tập cũ.

## Giới hạn

Cần lastmod thay đổi cho URL hiện có. Thay đổi ngoài CMS, chỉnh dữ liệu phụ không cập nhật updatedAt, thay đổi rồi hoàn tác giữa hai lượt hoặc thay đổi ở vùng bị loại có thể bị bỏ qua. Bộ lọc băm không đánh giá mức độ quan trọng về ngữ nghĩa. Kiểm tra trên HTML máy chủ, không chạy JavaScript. Sau khi nâng cấp giao diện, kiểm tra lại cấu trúc và chính sách robots trước khi bật. Một trang lỗi có thể chặn cả lô. Theo dõi mã thoát và xử lý nguyên nhân trước khi tiếp tục. Không đổi quyền crawler. Không có thao tác ghi CMS.

[Đặc tả IndexNow](https://www.indexnow.org/documentation) · [FAQ và giới hạn](https://www.indexnow.org/faq) · [Hướng dẫn Bing](https://www.bing.com/indexnow/getstarted)
