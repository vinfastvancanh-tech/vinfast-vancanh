# GEO — điểm chốt phát hành an toàn | 30/12/2026

**Trạng thái:** chuẩn bị mã nguồn và kiểm thử, **chưa phát hành các bản vá đêm 29–30/12**. Không chỉnh nội dung CMS, không phát sinh phí và không gửi yêu cầu tư vấn thật.

## 1. Nguồn phát hành

| Thành phần | Ref đã xác minh | Trạng thái |
|---|---|---|
| Mốc code đã ghi nhận triển khai lúc 17:31 29/12 | `3dbb4b43f20c2fb64594f9764c92a948a9d13399` | Cần đối chiếu lại image/revision thực chạy VPS |
| Mobile conversion | `giai/mobile-conversion-20261229`, `1b099025f6c225c6e2e5ac9f6d61e5e0d00cd11f` | 9 file, sửa 5 vấn đề đã kiểm thử; chưa deploy |
| HTTPS headers | `giai/public-https-headers-20261229`, `94dcea234d7dcfd97a3af92b482e5f06bd01d4cf` | 3 file thêm trên mobile; chỉ bật Nginx riêng sau kiểm TLS |
| Release gate | `giai/geo-release-gate-20261230`, `b542bbfdf5c374ea46386ec7447cf6228247375c` | 1 script thêm trên HTTPS; chưa deploy |

Đối chiếu GitHub 03:53 ngày 30/12: trước commit tài liệu này, nhánh release gate vượt mốc 3dbb4b43 đúng 3 commit/13 file, không bị thiếu commit; `main` ở `02578a9a066d8462c6eef17a1bce50a9cf352ed7`, chậm 37 commit so với nhánh ấy. **Không lấy main cũ để deploy, không cập nhật main một cách mù quáng.** Trạng thái chạy thực tế chưa xác minh được vì SSH chưa kết nối; website công khai vẫn đáp ứng.

## 2. Checklist trước triển khai (bắt buộc)

- [ ] Xác minh kết nối VPS và dấu vân tay máy chủ qua thông tin quản trị đã cấp; tuyệt đối không bỏ qua kiểm tra host key.
- [ ] Tại thư mục deployment thực tế, kiểm tra `docker compose ps`, image ID/digest và label revision của container app (chỉ các trường cần thiết; không in toàn bộ inspect có thể chứa biến môi trường). Đối chiếu đúng ref trên GitHub và cấu hình compose/override thật. Nếu không khớp, tạo candidate tích hợp từ revision thực, không ghi đè cấu hình production.
- [ ] Lưu snapshot trước khi release bằng [release gate](../scripts/geo-release-gate.py); phải exit 0. Ví dụ:

```bash
python3 scripts/geo-release-gate.py --selftest
python3 scripts/geo-release-gate.py https://vinfastvancanh.vn --output before.json
```

- [ ] Xác minh tập URL trước release, hiện mốc 61 (36 bài, 23 PDP, trang chủ và tin-tuc), SHA-256 URL sorted newline `e8d1a6bb40c17096c836bc4d70042a8d0013c5de8fa5024c668ec1e8fe5a4032`. Nếu khác do bài/xe được thêm có chủ ý, lập baseline mới; không khôi phục URL tạm hoặc xóa bài. Công cụ không kiểm hết nội dung CMS hoặc xác nhận index.
- [ ] Kiểm tra bản sao lưu PostgreSQL, media, cấu hình release và khả năng rollback; giữ digest image cũ. Sao lưu đúng nơi đã được chủ sở hữu cho phép, không gửi DB/lead/key sang Drive lạ hoặc dịch vụ mới. Không chạy seed/update dữ liệu hoặc migration không cần thiết. Không chạy `docker compose down -v`, reset DB hay xóa upload.
- [ ] Build đúng candidate đã tích hợp (không dựa vào branch name đang thay đổi); lưu SHA/digest, review file thay đổi, kiểm TypeScript/ESLint/Node/Python, build Next. Chạy staging cách ly đúng schema DB/Redis với dữ liệu giả; không dùng phiên hoặc lead thật. Kiểm nút gọi, chỉ đường, giữ mã xe khi mở form, staging form khi mất mạng, rate limit, consent và không gửi dữ liệu cá nhân tới đo lường.
- [ ] Kiểm đúng slug cũ, sitemap/canonical/ảnh trên staging bằng gate nếu đủ điều kiện; với canonical production có thể dùng `--canonical-origin https://vinfastvancanh.vn`. Không bật quảng cáo hoặc analytics trước đồng ý.
- [ ] Chỉ thay image app nếu mọi điều kiện đạt; bảo toàn volume, cấu hình và DB. Không thay Nginx cùng lúc một cách vô điều kiện. Hướng dẫn compose gốc: [DOCKER-COMPOSE.md](DOCKER-COMPOSE.md); điều chỉnh theo stack thật đã xác minh, không chạy ví dụ mù.

