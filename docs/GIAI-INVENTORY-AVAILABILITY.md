# Tồn màu cửa hàng — phương án kiểm tra và hiển thị an toàn

## Trạng thái và giới hạn

Bản này là **ứng viên**, không phải cấu hình đang chạy. Không có dữ liệu tồn thực, URL/ID bảng riêng, quyền truy cập, số lượng hay dữ liệu bán hàng trong Git. Không thêm migration hoặc thay đổi gallery/CMS, API công khai, giá, schema Product hay sitemap. Hiển thị mặc định tắt.

Website hiện lưu biến thể màu và ảnh trong gallery; không có cột tồn kho. Giá và gallery là dữ liệu riêng với tồn màu thực tế. Nhóm màu tổng hợp ("Đen", "Xanh Rêu"...) không đồng nghĩa với mã phối màu chi tiết của ảnh/biến thể hãng. Vì vậy không tự đồng bộ ảnh hoặc thay thế swatch đang có.

## Bước 1 — lấy dữ liệu tối thiểu, chỉ đọc

Từ **tab đã được chủ cửa hàng cho phép** Bảng tồn màu, đọc hàng tiêu đề 3 và phần tổng hợp trong C, E:Q; ghép D thành null (không cần đọc tóm tắt D). Không đọc các tab khác, cột khách hàng, giá, bán hàng, hay nguồn ngoài phạm vi. Ngày B2 dùng TODAY(), **không chứng minh tồn mới cập nhật**. Lấy giá trị rời rạc (không sao chép công thức), thời gian đọc thực tế UTC từ hệ thống làm `observedAt` và mốc sửa đổi toàn file do Drive trả về làm `sourceModifiedAt` (chỉ là giới hạn tuổi dữ liệu thô, không chứng minh tab tồn được cập nhật). Nếu không lấy được metadata hoặc đọc lỗi, không tạo candidate.

Đầu vào cục bộ, hạn chế quyền 0600, nằm ngoài kho Git và ngoài thư mục web public. Mẫu cấu trúc dưới đây **chỉ mô tả trường**, không phải dữ liệu thật:

```text
observedAt: thời điểm đọc thực tế UTC ISO-8601
sourceModifiedAt: mốc sửa đổi file UTC ISO-8601
grid: mảng hàng C:Q (15 cột, D = null), đầu là tiêu đề C3:Q3,
      tiếp theo là các dòng tổng hợp và kết thúc bằng dòng Tổng ở cột C
aliases: danh sách { model, slug } đã đối chiếu
publishedSlugs: danh sách slug thật sự đang công khai trên website
```

Script không kết nối Drive và không tăng quyền. Không ghi gì vào bảng.

## Bước 2 — đối chiếu tên và màu

- So sánh tên nhóm **chính xác** sau chuẩn hóa Unicode, chữ hoa/thường và khoảng trắng; không fuzzy, không mặc nhiên ghép tên, không ghép nhiều nhóm vào một slug hoặc tách một nhóm cho nhiều mẫu.
- `EVOMAX → evo`: được chủ cửa hàng xác nhận là cùng mẫu. Chỉ dùng khi slug đó có trong danh sách công khai tại thời điểm đối chiếu.
- **AMIO** chưa xác định có trùng chung AMIO/S/S2; không tự gán, chờ tách nhóm hoặc xác nhận nguồn đáng tin cậy.
- Mô hình chưa có trong website, nhóm không ánh xạ, màu chưa xác định, số lượng bằng 0 hoặc không có dữ liệu: không phát sinh nhận định tồn kho công khai. Không tự diễn giải số 0 thành "hết hàng" do nguy cơ dữ liệu chưa cập nhật. Không ghép tên "Evo" vào các biến thể gần tên.

## Bước 3 — tạo bản chờ duyệt

```bash
python3 scripts/inventory-preview.py /ruta-rieng/input.json \
  --candidate /ruta-rieng/availability-review.json
```

