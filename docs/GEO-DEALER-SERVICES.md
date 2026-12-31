# Dịch vụ xe máy điện trong ba bài hướng dẫn đại lý

Bản gốc `142b300525f4451835059d8f760e4e0a7b244bef` đã có `MotorcycleDealer` và `Article`. Trường tác giả và nhà xuất bản chưa diễn tả được đối tượng của bài và nơi khách có thể tiếp cận dịch vụ. Bản này bổ sung đúng một `Service` trong `Article.about` trên mỗi bài đã đối chiếu.

| Bài đã đối chiếu | serviceType |
| --- | --- |
| [Mua xe tại đại lý 3S](https://vinfastvancanh.vn/tin-tuc/mua-xe-may-dien-vinfast-tai-van-canh-hoai-duc-ha-noi-den-dai-ly-3s-o-dau) | Bán xe máy điện VinFast |
| [Lái thử tại Vân Canh](https://vinfastvancanh.vn/tin-tuc/lai-thu-xe-may-dien-vinfast-tai-van-canh-ha-noi) | Lái thử xe máy điện VinFast |
| [Bảo dưỡng tại đại lý](https://vinfastvancanh.vn/tin-tuc/bao-duong-xe-may-dien-vinfast-tai-ha-noi-khi-nao-nen-den-dai-ly-3s) | Bảo dưỡng xe máy điện VinFast |

- `Service.url` trùng canonical bài, `Service.@id` thêm `#service`. Giữ nguyên định danh `#article`, ngày đăng và metadata. `provider` và `availableChannel.serviceLocation` chỉ trỏ về cùng `/#dealer` sẵn có. `MotorcycleDealer` thuộc cả hai nhánh Organization và Place.
- Mã dùng bài công khai đang hiển thị. Không có truy vấn DB, yêu cầu mạng hay cache bổ sung. Không đưa mô tả dịch vụ lên toàn bộ trang hoặc thêm địa điểm, phạm vi phục vụ, giá, khuyến mãi, tồn kho, đánh giá hay chứng nhận.
- Danh sách slug liên kết từ trang xe và điều kiện xuất dữ liệu có cấu trúc dùng chung `src/features/marketing/lib/dealer-guides.ts`. Chỉ xuất khi slug, tiêu đề đã đối chiếu và cụm xác nhận trong đoạn giới thiệu còn khớp. Nếu CMS thay đổi, rà lại nội dung hiển thị trước khi cập nhật điều kiện. Cần kiểm tra thủ công nếu chỉ thay thân bài hoặc thay đổi dịch vụ thực tế mà giữ nguyên tiêu đề và đoạn giới thiệu.
- Tài liệu tham khảo gồm [Article.about](https://schema.org/about), [Service](https://schema.org/Service), [ServiceChannel](https://schema.org/ServiceChannel), [MotorcycleDealer](https://schema.org/MotorcycleDealer) và [nguyên tắc dữ liệu có cấu trúc của Google](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). Dữ liệu giúp phân biệt chủ đề và liên hệ với thực thể đại lý. Không bảo đảm kết quả nhiều định dạng, thứ hạng hoặc được AI trích dẫn.

## Kiểm chứng

- Đối chiếu HTML công khai của ba URL trên trước sửa và kiểm tra không có `Service` trùng. So khớp 504 tệp nguồn, cấu hình, phụ thuộc khóa, kiểm thử và tài nguyên với cây Git trước khi sửa.
- Node 20.20.2, pnpm 9.15.0, Next 16.2.9. Đạt `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm exec tsc --noEmit --incremental false`, ESLint trên bốn tệp TypeScript thay đổi, `pnpm test` 89/89 gồm hai ca mới. Build còn cảnh báo quy ước middleware và phạm vi truy vết tệp liên quan đến media.
- Đạt `python3 -m unittest discover -s tests` 23 ca, `python3 scripts/test_indexnow_delta.py` 8 ca với dữ liệu giả và `python3 scripts/geo-release-gate.py --selftest`. Không gửi yêu cầu lập chỉ mục.
- Staging cô lập trên loopback, `next start` với PostgreSQL 19. Dùng đường dẫn từ sitemap, tiêu đề, đoạn giới thiệu và ngày công khai của ba bài, dữ liệu mẫu cho các phần còn lại. 61/61 trang HTTP 200, chỉ ba bài trên có dịch vụ. Cả ba khớp canonical, ngày đăng và một định danh đại lý cho cả nhà cung cấp lẫn địa điểm. Đủ 69 liên kết từ 23 trang xe. Chromium 390 px chặn kết nối ngoài và yêu cầu ghi, chạm 3/3 liên kết từ Evo tới đúng bài, kiểm tra lại JSON-LD trong DOM.
- Chuyển lần lượt từng bài trên DB thử sang nháp, cả ba trả HTTP 404, không có tiêu đề bài, Article, Service hay liên kết tương ứng trên Evo. Xuất bản lại khôi phục dịch vụ. Khi đổi tiêu đề hoặc bỏ cụm xác nhận trong đoạn giới thiệu trên DB thử, vẫn có Article và không còn Service.
- Không triển khai, không chỉnh CMS thật. Chưa kiểm tra kết quả tìm kiếm hoặc trích dẫn sau triển khai.
