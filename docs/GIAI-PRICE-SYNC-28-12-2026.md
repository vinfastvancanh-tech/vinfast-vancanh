# Đồng bộ bảng giá công khai

## Làm thế nào
1. Xuất bản bảng giá công khai từ file Excel nguồn bằng lệnh:
   ```
   python scripts/export-public-prices.py "Bảng giá xe VinFast Vân Canh.xlsm" --as-of 2026-12-28 --out public-prices.json
   ```
   Cần Python và openpyxl. Không chạy macro; chỉ đọc cột C:G trong sheet Bảng giá xe, kiểm tra tiêu đề và tên hình thức pin. `--as-of` là ngày đối chiếu bảng giá, không tự coi là ngày hiệu lực chính sách hãng. Mã xe mới hoặc trùng dòng khiến xuất dừng để đối chiếu.
2. Sau khi deploy bản này, vào Admin → Xe trưng bày → **Đồng bộ bảng giá**, chọn JSON (không tải XLSM nội bộ). Xem trước giá kèm pin/thuê pin hiện tại → giá mới và phí làm biển số. Chỉ admin đã đăng nhập dùng được.
3. Mẫu mã ẩn, không tồn tại, giá lỗi, trùng mã hoặc file có cột nội bộ khiến kiểm tra không cho cập nhật. Xác nhận checkbox và nút cập nhật chỉ khi các giá đúng. Nếu danh mục bị sửa giữa xem trước và áp dụng, hệ thống khóa bản ghi trong giao dịch, đối chiếu lại hash, từ chối toàn bộ thay đổi và yêu cầu xem trước lại.
4. Chỉ cập nhật giá kèm/thuê pin của mã có trong file, không tạo/xóa xe hoặc tự chỉnh tồn kho; lưu log quản trị và làm mới cache. Không tự suy ra giá cho mẫu không trong bảng (Evo Lite Neo, Vero X). Phương án thuê pin không có trong file được biểu diễn null; cần xem trước nếu bảng nguồn thay đổi.
5. Mẫu snapshot ngày 28/12/2026: `data/public-vehicle-prices-2026-12-28.json`. 21 mã (Amio và Amio S tách 2), 7 phương án thuê pin, phí làm biển số Sadie/Rasad chưa xác nhận: null (không phải 0). Không chứa giá nhập, chiết khấu, số hóa đơn, thông tin khách hàng. 
6. Phí biển số và tổng lăn bánh chưa được ghi vào cấu trúc DB đang dùng; chúng hiển thị để đối chiếu, cần cập nhật bài bảng giá CMS theo snapshot đã duyệt. Không nhét phí vào ghi chú kỹ thuật hoặc tự tạo tồn kho. Đây là đồng bộ giá có duyệt trước, chưa phải cron lấy tự động từ Google Sheets. Để chạy tự động từ Drive cần luồng lấy file đúng quyền, nhật ký đối chiếu và cơ chế duyệt khi giá/tồn kho thay đổi.

## Kiểm thử
- `node --import tsx --test tests/price-sync.test.ts`: mẫu 21 xe, schema công khai nghiêm ngặt, chặn mã thiếu/mã ẩn/trùng và thay đổi đúng đơn vị VND.
- `node --experimental-strip-types --test tests/article-links.test.mjs`: liên kết bài viết theo mẫu xe đã công khai, không gán nhầm dòng Evo chung, bảo toàn URL ngoài miền đại lý.
- Cấu hình này không thêm migration. Chưa thực hiện import hoặc cập nhật dữ liệu trên production. Kiểm thử admin đăng nhập và dữ liệu staging trước khi áp dụng.
- Kết quả 28/12: exporter tạo lại đúng 21 dòng mẫu, đối chiếu dữ liệu catalogue public cùng ngày: 21/21 khớp, không có thay đổi giá cần áp dụng. Unit test đồng bộ 4/4, article links 4/4, ESLint phần sửa không lỗi, build Next production PASS. Kiểm thử giao dịch trên DB PostgreSQL-compatible riêng: một cập nhật giả được lưu đúng, một log quản trị, mã ẩn và preview cũ/replay bị chặn. Cache refresh ngoài Next request context được báo chưa xác minh; chưa test Redis/refresh production. HTTP thử nghiệm: API xem trước không đăng nhập trả 401; bài Feliz II/Feliz 2027 render đúng hai link xe, HTTP nội bộ chuẩn HTTPS. Không ghi dữ liệu production.