Lệnh đọc đúng định dạng, kiểm tra tiêu đề, số nguyên không âm, tổng từng nhóm, dòng Tổng cuối, ánh xạ duy nhất, đối chiếu danh sách slug công khai và tuổi dữ liệu. Dòng SKU chi tiết không dùng để suy ra nhóm; bảng gốc vẫn là nguồn tổng hợp có trách nhiệm. Nếu dữ liệu sai hoặc thiếu timestamp, trả lỗi, không xuất snapshot. File candidate mới có quyền 0600, không ghi đè. Terminal chỉ báo số nhóm và tên nhóm chưa ghép cho người quản trị; không in số lượng tồn, không đưa giá hay thông tin khách hàng.

Ứng viên chỉ có `observedAt`, `sourceModifiedAt`, `validUntil` và danh sách slug + nhóm màu số lượng dương. Không có số lượng cụ thể. `validUntil` lấy mốc sớm hơn của **12 giờ kể từ đọc** và **24 giờ kể từ mốc sửa toàn file**. Hai mốc phải là UTC hợp lệ và không ở tương lai, mốc sửa không được sau mốc đọc. Thay đổi ở tab khác cũng có thể làm mốc sửa file mới lên: đây chỉ là cổng loại bỏ nguồn già, không chứng minh tồn kho thực mới được cập nhật.

## Bước 4 — staging, duyệt, rồi mới có thể công bố

Chỉ khi chủ website đã duyệt ánh xạ và việc sử dụng dữ liệu công khai, staging nên thử bằng candidate tổng hợp giả lập, không có ID khách hàng. Bản này chỉ cung cấp đọc trên trang PDP động, không có job ghi tự động.

- Mount **riêng tư, read-only** vào container app: `/run/vf-stock/availability.json` (không public/ và không phần build). Không đưa bản nguồn vào VPS hay GitHub. Thay file trên máy chủ bằng thao tác nguyên tử sau khi xem trước/duyệt (không ghi khi còn lỗi).
- Chỉ thêm `VF_PUBLIC_STOCK_ENABLED=true` ở runtime khi kiểm thử staging kết thúc và đã xác nhận cách cập nhật/lỗi/tắt tự động. Mặc định không đặt biến hoặc false. Không đổi Docker compose production trong nhánh ứng viên.
- PDP động đọc file mỗi request, tự kiểm lại thời hạn, định dạng chuẩn, loại màu, slug chính xác, không có field số lượng. Phần thông báo chỉ hiện với model có nhóm màu dương và dữ liệu còn hạn, ví dụ "Nhóm màu ghi nhận còn hàng: … Đối chiếu lúc …; liên hệ xác nhận trước khi đến". Không khẳng định tồn theo thời gian thực.
- File không có, hết hạn, lỗi, nguồn chưa được ánh xạ, không có nhóm màu dương, hoặc bị tắt: không hiện thông báo, vẫn giữ nội dung hiện tại và CTA liên hệ. Không đặt availability InStock/OutOfStock vào JSON-LD, không đổi gallery, thông số, giá hay số lượng.
- **Tuyệt đối không công khai số lượng tồn**, kể cả HTML ẩn, serialized props/RSC, API, metadata, JSON-LD, initial-state/hydration props hoặc GA4/Ads. Chỉ ghép nhóm màu dương đã đối chiếu và giờ đối chiếu vào SSR; không chuyển toàn snapshot ra trình duyệt.
- Rollback: tắt biến runtime + remove mount / rollback bản triển khai, không mất thông tin DB hoặc sửa giá. Tắt công bố nếu nguồn lại không chắc chắn. Không duyệt snapshot cũ. 

## Kiểm thử

```bash
python3 -m unittest discover -s tests -p test_inventory_preview.py
node --experimental-strip-types --test tests/inventory-availability.test.mjs
```

Kiểm thử gồm thời gian UTC không hợp lệ, nguồn cũ/tương lai, tổng sai, tên trùng, alias trùng hoặc không công khai, không fuzzy, dữ liệu thiếu/0, từ chối kèm theo số lượng/field lạ, file chỉ mới 0600 và export ẩn số lượng. Full Next build và staging thực tế vẫn phải làm trước khi phát hành; chưa bật cờ runtime, chưa thay đổi hoạt động của website.