## 3. Sau triển khai

```bash
python3 scripts/geo-release-gate.py https://vinfastvancanh.vn --against before.json --output after.json
```

- [ ] Exit 0, không mất URL, không lỗi canonical/JSON-LD/H1, không mất CTA, labels hoặc OG ảnh kiểm được. `--allow-added` chỉ dùng khi có URL thêm đã duyệt; không chấp nhận URL mất.
- [ ] Health/DB, admin login, CMS danh sách bài/xe và URL gốc Feliz, nội dung/ảnh cũ, redirect cũ; không gửi form production để kiểm. Nếu lỗi mới hoặc mất dữ liệu, dừng và rollback image cũ đã ghi nhận; hậu kiểm lại trước khi chốt. Giữ dữ liệu CMS trên volume, không phục hồi DB bừa gây mất cập nhật.
- [ ] HTTPS: [DEPLOY-VPS-SECURITY.md](DEPLOY-VPS-SECURITY.md) là hạng mục riêng. Xác minh chain TLS gốc (không chỉ chứng thư proxy), gia hạn, server block ngăn chồng header, `nginx -t`, rollback trước khi opt-in HSTS thử 300s. Không bật CSP/includeSubDomains/preload. Không cho phép quyền training/crawler thay đổi.
- [ ] GA4 đúng property VinFast Vân Canh - Website, measurement ID G-RN0PMKXK6R. Key event `generate_lead` đã có; custom dimension event-scoped `placement` đã lưu (landing, vehicle_detail, article). Không gửi event thật chỉ để kiểm. GA4 báo chưa nhận dữ liệu 23–29/12, khác với kết luận không có khách; kiểm cấu hình build consent-gated, chỉ đọc aggregate sau khi có dữ liệu thực. Dùng UTM chuẩn tại [GIAI-UTM-28-12-2026.md](GIAI-UTM-28-12-2026.md), để URL chính Google Business canonical.

## 4. Bằng chứng hiện có, giới hạn

- Codex mobile báo 69/69 Node, 14/14 Python, TypeScript/ESLint/build, Chromium hai màn hình, DB/Valkey cô lập và 3 lead giả chỉ staging. Không xác minh gọi/Maps app/iPhone thật.
- 23/23 PDP công khai khớp giá hiển thị, VND, Offer/canonical; 8/8 phương án thuê pin riêng; không tuyên bố tồn kho thiếu căn cứ. Chưa đối chiếu lại tồn kho thực.
- 30/30 GET mô phỏng 6 UA trên 5 mẫu trả 200; 18 HTML index/follow/canonical đúng. Không đồng nghĩa crawler thật đã đến hoặc AI trích nguồn.
- Gate: fixture pass; lần đầu kiểm 61 URL và 59/59 ảnh cùng site, 60 trang đạt, 1 báo sai canonical trang chủ do dấu slash. Đã sửa parser và kiểm riêng trang chủ đạt; lần chạy toàn bộ bản sửa timeout lấy sitemap. **Chưa có lần chạy toàn bộ bản cuối pass; chạy lại trước cutover.**
- Cốc Cốc Search: chờ xác thực đã gửi đề nghị duyệt trước đó, chưa xác nhận nộp URL; không nộp lại khi chưa xác thực. Apple Maps hoãn; locator hãng anh đã gửi; Bing Places chờ PIN thư giấy. Không lặp gửi index/sitemap.
