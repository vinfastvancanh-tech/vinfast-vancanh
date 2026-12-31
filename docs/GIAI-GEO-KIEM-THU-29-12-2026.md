# GEO: bản tích hợp kiểm thử ngày 29/12/2026

Nhánh `giai/geo-review-20261229`, mã nguồn tích hợp `1b69037f25ebb26de3369576b8581d107e52eea9`, cơ sở main `02578a9a066d8462c6eef17a1bce50a9cf352ed7`. Gộp 19 file, 3 nhóm không đụng file nhau:
- Liên kết nội bộ: fbb83eb9af8d9990fc2b07d328f13eb8c7dd0684.
- Mô tả ảnh ALT banner: 9663ed451999df4411ba7f69e7304af8ca8e7ac8.
- Định danh JSON-LD: 048a0a2cfbe89fd98ffc9c08b71532bd3c5bfd68.

## Kết quả kiểm thử thực tế

21/21 Pass trên môi trường cloud riêng, chạy mã chính xác từ nhánh tích hợp với Node v24.24.0. Đã cài thư viện liên quan phiên bản trực tiếp theo pnpm-lock.yaml (React 19.2.3, Next 16.2.9, sanitize-html 2.18.2, Zod 4.6.7, v.v.), dùng fixture có các file nguồn liên quan; không phải bản checkout đầy đủ và chưa chạy build toàn bộ. npm dùng package scripts tắt, không sử dụng tài khoản/mật khẩu cửa hàng hoặc dữ liệu khách, không sửa VPS/CMS.
- 5 tests article-links: nhận diện sản phẩm/slug, URL nội bộ an toàn, nofollow của liên kết biên tập; giữ UGC/sponsored/external.
- 2 tests article-content: HTML cũ + Markdown/HTML công khai, sanitize URI nguy hiểm và sửa rel khi render.
- 5 tests banner alt: giá trị mặc định, độ dài, giá trị trống, dữ liệu cũ theo đúng ảnh, reorder.
- 2 tests schema admin/server: nhập/trimming, quá 200 ký tự bị từ chối, legacy omit vs explicit blank.
- 1 test render homepage/preview: xác nhận alt mô tả mới và alt rỗng trang trí trong HTML.
- 5 tests JSON-LD: @id nhất quán, hasMap hợp lệ, Offer giá số đúng, không tự thêm tồn kho, geo, rating; escaping.
- 1 test render cấu trúc JSON-LD SSR: đại lý, sản phẩm, bài viết dùng cùng @id.

Lệnh chạy (tách test .mjs để tránh khác biệt module CJS/ESM của tsx):
```sh
node --test tests/article-links.test.mjs
node --import tsx --test tests/article-content-links.test.ts tests/hero-banner-alt.test.ts tests/hero-banner-alt-schema.test.ts tests/hero-banner-alt-render.test.ts tests/json-ld-dealer-entity.test.ts tests/json-ld-dealer-entity-render.test.ts
```

## Điều kiện trước merge/triển khai
- Chạy `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit`, `pnpm build` từ repo đầy đủ; chạy các bài test trên và bộ kiểm thử staging hiện có. Không đánh đồng kết quả SSR component với toàn bộ Next app.
- Kiểm tra CMS lưu/reload ảnh, đổi ảnh xóa alt cũ, nhập mô tả đúng hai banner thực tế sau khi nhìn ảnh, không bịa giá/ưu đãi. Dữ liệu legacy được giữ đúng ảnh; không sửa ảnh hoặc giá.
- Kiểm tra HTML bài công khai trước/sau, 20 link trực tiếp hiện có, nofollow chỉ bỏ với editorial nội bộ hợp lệ.
- Kiểm tra Rich Results/schema dữ liệu dealer, Product, Article; chứa cùng ID, URL HTTPS đúng, bản đồ đúng. Không tự tạo đánh giá hay tồn kho.
- Chỉ sau triển khai được chủ cửa hàng đồng ý và đã backup mới thử live: robots/sitemap không localhost, 23 trang xe, 24 bài hiện có, lưu CMS, điều hướng CTA và form; chưa bật GA4 nếu chưa qua kiểm tra quyền riêng tư. Không gửi lead thử vào hệ thống thực.
- Không merge main hoặc triển khai VPS trong đợt này. Chi phí phát sinh 0 đồng.


