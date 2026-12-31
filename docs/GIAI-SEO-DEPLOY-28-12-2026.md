# VinFast Vân Canh – Bản sửa SEO/AEO/GEO 28/12/2026

## Phạm vi và hiện trạng
Bản vá trên bản sao của mã nguồn `vinfast-landing-main` ngày 27/12/2026. Chưa deploy lên website thật; không thay đổi dữ liệu DB, nội dung CMS, cấu hình DNS/CDN, quyền hoặc tài khoản. Không đưa file .env, mật khẩu, DB hoặc node_modules vào gói vá. Giữ nguyên giá trị CMS đã cập nhật trên website thật.

### Các thay đổi
1. SEO canonical mặc định đúng https://vinfastvancanh.vn thay vì APP_URL nội bộ localhost; robots và sitemap sinh động tại thời điểm gọi. Sitemap lấy bản ghi xe/bài viết đã xuất bản, bỏ bản nháp/xe ẩn; lỗi DB không trả sitemap thiếu danh mục. Cho phép crawler đọc ảnh công khai /api/media/, tiếp tục chặn admin/login/API khác.
2. Trang chủ có link HTML trực tiếp đến tất cả xe đã công khai; 12 card chính giữ kích thước và tìm kiếm, phần còn lại có danh sách link thật, mở thêm card nếu cần. Giữ nút xem nhanh và tư vấn. Hình ảnh có sizes theo viewport. Không chuyển hướng tới trang giả.
3. Form tư vấn: dùng ID tự sinh khớp nhãn với combobox, aria-label, ID mô tả có thật; autocomplete, điện thoại hỗ trợ +84, checkbox đồng ý chưa tích sẵn, xử lý server action chỉ nhận đồng ý rõ ràng, lưu mục đích/thời điểm đồng ý vào metadata hiện có. Public API có khóa của tích hợp cũ vẫn tương thích; khi có tích hợp ngoài phải nâng cấp yêu cầu consent.
4. Product JSON-LD: giá VND dạng số, không tự ghi InStock khi chưa có tồn kho xác minh. Escape ký tự '<'. Giá kèm pin/thuê pin tách rõ, báo phí đăng ký/tồn kho liên hệ. Tiêu đề và metadata ngắn hơn; hiển thị ghi chú thông số và nguồn.
5. Sửa nhãn loại pin (trước đây 23/23 cùng ghi Xe đổi pin). Đặc biệt Evo Lite Neo là ắc quy 12V, không áp dụng 6 năm/8 năm pin LFP: xe 3 năm và ắc quy 1 năm; bản sửa dựa trên FAQ chính hãng và chính sách bảo hành chi tiết; trang quảng cáo sản phẩm hãng đang mâu thuẫn với các tài liệu này. Đối với những mẫu LFP khác, điều kiện sổ bảo hành và thời điểm hóa đơn vẫn áp dụng. Nguồn: https://vinfastauto.com/vn_vi/chinh-sach-bao-hanh-xe-may-dien ; https://vinfastauto.com/vn_vi/cau-hoi-thuong-gap/cau-hoi-xe-may-dien/san-pham/evo-lite-neo .
6. Trang admin ưu đãi: API trả JSON null rõ ràng khi chưa có bản ghi; giao diện mở form trống khi null, hiện thông báo/thử lại nếu lỗi, không skeleton vĩnh viễn. Không tạo ưu đãi tự động.
7. Thêm file xác minh Search Console mà Google đã cấp, nguyên nội dung. Chỉ xác minh sau khi deploy ở https://vinfastvancanh.vn/googleb65d9847946b35cf.html .
8. Liên hệ: hotline, Zalo nếu CMS có cấu hình, giờ 08:00–18:00 hằng ngày đã kiểm tra Google Business. Bài viết có ngày xuất bản; CTA cũ chung chung “Tư vấn Feliz hoặc Evo” được đổi thành lời mời tư vấn chung. 
9. Event queue dataLayer: phone_click, zalo_click, maps_click, vehicle_detail_click, consultation_click, generate_lead (chỉ thành công). Chỉ gửi tên sự kiện và placement; không gửi tên/số điện thoại/email/ghi chú; KHÔNG nhúng GA4/GTM hay gửi về bên thứ ba. Cần định danh property/container và quyết định đồng ý theo dõi trước khi kích hoạt tags. 
10. Sửa ESLint flat config cho Next 16 và giảm re-render trong catalogue. Không thay package-lock/pnpm-lock.

