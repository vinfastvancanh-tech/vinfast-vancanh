# Từ trang xe đến hướng dẫn tại đại lý

Bản gốc `2327e2ccc9afe022644b5bc331089b518102e2d0`. Phạm vi chỉ gồm đường dẫn tới bài có sẵn. Không sửa nội dung, schema, cấu hình đo lường, dữ liệu xe hoặc sitemap.

## Bằng chứng công khai

Đọc mới sitemap và HTML bằng GET, yêu cầu xác thực lại cache. Có 61 trang gồm trang chủ, danh sách tin, 23 xe và 36 bài. Cả 61 trang đều đến được từ trang chủ bằng liên kết HTML. Danh sách tin chỉ hiện 24 bài nhưng có đủ ba bài dưới đây. Trên 23 trang xe, các liên kết nội bộ khác trang chỉ dẫn về trang chủ và các phần của trang chủ.

| Nhu cầu | Bài có sẵn | Bằng chứng địa phương trong bài | Số trang khác trỏ tới trước → sau |
| --- | --- | --- | --- |
| Mua xe | [Địa chỉ đại lý 3S](https://vinfastvancanh.vn/tin-tuc/mua-xe-may-dien-vinfast-tai-van-canh-hoai-duc-ha-noi-den-dai-ly-3s-o-dau) | Sơn Đồng, Hoài Đức, Tây Mỗ, Xuân Phương | 5 → 28 |
| Lái thử | [Lái thử tại Vân Canh](https://vinfastvancanh.vn/tin-tuc/lai-thu-xe-may-dien-vinfast-tai-van-canh-ha-noi) | Sơn Đồng, Hoài Đức, hỏi đáp từ Xuân Phương và Tây Mỗ | 14 → 37 |
| Bảo dưỡng | [Khi nào nên đến đại lý 3S](https://vinfastvancanh.vn/tin-tuc/bao-duong-xe-may-dien-vinfast-tai-ha-noi-khi-nao-nen-den-dai-ly-3s) | Sơn Đồng và Hoài Đức. Không nêu Tây Mỗ hoặc Xuân Phương | 6 → 29 |

Bài mua lần đầu trước khi đặt cọc cũng nhắc cả bốn khu vực. Bài đi 30–50 km/ngày nhắc Xuân Phương. Không suy ra có chi nhánh, dịch vụ tại nhà hay thời gian di chuyển ở các nơi được nhắc.

## Cách đo và giới hạn

- Lập đồ thị có hướng từ `a[href]` nội bộ giữa các URL sitemap, bỏ fragment, query, liên kết trùng và tự trỏ. Đếm số trang nguồn riêng biệt và số cạnh ngắn nhất theo chiều liên kết. Không tính thao tác mở menu, cuộn hay nút chỉ chạy JavaScript.
- Trước sửa, cả 69 cặp xe – hướng dẫn đều cần 3 bước qua trang chủ và danh sách tin hoặc bài khác. Sau khi thêm các liên kết kết xuất phía máy chủ vào đồ thị gốc, cả 69 cặp cần 1 bước. Đây là kết quả mô phỏng trên bản thử, chưa đo thay đổi xếp hạng, trích dẫn AI hay chuyển đổi.
- Giữ tiêu đề từ CMS, chỉ cho phép ba slug đã xác nhận. Mỗi lượt kết xuất trang xe thêm một truy vấn theo chỉ mục slug duy nhất, chỉ đọc slug và tiêu đề của bài đang xuất bản. Không tải trước các trang đích. Nếu truy vấn lỗi, vẫn hiển thị trang xe và form. Khi CMS đổi slug cần đối chiếu lại danh sách.
- Chạy `node --import tsx --test tests/vehicle-dealer-guides.test.ts` được 2/2. TypeScript đạt trong phạm vi thành phần mới, repository và bài test. Đã chạy riêng hàm trang xe với 23 slug, PostgreSQL nhúng PGlite và dữ liệu mẫu. Dùng truy vấn Drizzle thật, mô phỏng nguồn xe và thành phần ngoài phạm vi. Đã kiểm tra bài nháp, bài bị xóa, bài khác, danh sách trống và lỗi truy vấn.
- Trên Chromium 390 và 1280 px, thử trực tiếp bằng thao tác chạm ở cuối trang Evo. Dùng bản sao HTML/CSS công khai đã lược bỏ script và ảnh, chèn đúng HTML từ bản thử sau phần đăng ký. Chặn mạng ngoài, tắt JavaScript. Cả 6/6 lần chạm mở đúng đường dẫn và H1 bài gốc. Không gửi form. Đây là bước kiểm tra ban đầu. Xem kết quả chạy đầy đủ trên staging bên dưới.

## Kiểm tra bổ sung trên nền 5f169b4

### Chi phí truy vấn và tính mới

- Trang xe dùng `force-dynamic`. Không đưa tiêu đề hướng dẫn vào Redis hay phản hồi API xe có cache. Truy vấn có điều kiện `status = 'published'` và ba slug cố định, chỉ lấy `slug`, `title`. Liên kết dùng tiêu đề CMS và tắt prefetch.
- Trên PostgreSQL 19 cô lập, `EXPLAIN (ANALYZE, BUFFERS)` trả đúng ba dòng. Bảng 36 bài mẫu dùng quét tuần tự. Bảng tạm cùng cấu trúc với 10.036 dòng dùng quét chỉ mục B-tree duy nhất trên slug. Đã có `blog_posts_slug_unique`, chưa có lý do tạo chỉ mục khác.
- Catch trong bản trước chỉ xử lý lỗi sau khi truy vấn kết thúc. Lần này mỗi worker chỉ chia sẻ lần đọc đang chạy cho cùng ba slug. Khi truy vấn kết thúc, xóa tham chiếu và đọc lại ở yêu cầu tiếp theo. Không giữ kết quả theo TTL. Yêu cầu trùng thời điểm dùng chung ảnh chụp dữ liệu của câu SQL.
- Sau 250 ms chờ phần hướng dẫn, trả danh sách rỗng. Đây là giới hạn chờ kết xuất phần tùy chọn. Truy vấn PostgreSQL có thể vẫn chạy. Trong lúc đó các yêu cầu tiếp theo bỏ qua hướng dẫn, tránh chồng thêm truy vấn. Nếu DB không bao giờ trả lời, phần này có thể vắng mặt trên worker đó cho tới khi kết nối phục hồi hoặc worker được khởi động lại. Truy vấn xe chính và cấu hình pool không thay đổi.
- Kiểm thử 23 lời gọi đồng thời trong một tiến trình dùng một lần đọc. Với 23 yêu cầu tuần tự vẫn có 23 lần đọc khi DB bình thường. Không suy ra hiệu năng của VPS từ thời gian trên máy thử.

### Chạy lại không dùng Actions

Chạy trong bản sao cô lập có sẵn Node 20, pnpm 9.15.0 và PostgreSQL cục bộ. Chỉ đặt URL DB thử, địa chỉ ứng dụng loopback, khóa tạm, tắt Redis, GA4 và công khai tồn kho. Không dùng tệp môi trường thật.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm exec tsc --noEmit
python3 -m unittest discover -s tests
python3 scripts/test_indexnow_delta.py
python3 scripts/geo-release-gate.py --selftest
python3 tests/nginx-public-headers.py
pnpm build
```

`pnpm test` tự tìm các tệp `tests/*.test.ts` và `tests/*.test.mjs` trên Linux, gồm kiểm thử HTML và kiểm thử truy vấn chậm. Nếu một pipeline ngoài repo vẫn chạy danh sách tên cố định, thay bước Node của pipeline đó bằng `pnpm test`. Kiểm thử Nginx cần Nginx và OpenSSL cục bộ.

### Kết quả trên cloud

- Cài đặt frozen thành công trên Node 20.20.2. `pnpm build` thành công với Next 16.2.9 Turbopack. Có cảnh báo về middleware và phạm vi truy vết tệp từ đường dẫn media. TypeScript toàn dự án đạt, ESLint đạt trên ba tệp TypeScript sửa trong lượt này.
- 85/85 test Node trên bản gốc, 87/87 sau sửa, không bỏ qua test nào trong lệnh `pnpm test`. Python đạt 23 test phát hiện tự động, 8 test IndexNow dùng fixture, 1 test Nginx TLS và tự kiểm tra GEO. Không gọi dịch vụ lập chỉ mục, chạy Actions, gửi lead hay bật đo lường. Các kịch bản E2E riêng yêu cầu thẻ giả hoặc dữ liệu lead không nằm trong lệnh này.
- Staging chạy `next start` trên loopback với PostgreSQL 19 và fixture chỉ dùng slug, tiêu đề công khai cùng trường mẫu. Kiểm tra HTML của 23 trang xe được 69/69 liên kết đúng. Ba bài đích trả HTTP 200 và H1 khớp. Chromium 390 px bật JavaScript, chặn mạng ngoài, chạm 3/3 liên kết từ trang Evo tới đúng URL và tiêu đề.
- Chuyển bài lái thử sang nháp trên DB thử làm mất liên kết ở yêu cầu kế tiếp, xuất bản lại thì liên kết xuất hiện ngay. Khi giữ khóa độc quyền trên bảng bài viết, ba trang xe đồng thời vẫn trả 200, có form, không hiện liên kết và chỉ có một truy vấn chờ khóa. Cả nhóm phản hồi sau 948 ms trên máy thử. Mở khóa xong, liên kết trở lại. Không đo trên VPS hoặc chỉnh CMS thật.