## 07:07 VN ngày 29/12 — kiểm thử toàn bộ mã nguồn thành công
- Tái tạo 442 file mã nguồn, cấu hình, dữ liệu giá thử nghiệm và tài nguyên công khai từ nhánh `98a4b43d40135918161bf4be92de76f520f35e68` bằng kết nối GitHub được cấp quyền; kiểm tra SHA Git blob từng file, không lỗi. Bổ sung script kiểm thử compose từ cùng commit; không cần tài khoản hệ thống thật, không tải lên website/VPS.
- `pnpm@9.15.0 install --frozen-lockfile --ignore-scripts`: thành công, cài 900 package theo lockfile. Không sửa lock/package.json. Node 24.24.0, Next 16.2.9.
- `tsc --noEmit`: exit 0 (toàn bộ dự án theo tsconfig). `next build` lần 1 và lần 2 đều exit 0, compile, typecheck, tạo 23 trang tĩnh và danh sách route động. Dùng cấu hình test riêng localhost, DB/Redis không phải dịch vụ thật, GA4 tắt, không kết nối cơ sở dữ liệu production. Build không đồng nghĩa đã kiểm tra CMS/DB end-to-end.
- Kiểm thử toàn bộ test tự động không cần DB: 7 Node .mjs + 24 TS + 4 Python = **35/35 đạt**, cả lần sau chỉnh sửa. Chưa chạy kiểm thử Playwright nối DB thật (`giai-seo-check.mjs`), vì môi trường này không có DB/Redis test riêng.
- ESLint 12 file nguồn thay đổi phát hiện 3 lỗi và 1 cảnh báo ở các dòng tồn tại trước bản GEO: đọc ref lúc render trong WordBlogEditor, carousel tự gọi callback, form.watch không tương thích compiler. Sửa bằng lazy state khởi tạo nội dung editor, callback tick cục bộ giữ timer và thao tác reset, useWatch cho slides. Chạy lại ESLint 12 file: exit 0, không warning. TypeScript, 35 tests, build lại đều đạt.
- Hai warning build hiện còn: quy ước middleware cũ đã deprecated; trace NFT tại media local-paths. Không phải lỗi build, chưa sửa vì liên quan đường dẫn lưu ảnh và proxy vận hành; cần xử lý riêng khi có test staging, không tác động VPS.
- Mã đã sẵn sàng để kiểm thử tích hợp hệ thống staging sau khi có DB/media riêng. Chưa merge main/chưa triển khai VPS, vẫn giữ nhiệm vụ xác minh robot/sitemap, Google/Bing, CMS save/reload, form live và consent trước kích hoạt GA4. 0 đồng phát sinh.


