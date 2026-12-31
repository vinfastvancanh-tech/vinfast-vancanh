# GA4: đo lường tùy chọn và bảo vệ dữ liệu
GA4 mặc định tắt. Website không tạo hàng đợi đo lường trước khi đồng ý. Tài sản được ghi nhận đã tạo, chưa xác minh thu thập thực tế.

## Điều kiện kích hoạt (quản trị viên GA4 và triển khai)
1. Chọn web data stream dành riêng cho vinfastvancanh.vn. Tắt **toàn bộ Enhanced measurement**, tự động phát hiện sự kiện, tự động thu thập dữ liệu người dùng, Google signals, quảng cáo cá nhân hóa, liên kết Ads và cross-domain measurement. Không bật thêm GTM hoặc thẻ Google khác trên website.
2. Kiểm tra chính sách riêng tư đã được chủ thể quản lý website xác nhận và công bố hợp lệ, có đường dẫn ở footer/cửa sổ đồng ý; kiểm tra nội dung đồng ý và quy định bảo vệ dữ liệu áp dụng. Không coi bản vá là chứng nhận tuân thủ.
3. Chỉ sau khi chính sách đã được duyệt và có thể truy cập công khai, đặt hai biến môi trường **ở thời điểm build frontend**: `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-...` (ID chính xác từ stream) và `NEXT_PUBLIC_GA4_PRIVACY_READY=true` chỉ sau khi đã kiểm tra bước 1–2. Các giá trị này không phải khóa bí mật. Với Docker, cung cấp hai biến cho quá trình next build; chỉ đặt ở runtime không kích hoạt bundle đã build. Không thiết lập mặc định hoặc đo trên staging bằng property thật.
4. Kiểm tra bằng staging/property thử nghiệm và DevTools Network trước khi kích hoạt thật: chưa bấm hoặc từ chối -> không có gtag/collect request; chấp thuận -> chỉ gửi sự kiện phân loại đã định nghĩa; bật lại trang vẫn giữ lựa chọn; đổi sang từ chối -> dừng gửi, tải lại trang không nhúng script. Kiểm tra URL/referrer/query bất thường, form, cửa sổ khác và dữ liệu thu nhận thật trên DebugView. Nếu Google tag tự động thu thập dữ liệu ngoài thiết kế, **tắt cờ kích hoạt**.
5. Chỉ báo hoàn thành tích hợp khi đã xác minh thẻ, report, không có PII, và chủ website duyệt cấu hình.

## Kiểm tra thông báo trước khi tải thẻ

- Chỉ đặt bản đã được chủ quản duyệt công bố tại `public/ga4-privacy.txt` (UTF-8). Tệp ở đây sẽ công khai kể cả khi tắt GA4. Không sao chép bản nháp nội bộ hoặc fixture vào bản phát hành. Nhánh này không cung cấp tệp công khai.
- Khi build, Next tính SHA-256 trên đúng byte của tệp có nội dung và đưa mã băm vào bundle. Không đặt thủ công `VF_GA4_NOTICE_SHA256`. Có tệp thì footer có liên kết. Nên công bố và kiểm tra liên kết trên thiết bị thực khi cờ đo vẫn tắt.
- Khi cả hai biến kích hoạt hợp lệ, mỗi tài liệu kiểm tra thông báo một lần cùng origin, không gửi cookie hoặc referrer, không theo redirect, chờ tối đa 6 giây cho HTTP. Cần mã 200, `text/plain`, Web Crypto và đúng byte của bản build. Nếu kiểm tra thất bại, không tải thẻ kể cả khi đã có lựa chọn đồng ý. Tải lại để thử lại. Mã băm kiểm tra tính nhất quán, việc duyệt nội dung vẫn do chủ quản quyết định.
- Cửa sổ đồng ý có cùng liên kết như footer. Mỗi lựa chọn đồng ý v2 mới gắn với ID và SHA-256 của thông báo. Đổi một trong hai hoặc gặp bản ghi cũ thiếu phạm vi thì cần hỏi lại. Vẫn tôn trọng từ chối. Nếu tắt khẩn cấp, phát hành lại với cờ tắt. Tab đã mở có thể còn chạy mã cũ đến khi tải lại.
- Đây là cơ chế chỉ nạp thẻ sau khi người dùng đồng ý. Không gửi ping từ chối. Hàng đợi trước lệnh `config` thiết lập `analytics_storage=granted` và từ chối cả `ad_storage`, `ad_user_data`, `ad_personalization`. Đồng ý liên hệ tư vấn độc lập với đồng ý đo lường.

