# Bảo vệ đường dẫn bài viết khi sửa CMS

## Hiện trạng
- Lúc 15h22 ngày 29/12/2026 một URL bài Feliz bị thay đổi sau khi lưu phân loại; URL gốc đã khôi phục và kiểm tra 49/49 sitemap HTTP 200.
- Chưa tái hiện nguyên nhân: form ở bản dc7177fb không gửi slug khi cập nhật, service không gọi slugify khi cập nhật, kiểm tra trigger cơ sở dữ liệu không có trigger tùy chỉnh. Không kết luận lỗi gốc đã được tìm ra.

## Biện pháp phòng ngừa
- Mọi cập nhật thông thường ở repository giữ nguyên slug (kể cả sửa tiêu đề, phân loại, ảnh bìa, lưu nháp, đăng lại). Tạo bài mới không bị ảnh hưởng.
- Nếu cần đổi URL có chủ đích trong tương lai, cần chức năng chuyển URL riêng có redirect và kiểm tra canonical/sitemap.
- Không sửa dữ liệu, migration, giao diện, cấu hình VPS, Google/Bing hoặc thay đổi nhánh main.

## Kiểm thử
- 6 kiểm thử logic bảo toàn slug + 6 kiểm thử bảo toàn ngày đăng hiện có: 12/12 đạt trên Node 24, kiểm tra helper cô lập. Chưa chạy build toàn repo, kiểm thử tích hợp API/CMS/PostgreSQL.
- Trước phát hành: tạo DB staging riêng, tài khoản/fixture giả; không sao chép dữ liệu khách hàng. Tạo bài với slug khác tiêu đề rồi thử PATCH tiêu đề, phân loại, excerpt, body, cover, slug cố ý sai, draft/republish; kiểm tra bản ghi, datePublished, URL hợp lệ/canonical/sitemap, tạo bài mới. Kiểm thử trình duyệt theo đúng luồng CMS; sau đó kiểm build chính xác commit, sao lưu và kiểm tra 49 URL trước/sau (không thay đổi bài thật để thử nghiệm).
- Chưa phát hành. Chưa chứng minh lỗi gốc được khắc phục, chỉ làm thêm hàng rào bảo vệ.