## 07:26 VN ngày 29/12 — báo cáo Bing và hiệu suất Google đầu tiên
- Bing [Site Scan](https://www.bing.com/webmasters/sitescan?siteUrl=https%3A%2F%2Fvinfastvancanh.vn%2F&scanName=VF%20Van%20Canh%20-%20GEO%20baseline%2028-12-2026&id=db397ab0-5dfa-4088-8df3-c8c4df071567) đã Completed: 28 trang, 0 errors, 30 warnings = 23 tiêu đề HTML >70 ký tự (đều là bài viết), 7 trang cảnh báo ALT. Không khẳng định 0 lỗi index hoặc 28 trang đã index; dừng lịch đợi scan gốc, không quét lại trước khi có thay đổi triển khai đủ lớn.
- Metadata 23 bài: mã nhánh `giai/geo-article-titles-20261229`, commit `91c6fe47c7f2e3a5018fc7722fb41b809d53c8ab`, đã fast-forward vào nhánh review. 23 tiêu đề đã biên tập riêng, 57–68 ký tự tính cả hậu tố tên đại lý, sự kiện cũ ghi ngày lịch sử, giữ H1, nội dung, slug, canonical, không đổi CMS title. 5/5 test metadata đạt; bản build đầy đủ trước đây kiểm thử ở commit 7eb0753, chưa chạy lại cả hệ thống sau phần title mới.
- **Đã sửa và kiểm chứng trực tiếp 5 ảnh bài viết ở CMS công khai** (chỉ thêm ALT đúng ảnh, giữ nội dung/URL/H1/canonical): Rasad ảnh xe đen phối vàng đồng; bảng giá 12/2026 ảnh Evo Grand Limited màu kem yên nâu; hướng dẫn và thông báo sự kiện Thu xăng đổi điện 26–27/12 (poster đã kết thúc); bài địa chỉ showroom (ảnh chụp website danh mục và địa chỉ). Kiểm tra vị trí/đúng ảnh trước chỉnh, đối chiếu HTML trình soạn và công khai ngay sau lưu. Không đăng bài mới, không đổi giá.
- Evo Grand Limited: xác minh background hình nét tòa nhà và biểu tượng pin/e-bike là trang trí, đã có alt rỗng hợp lệ (không tự nhồi từ khóa). Trang chủ còn hai banner thông tin, chờ deploy trường ALT. Đã xem hình thật; khi đúng ảnh vẫn còn, đề xuất nhập: ảnh `Banner_Ruoc_Loc_Dau_Nam_2027_1920x1080.png` — “Banner Rước lộc đầu năm 2027 tại VinFast Vân Canh, xe Feliz 2027 và 4 quà tặng: cứu hộ, bảo hiểm, phụ kiện, miễn phí quẹt thẻ”; ảnh `942314366_122122738893511010_6374669828748292759_n.jpg` — “Mặt tiền cửa hàng xe máy điện VinFast Vân Canh ngày khai trương, số 58–60 đường 422B, xã Sơn Đồng, Hà Nội.” Kiểm tra ảnh mới/chương trình hiệu lực trước nhập, không giữ ALT khi đổi ảnh.
- [Google Search Console Web Search](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fvinfastvancanh.vn%2F): kỳ chọn 3 tháng nhưng dữ liệu đồ thị mới chỉ 27/12/2026, 18 impressions, 1 click, CTR 5,6%, position trung bình 4,1 (mẫu rất nhỏ; không suy ra vị trí ổn định); truy vấn được hiển thị “vinfast vân canh” 4 hiển thị/0 click, “flazz mã” 1/0. Dữ liệu 27/12 trước đợt sửa 28/12.
- [Google AI Search thử nghiệm](https://search.google.com/search-console/performance/search-analytics/ai?resource_id=https%3A%2F%2Fvinfastvancanh.vn%2F): cùng ngày 27/12, 5 lượt hiển thị, 0 nhấp (4 trang chủ, 1 bài khai trương); không cộng trùng vào tổng web hay gọi là ChatGPT/Gemini trích dẫn. Báo anh rồi. Lập chỉ mục/CWV vẫn xử lý. Sửa 5 ALT ngay trên website; title code chờ build/triển khai và kiểm tra sau, không chi phí.
- Nghiên cứu bổ sung (chưa tạo tài khoản/hồ sơ/gửi URL): [Cốc Cốc Search gửi URL](https://coccoc.com/search/console/get-your-website-on-coc-coc-search), [sitemap](https://coccoc.com/search/console/submit-sitemap-to-coc-coc-search), [Cốc Cốc Map](https://map.coccoc.com/). [Apple Business](https://www.apple.com/vn/newsroom/2026/03/introducing-apple-business/) đã thay Business Connect từ 14/04/2026, [Việt Nam hỗ trợ quản lý địa điểm](https://support.apple.com/vi-vn/guide/business/axmef1c47twq/web), miễn phí; chưa xác minh listing hiện hữu, không tạo trùng. Chỉ xem xét mở rộng khi anh duyệt, không làm khi chưa có quyền.


## 07:50 VN ngày 29/12 — GEO ngoài web và công việc bổ sung
- Google Search Console: **đã lập chỉ mục, HTTPS** 2 bài [bảo hành](https://vinfastvancanh.vn/tin-tuc/bao-hanh-xe-may-dien-vinfast-6-nam-pin-8-nam-can-biet-gi) và [sạc an toàn tại nhà/chung cư](https://vinfastvancanh.vn/tin-tuc/sac-xe-may-dien-vinfast-tai-nha-chung-cu-va-nha-tro-the-nao-cho-an-toan). Google đã nhận 2 yêu cầu ưu tiên [giá lăn bánh](https://vinfastvancanh.vn/tin-tuc/gia-lan-banh-xe-may-dien-vinfast-o-ha-noi-gom-nhung-khoan-nao) và [đi 30–50 km/ngày](https://vinfastvancanh.vn/tin-tuc/di-30-50-km-moi-ngay-o-ha-noi-chon-xe-may-dien-vinfast-bao-nhieu-pin); không đồng nghĩa đã lập chỉ mục. Lịch theo dõi được cập nhật; 4 bài cần kiểm tra tiếp: lốp, ngập, lên điện không chạy, trạm sạc/đổi pin.
- CMS: rà 14 bài cũ, thêm 26 liên kết theo ngữ cảnh vào 10 bài còn hữu ích (tổng 46 liên kết mới trong sáng nay); kiểm chứng public từng liên kết, H1/canonical và link cũ. Không sửa 4 bài sự kiện/lịch sử, 2 bản nháp. Liên kết CMS còn rel=nofollow, phần code khắc phục đã nằm trong nhánh review, chưa deploy.
- Đối chiếu 23 xe trên trang chủ và 23 trang chi tiết với bảng giá cửa hàng: 21 mẫu khớp; 7 giá thuê pin trang chủ khớp. Evo Lite Neo và Vero X không có trong bảng cửa hàng, không suy ra đang có hàng. Những cụm thông số trùng quan sát trên giao diện Neo/Sadie là responsive ẩn/hiện, không xóa dữ liệu. Hai mẫu Amio S/S2 có lưu ý quãng đường “tại 30 km/h” mâu thuẫn với tốc độ tối đa 25 km/h; xử lý bỏ riêng cụm tốc độ thử chưa xác minh.
- [Google Maps](https://www.google.com/maps?cid=12349347409870410467): 4,8 sao/21 đánh giá, website/hotline đúng, 8h–18h hằng ngày; 21 đánh giá chưa có phản hồi công khai. Có 1 đánh giá 1 sao về địa chỉ. Soạn phản hồi xác nhận địa chỉ, chờ chủ duyệt; không tự xóa đánh giá. Địa chỉ cấu trúc Google chưa có số nhà 58–60; nên đối chiếu ghim thực địa trước chỉnh để tránh gián đoạn xác minh.
- [Danh mục hãng VinFast](https://vinfastauto.com/vn_vi/tim-kiem-showroom-tram-sac): lọc Hà Nội → Sơn Đồng → Showroom xe máy điện chỉ có điểm Bình Hương, không phải Vân Canh; chủ đã liên hệ hãng, tiếp tục theo dõi. Apple Maps tìm tên Vân Canh ra một điểm khác ở 68 Trịnh Văn Bô; không claim điểm đó. Bing Places đang chờ xác minh và phiên quản trị chưa đăng nhập. Cốc Cốc Maps hiện báo lỗi, không thể kết luận có/không listing. Chưa tạo hồ sơ mới hoặc gửi URL Cốc Cốc; đề xuất Apple Business/Cốc Cốc Search miễn phí, chờ chủ duyệt. Không phát sinh chi phí, không đổi DNS/VPS/GA4.

### 07:53 VN — kết quả bổ sung
- Hai ghi chú Amio S và Amio S2 **đã lưu CMS thành công và kiểm chứng public** tại https://vinfastvancanh.vn/xe/amio-s và https://vinfastvancanh.vn/xe/amio-s2. Bỏ riêng cụm “tại 30 km/h”; giữ giá 9,6/12,5 triệu, tốc độ 25/~25 km/h, tầm hoạt động ~65 km và nguồn hãng. Không thay đổi giá, số liệu hoặc tồn kho.
- Xác minh link mời đánh giá trực tiếp trong Google Business Profile: https://g.page/r/CeNSNyUKsmGrEAI/review. QR A5 đã hoàn thành ngày 28/12; gửi lại sáng 29/12 là việc trùng, không tính tiến độ mới. Dùng bản đã có. Nhân viên mời khách thật đánh giá tự nguyện sau giao xe/sửa chữa, không gợi ý số sao hay thưởng. Kiểm tra tọa độ Maps 21.0348508,105.737097 từ hai chiều đường ngay vị trí mặt tiền; chưa xác nhận thực địa, không đổi ghim. Không công khai tên người đánh giá.
- Perplexity và Copilot đều yêu cầu đăng nhập ở phiên công khai, không trả câu trả lời hợp lệ; không tính là thất bại hiển thị hay 0/3. Không tạo account. Tiếp tục khảo sát các nền tảng đã có baseline theo lịch.
- [Trang Vàng Việt Nam](https://www.yellowpages.com.vn/subpages/signup.asp) giới thiệu Basic Listing miễn phí, có thể hỗ trợ tìm nhà cung cấp B2B, cần đầu mối đăng ký và tên pháp nhân chính xác. Chưa tạo hồ sơ; kiểm tra trùng trước, không chọn quảng cáo trả phí hay cung cấp dữ liệu cá nhân khi chưa duyệt.

### 08:04 VN — phản hồi Google Maps và phê duyệt các kênh mới
- Chủ cửa hàng duyệt đúng phản hồi đánh giá 1 sao về địa chỉ lúc 08:00. **Google xác nhận đã đăng** và hiển thị “Thông tin phản hồi từ chủ sở hữu Vừa xong”. Chỉ phản hồi 1 đánh giá; 20 đánh giá khác chưa phản hồi, không xóa hay sửa. Nội dung xác nhận địa chỉ thực tế, hotline hỗ trợ.
- Chủ duyệt Cốc Cốc Search và Apple Business miễn phí lúc 08:00:44. Apple Business cần Apple Account doanh nghiệp; chưa đăng nhập/chưa tạo hồ sơ. Theo chỉ đạo 08:03:36, tạm hoãn Apple Business, không tiếp tục đăng ký hoặc yêu cầu chủ xác thực đến khi anh giao lại. Cốc Cốc Search đang xử lý riêng, không gửi sitemap lỗi.
- Anh nhắc QR đã làm hôm qua; không tính là công việc mới, đối chiếu lịch sử hoàn thành trước khi triển khai các việc tiếp theo.
