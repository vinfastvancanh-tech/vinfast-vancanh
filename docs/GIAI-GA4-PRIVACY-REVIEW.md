# Dự thảo thông báo đo lường và điều kiện bật GA4 — 28/12/2026

**Nội bộ, chưa duyệt công bố; GA4 chưa thu dữ liệu website.** Tài sản GA4 Standard dành riêng cho VinFast Vân Canh đã tạo, không có liên kết quảng cáo. Tài liệu này không xác nhận tuân thủ pháp luật, không thay thế chính sách bảo vệ dữ liệu cá nhân của toàn website. Không triển khai VPS để thực hiện tài liệu này khi chủ cửa hàng chưa cho phép tiếp tục phần VPS.

## 1. Kiểm tra nguồn hiện có

- Đã đọc mã nguồn main: `src/features/marketing/lib/marketing-analytics.ts`, `src/features/marketing/components/analytics-consent.tsx`, `src/features/marketing/components/site-footer.tsx`. Footer của mã đang có không chứa đường dẫn chính sách quyền riêng tư. Dữ liệu lập chỉ mục công khai chưa xác minh được trang chính sách hiện hữu; không kết luận website chắc chắn không có chính sách ở nơi khác.
- Mã hiện tại yêu cầu cả mã đo lường hợp lệ, cờ kiểm tra riêng tư, và đồng ý trên trình duyệt; chưa đồng ý hoặc từ chối thì không tải Google tag do tích hợp này tạo. Google tag có khả năng phát sinh dữ liệu nền tảng; chưa chạy kiểm tra mạng thực.
- Cửa hàng thu thông tin tư vấn qua biểu mẫu riêng. Không trộn mục đích xử lý biểu mẫu với đo lường tùy chọn trên GA4; kiểm tra riêng các trường, lưu trữ, phân quyền, lưu vết và thời hạn của biểu mẫu.
- Tài khoản Google Analytics: G-RN0PMKXK6R. Thời hạn dữ liệu sự kiện/người dùng GA4 được đặt 2 tháng; báo cáo tổng hợp có cơ chế lưu khác. Cookie Analytics trong mã cài thời hạn 90 ngày kể từ lần thiết lập/cập nhật theo cơ chế của Google. Bản đang chạy chưa có thời hạn tự hết cho lựa chọn localStorage. Bản hardening 30/12 (chưa deploy) thêm thời điểm, hết hạn 90 ngày, không gia hạn cookie tự động, thử xóa riêng cookie GA đã đặt tên khi từ chối; cần kiểm tra cookie thực. Dữ liệu đã gửi không tự xóa.

## 2. Bản dự thảo bổ sung vào chính sách quyền riêng tư hiện hữu

**Google Analytics và lựa chọn của bạn**

Website VinFast Vân Canh sử dụng Google Analytics 4 (GA4) để đo hiệu quả website khi bạn tự nguyện đồng ý. Mục đích là thống kê tương tác với danh mục xe, nội dung và các nút liên hệ nhằm cải thiện trải nghiệm; không sử dụng tích hợp này để cá nhân hóa quảng cáo.

Các dữ liệu dự kiến gồm loại tương tác, vị trí nút liên hệ trong website, nguồn chiến dịch đã quy ước và thông tin kỹ thuật tối thiểu mà dịch vụ Analytics cần để tạo báo cáo (ví dụ mã nhận diện trình duyệt/cookie, thông tin thiết bị và phiên). Google có thể xử lý thông tin kết nối như địa chỉ IP theo tài liệu dịch vụ; cần xác minh chính xác dữ liệu truyền thực tế trước khi công bố. Chúng tôi không chủ động chuyển tên, số điện thoại, địa chỉ email, nội dung yêu cầu tư vấn hoặc dữ liệu nhận diện khách hàng từ biểu mẫu sang GA4.

Google là nhà cung cấp dịch vụ đo lường; có khả năng xử lý dữ liệu tại hạ tầng nằm ngoài Việt Nam. Việc xử lý phải được rà soát về phạm vi, địa điểm, căn cứ pháp lý, điều khoản và nghĩa vụ áp dụng trước khi bật đo lường. Tìm hiểu về dữ liệu từ website đối tác tại https://policies.google.com/technologies/partner-sites.

Bạn có quyền đồng ý hoặc từ chối; việc từ chối không cản trở xem xe, đọc bài, gọi điện, nhắn Zalo hoặc gửi yêu cầu tư vấn. Bạn có thể thay đổi lựa chọn qua "Tùy chọn đo lường website" ở cuối trang. Khi rút lại đồng ý, website ngừng gửi sự kiện mới và bản hardening dự kiến xóa cookie Analytics của website (cần kiểm tra thực tế khi kích hoạt). Bạn có thể xóa cookie bằng chức năng của trình duyệt; dữ liệu đã được xử lý trước đó không tự động bị xóa chỉ bởi việc thay đổi lựa chọn. Thời hạn lưu dữ liệu sự kiện/người dùng trên tài sản Analytics đang thiết lập 2 tháng, cookie đo lường dự kiến tối đa theo thời gian còn lại của lựa chọn (không quá 90 ngày), không gia hạn tự động.