## Bằng chứng kiểm thử cô lập từ 0a67916586ba233c5bb1adb08b531335e997eed0

Chạy ở thư mục gốc với các phụ thuộc phát triển và Chromium của Playwright đã cài. Có thể đặt `CHROMIUM_PATH` tới Chromium trên máy kiểm thử.

```sh
node --import tsx --test tests/marketing-analytics.test.ts tests/mobile-conversion.test.ts
node tests/ga4-network.e2e.mjs
```

- Đạt 10/10 kiểm thử Node. TypeScript đạt trên cấu hình Next, thư viện, kiểm thử analytics, điều khiển đồng ý, bộ lắng nghe và footer. Kiểm riêng cấu hình build với tệp thiếu, chỉ có khoảng trắng và có nội dung UTF-8.
- Chromium 390 × 844 dùng React thật cho điều khiển, footer, bộ lắng nghe click và form. Các nút CTA mẫu, nguồn xe, hành động lưu liên hệ, Next Link/Image và thẻ đều được mô phỏng. Mọi request của trang đều do Playwright trả lời hoặc chặn. ID `G-FAKE123456` và dữ liệu tổng hợp. Không có máy chủ thật nhận form, không liên hệ Google.
- Đạt 15 kịch bản trình duyệt. Ba cấu hình bị khóa, ba lỗi thông báo, chặn lưu trữ, năm trường hợp cần xin lại lựa chọn, luồng form trang chủ, phân loại trang xe và bài viết, thu hồi giữa hai tab. Không thấy request thẻ hoặc sự kiện khi chưa đồng ý, kể cả khi form đã lưu. Không phát lại click cũ. Sau khi đồng ý có đúng năm sự kiện click và một `generate_lead` cho chuỗi thử trang chủ gồm một lần lưu thất bại rồi một lần thành công. Không thấy giá trị form hoặc query thô trong đối số đo. Lỗi thẻ giả sau khi lưu vẫn cho phép reset form. Thu hồi xóa hai cookie thử của thẻ và giữ cookie đối chứng.
- Đã chạy thêm `next build --webpack` và `next start` trên loopback với Next 16.2.9, cấu hình và thành phần đồng ý của bản vá trong ứng dụng tối giản dùng thông báo giả. Chromium nhận HTTP 200 `text/plain; charset=UTF-8`, không có yêu cầu tải thẻ trước khi đồng ý và đúng một yêu cầu được chặn, thay bằng thẻ giả sau khi đồng ý.
- Chưa chạy build toàn ứng dụng hay kiểm tra máy chủ lưu lead. Bộ thu giả chỉ kiểm tra đối số do website tạo. Chưa xác minh request thực tế của Google, cookie do thẻ thật tạo, cấu hình Admin hiện thời, DebugView hoặc báo cáo. Chỉ thực hiện kiểm tra nhà cung cấp khi có quyền riêng cho môi trường thử nghiệm. Giữ cờ tắt đến khi đạt đủ điều kiện.

