# Ảnh danh mục và đề xuất biên tập ngày 29/12/2026

Bổ sung cho [kiểm tra mobile](./GIAI-MOBILE-AUDIT-20261229.md). Mốc so sánh là `4944d0d042cf6dee445bf4bb7c0c02dd7b26acd6`. Không thay đổi banner, bài viết hay dữ liệu CMS.

## Mã cần duyệt trước triển khai

Chỉ thay thuộc tính `sizes` của ảnh thẻ xe. Khung cao 190 px, đệm trên và dưới mỗi phía 8 px, ảnh dùng `object-contain`. Chiều rộng ảnh tối đa bằng 174 px nhân với tỷ lệ rộng/cao, làm tròn lên. Đã đọc kích thước 23 tệp công khai khác nhau, gồm 20 ảnh vuông 1074 × 1074, một ảnh 2560 × 1592 và hai ảnh 16:9. Giá trị tương ứng là 174, 280 và 310 px. Giữ chất lượng 75, ALT, bố cục, ảnh chi tiết và hộp thoại.

API danh mục hiện không trả kích thước ảnh. Bảng trong `vehicle-card-sizes.ts` chỉ khớp chính xác đường dẫn tệp đã đo. Ảnh mới, URL khác hoặc đổi tệp cùng tên ở đường dẫn khác vẫn dùng quy tắc cũ. Nếu thay ảnh tại cùng URL, đổi đệm hay chiều cao khung thì phải đo lại và cập nhật bảng. Về sau nên lấy kích thước từ bước tải ảnh lên. Không cần gọi thêm API khi mở trang.

## Kết quả trên máy cloud

Dùng cùng 12 ảnh gốc đầu danh mục, gồm 11 ảnh vuông và Evo Grand Limited nằm ngang. Hai bản VehicleCatalog trước và sau dùng chung Next.js 16.2.9 ở chế độ production cục bộ, dữ liệu xe giả lập cùng đường dẫn ảnh, Chromium và bộ tối ưu ảnh Next. Mỗi lần mở trang mới, cuộn qua 12 thẻ rồi cộng `PerformanceResourceTiming.encodedBodySize` của từng `currentSrc`. Kiểm tra từng ảnh tải một lần, đủ độ phân giải theo DPR, cùng ALT, cùng khung cao 190 px, giữ tỷ lệ và không tràn ngang.

| Rộng CSS | DPR | Trước (byte) | Sau (byte) | Giảm (KiB) | Giảm | Cỡ tệp vuông / ngang (px) |
|---:|---:|---:|---:|---:|---:|---|
| 320 | 2 | 449980 | 230366 | 214,5 | 48,8% | 640 / 640 → 384 / 640 |
| 390 | 2 | 563658 | 230366 | 325,5 | 59,1% | 750 / 750 → 384 / 640 |
| 412 | 1,75 | 563658 | 230366 | 325,5 | 59,1% | 750 / 750 → 384 / 640 |
| 390 | 3 | 931440 | 472192 | 448,5 | 49,3% | 1080 / 1080 → 640 / 1080 |
| 1280 | 1 | 449980 | 131672 | 310,8 | 70,7% | 640 / 640 → 256 / 384 |

