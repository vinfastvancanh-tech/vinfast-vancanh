# Ảnh bìa tin tức và ảnh chia sẻ

Mốc gốc `c706da2b2391d3e50e6bc63a3b87f50fd71a3bcf`. Trước bản sửa, kiểm tra HTML 24 URL bài viết trong sitemap công khai cho thấy cả OG và Twitter đều dùng `/assets/logo-vinvc.png` (PNG 1024 × 200, 94.756 byte). Biểu mẫu cũ luôn gửi `coverImageSrc: null`.

## Dành cho biên tập viên

1. Vào Quản trị → Bài viết, mở bài cần chỉnh hoặc tạo bản nháp. Đối chiếu với nhóm đang soạn bài để tránh sửa cùng lúc.
2. Ở **Ảnh bìa và ảnh chia sẻ**, chọn ảnh thật có quyền sử dụng, phù hợp chính xác với bài và mẫu xe. Ưu tiên 1200 × 630 px hoặc lớn hơn cùng tỷ lệ. Tránh biển số, người chưa cho phép sử dụng hình ảnh và thông tin khách hàng. Không tự chọn ảnh đầu bài hoặc lấy ảnh từ liên kết tạm.
3. Tải JPG, PNG hoặc WebP tối đa 10 MB. Xem bản JPEG 1200 × 630 do trình duyệt tạo. Ảnh khác tỷ lệ sẽ có lề trắng, ảnh nhỏ không phóng lớn. Nếu lề quá nhiều, chọn bản gốc phù hợp hơn. Kiểm tra tránh lặp hình đầu tiên trong thân bài.
4. Nhập ALT ngắn gọn theo hình thực tế, tối đa 200 ký tự. Thay ảnh phải nhập lại mô tả. Chọn **Lưu bài viết**, mở lại và kiểm tra. **Gỡ ảnh bìa** rồi lưu sẽ trở về ảnh chia sẻ mặc định.
5. Khi chưa có bìa, bài không tự chèn ảnh vào nội dung. OG và Twitter dùng PNG 1200 × 630 ở `/assets/article-share.png`, dựng lúc build bằng logo chính thức trên nền trắng với màu đường viền hiện có. Giữ nguyên logo nhà xuất bản trong JSON-LD. Ảnh mặc định không được coi là ảnh thật của bài.

## Lưu trữ và khả năng tương thích

- Dùng trường text `blog_posts.cover_image_src` và loại tải lên `blog_cover` có sẵn. Không thêm cột, sửa quyền, sửa dữ liệu cũ hoặc chạy migration. Trường chứa URL ảnh kèm đoạn `#vf-alt-v1=<ALT đã mã hóa>`. Không ghép thông tin vào nội dung, thẻ hoặc chuỗi truy vấn của URL. ALT là thông tin công khai.
- Bộ đọc tách URL và ALT trước khi đăng ký ảnh, trả dữ liệu công khai, dựng thẻ mạng xã hội và JSON-LD. Khi chuyển tệp từ thư mục tạm, chỉ thay phần đường dẫn và giữ ALT. Public API trả `coverImage` và `coverImageAlt`. Đường dẫn cũ không có ALT vẫn đọc được, không tự gán mô tả. Bản ghi mới dùng URL media nội bộ của mục bìa. Tích hợp ghi trực tiếp API cần tuân theo định dạng này hoặc bỏ trường khi không đổi ảnh.
- Khi chỉ thay ảnh hoặc ALT, biểu mẫu gửi PATCH riêng trường bìa. Khi sửa chữ mà không đổi ảnh, biểu mẫu bỏ qua trường bìa. Chỉ bỏ qua đoạn trống cuối do trình soạn thảo tự thêm lúc so sánh, không cắt nội dung đã lưu.
- Sau khi duyệt triển khai, xác nhận đường dẫn PNG thực sự trả HTTP 200 và đúng Content-Type qua proxy. Kiểm tra lại tiêu đề, canonical, ngày đăng, `og:image`, `og:image:alt`, `twitter:image`, `twitter:image:alt` và `Article.image` trên một bài có ảnh thật. Trình thu thập mạng xã hội có thể lưu bản cũ. Không có thao tác làm mới bộ nhớ đệm bên thứ ba trong lần kiểm tra này.
- Nếu cần hoàn tác, quay lại mã ở mốc gốc. Ngừng lưu bài bằng biểu mẫu cũ khi có ảnh thật vì biểu mẫu đó gửi null. Giữ lại ảnh và URL có ALT để có thể phục hồi. Không cần hạ phiên bản CSDL.

## Kiểm thử cô lập

- Cài phụ thuộc bằng pnpm 9.15.0 với khóa cố định, bỏ qua lifecycle scripts. Dùng mã nguồn ứng dụng, tệp cấu hình, bộ kiểm thử và dữ liệu giá công khai tại mốc gốc qua GitHub. Dùng đúng logo đã đối chiếu Git blob. Không sao chép toàn bộ tài nguyên tĩnh ngoài phạm vi này.
- `node --import tsx --test tests/*.test.ts tests/*.test.mjs` đạt 55/55. TypeScript và Next 16.2.9 build thành công. ESLint trên các tệp đổi có một cảnh báo sẵn có ở React Hook Form `watch()`. Next cảnh báo về middleware và truy vết đường dẫn media hiện có.
- PostgreSQL và Redis chỉ nghe trên loopback. Dùng dữ liệu tổng hợp và tài khoản thử vai trò editor. Yêu cầu tải lên chưa đăng nhập trả 401. Trong Chromium rộng 390 px, mở màn hình sửa bài đã xuất bản, tải ảnh, thử lưu khi thiếu ALT, nhập ALT tiếng Việt, lưu, mở lại, sửa ALT, thay và gỡ ảnh. Kiểm tra riêng PATCH chỉ gửi trường bìa và đối chiếu sau lưu với dữ liệu gốc gồm HTML, slug, ngày đăng, trạng thái, nhãn, liên kết, tiêu đề và tóm tắt. Tạo bài nháp mới có bìa, kiểm tra ngày đăng vẫn trống và ảnh giữ nguyên sau lần chỉ sửa mô tả.
- Đã kiểm tra trang đọc bài bằng trình duyệt qua URL thật của bản chạy cục bộ. Đối chiếu canonical, ngày trong JSON-LD, logo nhà xuất bản, ALT, URL tuyệt đối, ảnh JPEG đã chuyển khỏi vùng tạm và PNG mặc định 64.943 byte. Cả hai giải mã thành 1200 × 630 px.
- Mô phỏng Twitterbot và facebookexternalhit trên máy cloud, kiểm tra cả hai thẻ ảnh trong HTML `<head>` khi có và chưa có bìa. Chưa kiểm tra cache hoặc bản xem trước do chính mạng xã hội dựng. Chưa triển khai, không thay dữ liệu CMS thật.