## Luồng và giới hạn
- Sáu sự kiện: phone_click, zalo_click, maps_click, vehicle_detail_click, consultation_click, generate_lead (chỉ khi thành công). Chỉ gửi placement (landing / article / vehicle_detail), URL và title cố định theo website; không gửi số điện thoại, tên, email, ghi chú, ID xe/khách hàng, URL chi tiết hay query thô.
- Không cấu hình page_view, không đo từng URL, không đo quảng cáo. GA4 có thể tạo các sự kiện/dimension nền tảng (session/device, v.v.); cần kiểm tra payload thực trong DevTools và stream trước khi sử dụng.
- Chỉ nhận sáu tổ hợp UTM đã phát hành trong GIAI-UTM-28-12-2026.md. Giá trị khác/UTM lặp/thiếu bị bỏ qua; không chuyển toàn bộ URL. Attribution chỉ ghi nhớ trong bộ nhớ trang từ lúc tải thẻ sau khi đồng ý; không theo dõi UTM trước khi đồng ý hoặc lưu liên phiên. Báo cáo đầy đủ Traffic Acquisition chưa được xác minh.
- Bản hardening chờ kiểm thử staging: lựa chọn v2 lưu trên máy khách kèm thời điểm, hết hạn tối đa 90 ngày; grant v1 không có thời điểm không được dùng. Cookie GA được cấu hình không gia hạn mỗi lượt truy cập, thời hạn còn lại của consent, host-only/path `/`. Khi từ chối hoặc hết hạn, dùng cờ ga-disable trước khi gỡ thẻ và thử xóa **chỉ** cookie mang tên `vfga_ga` và `vfga_ga_<ID>` (host-only và miền gốc chính thức nếu có), không động cookie hệ thống khác. Không thể thu hồi dữ liệu đã gửi trước đó. Nếu ghi lựa chọn thất bại, dừng đo tại trang hiện tại và báo lỗi; chưa bảo đảm các tab khác/lượt truy cập sau. Kiểm chứng cookie thực và tải lại trên staging trước khi bật GA thật.
- Mã nguồn chỉ tạo tag khi ID hợp lệ, cờ kiểm tra được bật, thông báo được xác minh và có lựa chọn đồng ý rõ ràng. Cờ không tự kiểm tra cài đặt Google Admin. Không nên kích hoạt nếu quản trị viên chưa kiểm chứng.

Nguồn Google: https://developers.google.com/analytics/devguides/collection/ga4/views ; https://developers.google.com/tag-platform/security/guides/privacy ; https://support.google.com/analytics/answer/9216061 ; https://developers.google.com/analytics/devguides/collection/ga4/reference/config .

## Tài sản GA4 đã tạo ngày 28/12/2026
- Tài khoản VinFast Vân Canh (422068998); tài sản VinFast Vân Canh - Website (571763765), múi giờ Việt Nam, VND. Web stream 16641949325: https://vinfastvancanh.vn, ID đo lường `G-RN0PMKXK6R`.
- Đã xác nhận trong Google Analytics: bốn tùy chọn chia sẻ tài khoản tắt; Enhanced measurement tắt; Google Signals, thu thập dữ liệu người dùng và thông tin chi tiết vị trí/thiết bị không bật; quảng cáo cá nhân hóa 0/307 vùng, không liên kết Google Ads. Giữ dữ liệu sự kiện và người dùng 2 tháng, tắt gia hạn khi có hoạt động mới (Google ghi nhận hiệu lực có thể sau 24h).
- Đã tạo sự kiện quan trọng `generate_lead` (một lần mỗi sự kiện, không gán doanh thu mặc định). Chưa nhận dữ liệu thực từ website, chưa liên kết Search Console với GA4 để giữ mức chia sẻ dữ liệu tối thiểu.
- Khi được phép triển khai và sau khi chính sách riêng tư, đồng ý và payload thực được kiểm tra: cung cấp `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-RN0PMKXK6R` lúc build; chỉ đặt `NEXT_PUBLIC_GA4_PRIVACY_READY=true` sau khi đạt điều kiện ở trên. Không tự bật cờ, không thay đổi VPS, không coi tài khoản đã tạo là đo lường đã hoạt động. Xem hướng dẫn Google về dữ liệu từ trang đối tác: https://policies.google.com/technologies/partner-sites.

Nguồn bổ sung cho hardening cookie/opt-out: https://developers.google.com/tag-platform/security/guides/customize-cookies ; https://developers.google.com/analytics/devguides/collection/ga4/reference/config ; https://developers.google.com/tag-platform/security/guides/privacy .