Ở 412 px, Evo Grand II giảm 66436 → 21972 byte, Amio S2 giảm 62602 → 23114 byte. [PSI mobile](https://pagespeed.web.dev/analysis/https-vinfastvancanh-vn/deerfhn7p9ptt4rhvv36kj?form_factor=mobile) ước tính tiết kiệm 328,1 KiB cho nhóm ảnh trong lần chạy trước. Phép đo trên tính riêng 12 ảnh sau khi cuộn, có thể khác tập ảnh PSI tải ban đầu. Chưa có PSI hoặc Core Web Vitals sau triển khai.

Đã đạt 4/4 kiểm thử thuộc hai tệp `tests/vehicle-card-sizes.test.ts` và `tests/hero-banner-alt-render.test.ts` với `node --import tsx --test`. TypeScript và Next build đạt trên ứng dụng kiểm thử có thay thế API và một số phụ thuộc bố cục. Chưa chạy toàn bộ kho. Trước khi phát hành, chạy lại bộ kiểm thử và build đầy đủ, xem thẻ và hộp thoại trên staging. Sau khi được duyệt triển khai, đo lại PSI cùng URL và điều kiện. Nếu cần hoàn tác, revert riêng commit ảnh này để giữ các thay đổi mobile trước đó.

## ALT đề xuất để duyệt riêng

Đã xem trực tiếp hai tệp gốc tại thời điểm kiểm tra. Đối chiếu ảnh trước khi nhập ALT nếu đã đổi thứ tự hoặc thay banner.

1. [Ảnh ưu đãi 1920 × 1080](https://vinfastvancanh.vn/api/media/landing/hero/76b5862f-1b48-462f-a2fe-97862ed43878/Banner_Ruoc_Loc_Dau_Nam_2027_1920x1080.png) — “Rước lộc đầu năm 2027 tại VinFast Vân Canh. Mua xe điện nhận cứu hộ 24/7, bảo hiểm xe một năm, phụ kiện chính hãng và miễn phí quẹt thẻ theo điều kiện chương trình.”
2. [Ảnh cửa hàng 2048 × 1536](https://vinfastvancanh.vn/api/media/landing/hero/9a680c1f-2c1c-4319-9078-433620273752/942314366_122122738893511010_6374669828748292759_n.jpg) — “Mặt tiền cửa hàng xe máy điện VinFast Vân Canh tại 58–60 đường 422B, xã Sơn Đồng, Hà Nội, có băng rôn khai trương và cổng bóng bay.”

Ảnh đầu ghi VinFast Feliz 2027 trên hình minh họa. Không suy diễn chỉ mẫu này được nhận quà. Nên có văn bản riêng nêu điều kiện, giá trị và thời hạn áp dụng sau khi được xác nhận.

## Ảnh đại diện bài viết

24/24 bài dùng cùng [logo](https://vinfastvancanh.vn/assets/logo-vinvc.png) PNG 1024 × 200, 94756 byte, tỷ lệ 5,12:1 ở `og:image`. Không bài nào có `Article.image`. 12 bài có ảnh trong thân bài. Đây là hai vị trí khác nhau. Ví dụ ảnh trong bảng giá là 2560 × 1592, hai bài đổi xe có ảnh 1254 × 1254. Chưa xác minh kích thước các ảnh ngoài tên miền có liên kết tạm.

Nên chuẩn bị ảnh riêng 1200 × 630 cho chia sẻ, ưu tiên bản gốc rộng ít nhất 1200 px, có quyền sử dụng, chi tiết chính không bị cắt, URL ổn định. Không kéo giãn logo hoặc tự lấy ảnh đầu bài. `blog-post-form.tsx` hiện gửi `coverImageSrc: null` khi lưu. Cần duyệt riêng việc cho phép chọn, giữ hoặc gỡ ảnh bìa, thử lưu và mở lại bản nháp trước khi nhập hàng loạt. Mã metadata và JSON-LD đã đọc `coverImage`. Khi có ảnh thật, kiểm tra URL tuyệt đối trong HTML công khai và giữ logo ở `publisher.logo`.

## Bốn bài cần nhóm nội dung xem lại

Các dòng dưới đây lấy nguyên văn từ phần in đậm. Chỉ chuyển những dòng mở đầu mục thành H2 nếu còn phù hợp với bản đang biên tập.

- [Bảng giá tháng 12](https://vinfastvancanh.vn/tin-tuc/bang-gia-xe-may-dien-vinfast-cap-nhat-thang-12-2026) — “Các mẫu có hai phương án mua xe”, “Một số mẫu kèm pin:”.
- [Thông báo đổi xe](https://vinfastvancanh.vn/tin-tuc/thu-xang-doi-dien-vinfast-van-canh-26-27-12-2026-tro-gia-den-1-trieu-dong) — “Những quyền lợi khi mua xe tại sự kiện”, “An tâm khi chuyển đổi sang xe điện”.
- [Hướng dẫn đổi xe](https://vinfastvancanh.vn/tin-tuc/huong-dan-thu-xang-doi-dien-tai-vinfast-van-canh-ngay-26-27-12-2026) — “Cơ hội đổi xe xăng cũ, đón Tết với xe điện”, “Quyền lợi trong sự kiện”. Giữ ba bước theo thứ tự.
- [Khai trương](https://vinfastvancanh.vn/tin-tuc/vinfast-van-canh-chinh-thuc-khai-truong-dai-ly-3s-xe-may-dien-tai-ha-noi) — “Cột mốc mới trên hành trình di chuyển xanh”, “Điểm đến trải nghiệm xe máy điện tại Vân Canh, Hà Nội”, “Đồng hành cùng khách hàng từ bán xe đến chăm sóc sau bán”.

WordBlogEditor hỗ trợ heading nhưng thanh công cụ hiện chỉ có cỡ chữ và in đậm cho cách trình bày này. Nên bổ sung lựa chọn Đoạn văn / H2 / H3 riêng nếu cần. Khi biên tập, kiểm tra bản nháp sau khi lưu và mở lại có thẻ `<h2>` thực, một H1 duy nhất, ngày đăng không đổi. Không chuyển tự động tất cả đoạn in đậm, dòng cập nhật, thông tin liên hệ hay CTA.
