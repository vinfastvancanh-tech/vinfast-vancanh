# Bổ sung mã bưu chính cho dữ liệu nhận diện đại lý

- Địa chỉ public đã xác minh ngày 29/12: 58–60 đường 422B, xã Sơn Đồng, Hà Nội (Vân Canh, Hoài Đức cũ; đối diện chợ Vân Canh). Schema hiện chỉ có streetAddress và addressCountry.
- Mã bưu chính xã Sơn Đồng là 13224 theo Quyết định 2334/QĐ-BKHCN ngày 24/8/2025, [trang văn bản chính thức](https://mst.gov.vn/van-ban-phap-luat/25175.htm), [phụ lục trang 35](https://mic.mediacdn.vn/document/2025/8/27/danh-muc-ma-buu-chinh-quoc-gia-cho-doi-tuong-la-phuong-xa-va-don-vi-hanh-chinh-tuong-duong-1756261572483234512520.pdf#page=35).
- Tách trường PostalAddress chuẩn: streetAddress 58–60 đường 422B, xã Sơn Đồng; addressLocality Hà Nội; postalCode 13224; addressCountry VN. Chỉ bổ sung với địa chỉ CMS khớp chính xác, nếu thay đổi/không xác định thì giữ nguyên nội dung và không suy đoán mã. Không sửa CMS/GBP, không đổi iframe/map, không thêm tọa độ hoặc rating chưa kiểm chứng.
- 8/8 test logic helper+schema đạt bằng Node 24 (chỉ điều chỉnh import resolution trong bản chạy cục bộ). Chưa build/SSR/triển khai production. Gộp cùng các cải tiến GEO tiếp theo để tránh build lặp tốn tài nguyên.
