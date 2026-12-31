# Kiểm tra công khai VinFast Vân Canh ngày 29/12/2026

Mốc trước thay đổi là `8a2c81887b84acdd6a64e9d42fb3472eb465e06c` theo báo cáo triển khai. Chỉ đọc trang công khai. Không truy cập máy chủ, dữ liệu khách hay hệ thống phân tích.

## Hiệu năng và thao tác

[Báo cáo PageSpeed mobile lúc 12:01 GMT+7](https://pagespeed.web.dev/analysis/https-vinfastvancanh-vn/deerfhn7p9ptt4rhvv36kj?form_factor=mobile) dùng Lighthouse 13.9.0, Moto G Power mô phỏng, Slow 4G. Hiệu năng 90, khả năng tiếp cận 97, thực hành tốt 100, SEO 100. FCP 1,1 giây, LCP 2,9 giây, TBT 20 ms, CLS 0, Speed Index 5,7 giây. API công khai báo 429, trang báo cáo Google chạy thành công. CrUX hiện No Data. Chưa kết luận Core Web Vitals ngoài thực tế hay INP. Không dùng TBT thay INP.

- **Ưu tiên cao**. Menu Ưu đãi tồn tại nhưng không có đích #uudai khi không có ưu đãi. Bản sửa lấy trạng thái từ API công khai cùng lúc với thông tin đại lý, ẩn mục ở cả menu lớn và nhỏ nếu không có dữ liệu.
- **Ưu tiên cao**. Lighthouse chỉ ra hai nút chuyển banner. Kích thước ban đầu 10 × 10 px, bản sửa giữ chấm nhỏ và mở vùng chạm lên 44 × 44 px. Ảnh LCP đầu tiên được đặt fetchPriority high, thêm sizes cho logo theo chiều cao thực. Chưa có điểm sau triển khai.
- **Ưu tiên tiếp theo**. PSI ước tính tối ưu phân phối ảnh 328 KiB, gồm ảnh xe vuông chọn 750 × 750 trong khi hiển thị khoảng 305 × 305 theo báo cáo. Kiểm tra tỉ lệ ảnh gốc và srcset trước khi đổi sizes toàn bộ danh mục, tránh làm mờ ảnh ngang. Đối chiếu HTTP/2 tại lớp TLS và CSS chặn hiển thị, lần lượt 770 và 610 ms theo mô phỏng của PSI. Các ước lượng có thể chồng lặp.
- Kiểm tra bố cục HTML và CSS công khai ở 320, 390, 412 px không thấy tràn ngang. Trên form thật đã chọn được Evo Grand Lite, ô đồng ý liên hệ ban đầu bỏ chọn. Không nhập dữ liệu khách hoặc gửi biểu mẫu. Không thấy thẻ Google Analytics trong HTML 49 trang. Cần kiểm tra mạng và consent riêng trước khi kích hoạt GA4. Bản sửa không thay đổi GA4.

## Tín hiệu tìm kiếm và trích dẫn

- [Sitemap](https://vinfastvancanh.vn/sitemap.xml) có 49 URL duy nhất. [Robots](https://vinfastvancanh.vn/robots.txt) khai báo đúng sitemap và cho phép /api/media/. HTML của cả 49 trang có index, follow, một H1, tiêu đề riêng dài 30–68 ký tự, mô tả riêng, canonical và og:url đúng khi chuẩn hóa dấu / ở gốc. 49 trang cùng mã định danh #dealer. Cả 23 Product có Offer dạng số dương, VND và cùng người bán. 24 Article có ngày khớp thẻ time và cùng nhà xuất bản. Không suy ra mức độ lập chỉ mục hay việc AI đã trích dẫn.
- Trong 275 lượt xuất hiện ảnh không có ảnh thiếu thuộc tính alt. 92 ALT rỗng thuộc nhóm nền và biểu tượng. Hai ảnh banner thông tin còn ALT rỗng vào lúc kiểm tra, cần xem đúng ảnh rồi nhập mô tả qua CMS. Ảnh trong thân bài không thiếu ALT. Hiện 24 bài dùng logo ở og:image, không có Article.image. 12 bài có ảnh trong nội dung. Chọn ảnh đại diện phù hợp từng bài, không tự gán ảnh đầu tiên.
- 14 bài có liên kết trực tiếp tới vinfastauto.com. Bốn bài không có H2/H3, gồm [bảng giá tháng 12](https://vinfastvancanh.vn/tin-tuc/bang-gia-xe-may-dien-vinfast-cap-nhat-thang-12-2026), hai bài sự kiện đổi xe 26–27/12 và một bài khai trương. Ưu tiên bảng giá, đổi tiêu đề in đậm thành H2 rõ nghĩa, phân tách giá mua pin, thuê pin, phí và thời điểm áp dụng. Kiểm tra nguồn cho các số liệu có thể thay đổi, không tự đổi ngày xuất bản.

## Phạm vi kiểm thử mã sửa

Đã chạy `node --import tsx --test tests/hero-banner-alt-render.test.ts` với hai test đạt. TypeScript và Next 16.2.9 build đạt trên fixture chứa các thành phần sửa thật, dùng dữ liệu ưu đãi giả lập và thay các thành phần phụ không liên quan. Thử Chromium cục bộ 320/390/412 px, desktop 1280 px, có/không có ưu đãi, thao tác đổi slide, đo kích thước vùng chạm và kiểm tra preload. Trước khi phát hành cần chạy lại build đầy đủ với lockfile, xác nhận header sau bật/tắt ưu đãi, kiểm tra chuyển trang và đo lại PageSpeed. Không tự triển khai.