Yêu cầu liên quan đến quyền của chủ thể dữ liệu (truy cập, sửa, xóa, hạn chế, rút lại đồng ý, phản ánh) xin liên hệ bên quản lý website: **[Tên pháp nhân, MST, địa chỉ pháp lý, đầu mối bảo vệ dữ liệu cần chủ cửa hàng xác nhận]**. Địa chỉ giao dịch đại lý: 58–60 đường 422B, xã Sơn Đồng, Hà Nội; hotline 0926 973 366. Chỉ cung cấp thông tin cần thiết để xác minh và xử lý yêu cầu; không yêu cầu công khai dữ liệu nhạy cảm qua bình luận.

> Trước công bố: xác nhận các nội dung dự thảo đúng với vận hành thực tế; bỏ các đoạn diễn đạt điều kiện nội bộ và điền đầy đủ thông tin pháp nhân, đầu mối, thời hạn, loại dữ liệu và nơi xử lý đã xác minh. Không coi nội dung này là chính sách hoàn chỉnh của biểu mẫu, bán hàng, bảo hành hay các nền tảng bên thứ ba.

## 3. Điều kiện pháp lý cần xác minh

- Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, ban hành 26/06/2025, hiệu lực 01/01/2026; yêu cầu sự đồng ý tự nguyện, đầy đủ thông tin, quyền rút lại; xem cả trường hợp sử dụng nền tảng ngoài Việt Nam để xử lý dữ liệu thu thập tại Việt Nam. https://vanban.chinhphu.vn/?docid=214590&pageid=27160 ; bản gốc https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/91qh.signed.pdf
- Nghị định 356/2025/NĐ-CP, hiệu lực 01/01/2026: kiểm tra căn cứ, thủ tục và trường hợp miễn/trường hợp áp dụng về đánh giá tác động xử lý và chuyển dữ liệu xuyên biên giới. Không mặc định đại lý nhỏ được miễn. https://vanban.chinhphu.vn/?docid=216387&pageid=27160&typegroupid=4
- Nghị định 330/2026/NĐ-CP: xử phạt vi phạm trong an ninh mạng và bảo vệ dữ liệu cá nhân; hiệu lực 19/08/2026. https://vanban.chinhphu.vn/?docid=219266&orggroupid=2&pageid=27160
- Google: https://support.google.com/analytics/answer/6004245 ; https://support.google.com/analytics/answer/6366371 ; https://support.google.com/analytics/answer/1011397 ; https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic . Không gửi PII theo điều khoản GA4 và không suy diễn rằng dữ liệu không có PII theo Google là dữ liệu vô danh theo luật Việt Nam.
- Đề xuất người quản lý pháp nhân xác nhận nghĩa vụ, vai trò kiểm soát/xử lý, đầu mối yêu cầu quyền, hồ sơ đánh giá tác động cần lập/nộp (nếu áp dụng) và quy trình lưu/xóa. Đo lường không phải điều kiện sử dụng website. Chưa xác nhận các điều kiện này, **không bật** cờ PRIVACY_READY.

## 4. Phiếu kiểm tra trước khi kích hoạt — phải có bằng chứng thực tế

| STT | Kiểm tra | Điều kiện đạt |
|---|---|---|
| 1 | Chính sách, chủ thể và đầu mối | Nội dung được duyệt, trang công khai đúng, có link ở footer và thông báo đồng ý |
| 2 | Triển khai bản web mới | Build/deploy có phiên bản và rollback; chủ cửa hàng đã cho phép VPS |
| 3 | Chưa lựa chọn và từ chối | Không có yêu cầu gtag/collect của tích hợp GA4, không cookie Analytics mới; trang và CTA bình thường |
| 4 | Đồng ý rõ ràng | Tải đúng ID, không tự phát sinh page_view, quảng cáo, dữ liệu vượt phạm vi; GA4 DebugView chỉ nhận dữ liệu đã dự kiến và sự kiện nền đã xác minh |
| 5 | Rút lại và mở tab khác | Ngừng gửi, tải lại an toàn, đồng bộ lựa chọn; kiểm chứng hết hạn 90 ngày và chỉ xóa cookie GA đã đặt tên; quy trình yêu cầu xóa |
| 6 | Sáu sự kiện | phone_click, zalo_click, maps_click, vehicle_detail_click, consultation_click, generate_lead; kiểm tra đúng một sự kiện mỗi thao tác và lead chỉ thành công, không thử bằng hồ sơ khách thật |
| 7 | Dữ liệu nhạy cảm | DevTools Network và DebugView: không tên/điện thoại/email, nội dung form, URL/referrer/query thô, ID khách; kiểm tra với giá trị giả trên staging |
| 8 | UTM | Sáu bộ nguồn được cho phép; tham số không hợp lệ/bị lặp bị bỏ; kiểm tra từng nguồn và chuyển trang, không suy ra phân bổ liên phiên |
| 9 | Báo cáo & tốc độ | Kiểm tra thiết bị di động; thời gian tải trước/sau; báo cáo chỉ phản ánh khách đồng ý, không khẳng định lượt xem từng xe khi chưa có sự kiện page_view hoặc model |
| 10 | Công tắc an toàn | Nếu có truyền vượt phạm vi, tắt cờ build và rollback; không tiếp tục thu dữ liệu trước khắc phục |

GA4 không thay thế CRM, không chứng minh doanh số: đối chiếu số khách tư vấn, đơn hàng theo kênh tại cửa hàng qua mã nguồn khách tự nguyện cung cấp. Không đưa thông tin nhận diện của khách vào Analytics.