## Kiểm thử, triển khai
- Dùng pnpm-lock.yaml đã được xác nhận khớp package.json. `pnpm install --frozen-lockfile` ; `pnpm exec tsc --noEmit` ; `pnpm build`. npm ci hiện không chạy do package-lock cũ không đồng bộ (không chỉnh lock ngoài phạm vi).
- Đặt ở môi trường production `SEO_CANONICAL_URL=https://vinfastvancanh.vn`, `SEO_INDEXING_ENABLED=true`; staging `SEO_INDEXING_ENABLED=false`. Không đổi APP_URL, INTERNAL_APP_URL, BETTER_AUTH_* hoặc cấu hình DB đang hoạt động.
- Backup mã nguồn và DB production trước deploy; build/test staging bằng cấu hình riêng. Không dùng seed/reset/migrate nếu không có lý do và phê duyệt. Bản vá không thêm migration.
- Sau deploy kiểm tra /robots.txt, /sitemap.xml (phải có 2 trang tĩnh + lượng xe/bài thực tế đã công khai, mốc hiện tại 23+12 = 37); kiểm tra public URL và ảnh; kiểm tra file Google verification bằng URL chính xác rồi mới bấm xác minh và submit sitemap trong Search Console.
- Kiểm tra PageSpeed mobile & desktop và AI interaction; Lighthouse yêu cầu named combobox. Không mặc định báo 2/2 cho production cho đến khi chạy lại.
- Test tư vấn trên staging với dữ liệu giả, xác nhận admin inbox và rate limit; không gửi dữ liệu giả vào production. Kiểm tra duyệt màu, chọn xe, lựa chọn pin, liên kết, form ưu đãi trống/lỗi.
- Để kích hoạt analytics, lấy GA4 Measurement ID/GTM container ID chính xác; cài đặt consent phù hợp trước khi bật tag; DebugView kiểm tra event không có PII; dùng 6 link UTM đã kiểm tra. Không cấu hình tự động nếu chưa có ID.
- Đồng bộ bảng giá tự động: chưa bật. Cần quyết định nguồn dữ liệu công khai riêng (không đọc/không đưa cột chiết khấu, giá nhập, nội bộ ra web), ánh xạ slug và giá kèm/thuê pin, phí NN, ngày hiệu lực và trạng thái tồn kho; hỗ trợ preview diff và duyệt trước xuất bản, không suy diễn tồn kho của Vero X/Evo Lite Neo chưa có trong bảng giá. 
- Redirect HTTP/www và CDN/firewall nằm ở hosting/reverse proxy; kiểm tra live và sửa cấu hình ở đúng máy chủ, không giả định quyền truy cập từ bản mã nguồn. Không chỉnh DNS hay deploy production tự ý.
- Kiểm chứng màu xe: danh mục có 25 ảnh màu của 23 mẫu; 21 mẫu chỉ có một ảnh màu. Không coi danh mục màu là chứng minh tồn kho. Cần xác nhận các màu đang bán rồi bổ sung ảnh đúng mẫu từ hãng/cửa hàng.

## Rà soát ngoài mã nguồn
28/12: 23/23 URL xe trực tiếp và 12/12 bài viết trả 200; các yêu cầu ảnh hero/ảnh màu 48/48 trả 200. Đối chiếu thông số tốc độ/công suất/quãng đường chính từ trang hãng (khớp các giá trị chủ yếu theo điều kiện thử; không suy diễn quãng đường 1 pin hoặc bảo hành). 21 mẫu trong bảng giá cửa hàng; 2 mẫu chỉ có trong catalogue, chưa xác minh tồn kho. Các bài viết vẫn cần cập nhật link trực tiếp mẫu xe, nguồn kỹ thuật và CTA riêng theo nội dung; ưu tiên bài Feliz II/Feliz 2027, Evo Grand Limited/Premia, bảo dưỡng. 

### Kết quả kiểm tra ngày 28/12 (bản sửa, chưa triển khai)
- TypeScript: pass. Build production Next.js: pass. ESLint trên phần sửa: 0 lỗi, 5 cảnh báo cũ (watch() của React Hook Form, ảnh dùng img). Next build có cảnh báo middleware deprecated và file tracing; không làm build thất bại.
- Kiểm tra HTML/HTTP trên server thử nghiệm với dữ liệu fixture 23 xe/12 bài: 37 URL đúng domain, không có bài nháp/xe chưa công khai; robots đúng sitemap; file Google xác minh đúng byte; đầy đủ 23 hyperlink HTML; combobox có tên/label trùng ID và không còn aria-describedby rỗng; thông tin Evo Lite Neo được sửa đúng; JSON-LD giá kèm pin Evo 21.100.000 VND dạng số và không ghi InStock. 
- Tại website đang chạy, kiểm tra HTTP thường trả 301 về HTTPS chính, HTTPS chính 200; www HTTPS lần kiểm tra trả 503. Yêu cầu quản trị hosting cấu hình redirect 301/308 www -> non-www (và SSL hợp lệ cho www).
- Kiểm thử trình duyệt Chromium 390×844 trên server và DB thử nghiệm: PASS đủ 23 link; chọn được Evo Grand Lite đúng nhãn combobox; gửi trống bị chặn, checkbox không tự tích; gửi một lead giả thành công, chỉ phát event `generate_lead`; DB có đúng 1 lead với consent purpose consultation và đúng 1 thông báo inbox admin; hiển thị bảo hành ắc quy Neo đúng. Không phát sinh lead thật. Redis realtime không chạy trong môi trường thử nghiệm, chưa xác minh push realtime và admin ưu đãi trên staging đầy đủ.
