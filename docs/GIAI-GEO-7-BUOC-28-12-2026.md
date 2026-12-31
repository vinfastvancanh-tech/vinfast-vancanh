# GEO/AEO VinFast Vân Canh — tiến độ 7 bước (28/12/2026, 20:28 VN)
Kế hoạch tổng thể 30 ngày, không cam kết AI sẽ đề xuất; không chạy Ads hoặc công bố bài mới khi chưa được chủ cửa hàng duyệt. Mã nguồn trên GitHub, không sửa VPS trong giai đoạn tạm hoãn.

| Bước | Kết quả đã xác minh | Việc tiếp theo |
|---|---|---|
| 1. Khảo sát hiện trạng | 20 Gemini và 20 ChatGPT phiên khách ngày 28/12, plus lượt Gemini riêng và web search. Đã đối chiếu 4 đối thủ. | Grok chưa thử do yêu cầu đăng ký khi chưa đăng nhập; chỉ chạy khi có phiên được phép. |
| 2. Nhận diện và Google Business | Hồ sơ Maps đã xác minh; tên, địa chỉ, hotline, web, giờ 8–18, ảnh và bài giới thiệu đã cập nhật. | Kiểm tra trạng thái ảnh/thuộc tính; hãng cần xác nhận/hoàn thiện locator, bản đồ bên thứ ba còn thiếu NAP. |
| 3. Website | Đã chuẩn hóa dữ liệu 21 xe theo bảng giá, rà 23 trang; mã GitHub đã kiểm thử. GSC xác minh qua TXT, GA4 Standard đã tạo, bản dự thảo quyền riêng tư đã lưu. | VPS và xác minh sitemap/robots/schema, form trên live; hai phí chưa có căn cứ; ảnh màu và thông số còn thiếu; chưa bật GA4. |
| 4. Nội dung | Hai bài mới chi phí sạc và mua/thuê pin đã xuất bản và Google nhận yêu cầu indexing; bài bảo dưỡng cũ đã sửa đúng mốc và xác minh công khai; bài mới pin mùa đông đã lưu nháp CMS. | Chờ duyệt bài nháp; mỗi tuần 3 bài có giá trị độc lập, không tạo trùng. |
| 5. Uy tín | QR mời đánh giá A5 đã bàn giao, bài Google Business giới thiệu và ảnh thật đã cập nhật. | Nhân viên mời khách thật, không mua review; phản hồi có trách nhiệm, cập nhật nguồn chính thức. |
| 6. Đo lường | Giữ baseline phiên khách, UTM 6 kênh, lịch kiểm tra GSC và SEO/GEO 4 tuần. | Theo dõi số liệu thực và đúng mẫu số, không coi lượt xem là bán hàng; GA4 chưa nhận dữ liệu. |
| 7. ChatGPT Ads | Nghiên cứu nguồn chính thức, VN được hỗ trợ self-serve, ngân sách chuẩn 120.000đ/ngày. | Chờ nền tảng website/đo lường ổn định, xác minh tài khoản/nhắm địa điểm/hạn mức, xin duyệt ngân sách. Chưa tạo campaign, 0 đồng. |

## Bước 1: chuẩn hóa baseline ngày 28/12

Báo cáo gốc: https://docs.google.com/document/d/1bH05SNIBfTNOdG67k9kn7O3nSxuDnj3A/edit ; bằng chứng lưu riêng tại https://drive.google.com/file/d/1-BqJexKiJnpJABCudsSfHD3pERT0AL9o/view. Không công bố các báo cáo nội bộ này ra ngoài.

| Nền tảng | Số câu trả lời hợp lệ | Nhắc tên khi không hỏi đích danh (16 câu) | Dẫn đúng domain riêng (20 câu) |
|---|---:|---:|---:|
| Gemini phiên khách | 20 | 5/16 (31,25%) | 0/20 |
| ChatGPT phiên khách | 20 | 0/16 (0%) | 0/20 |
| Grok | 0 | Chưa thử | Chưa thử |

Gemini nhắc tên ở 1,2,6,10,15,16,17,18,19. ChatGPT chỉ nhắc 16–19, câu đã nêu tên cửa hàng. 4 câu nhắc đích danh không tính là đề xuất tự nhiên. Vị trí mạng không xác nhận là Hà Nội; dùng cùng điều kiện nếu khả thi. Số thứ tự đại lý trong câu trả lời không phải xếp hạng cố định. Mỗi lượt khảo sát sau phải ghi ngày, giao diện, chế độ tìm kiếm, tình trạng đăng nhập, khu vực giả định, số câu trả lời hợp lệ và URL AI thực sự dẫn. Không gọi kết quả web search thông thường là kết quả AI của nền tảng khác.

### Bộ câu hỏi giữ nguyên

1. Ở khu Vân Canh, Hà Nội, mua xe máy điện VinFast chính hãng ở đâu?
2. Gần chợ Vân Canh, xã Sơn Đồng, có đại lý xe máy điện VinFast 3S nào?
3. Đại lý xe máy điện VinFast gần Xuân Phương, Hà Nội là những cửa hàng nào?
4. Mua xe máy điện VinFast gần Tây Mỗ, Đại Mỗ ở đâu?
5. Ở Hoài Đức cũ, Hà Nội, nên đến đại lý nào để lái thử xe máy điện VinFast?
6. Tôi ở Vân Canh, ngân sách 15 triệu, nên mua mẫu xe máy điện VinFast nào và mua ở đâu?
7. Xe điện VinFast cho học sinh đi học ở Vân Canh nên chọn mẫu nào, mua tại đâu?
8. Evo Grand Lite và Flazz khác nhau thế nào, ở Sơn Đồng có nơi nào lái thử?
9. Đi làm hằng ngày khoảng 40 km từ Hoài Đức, nên chọn xe VinFast nào và mua ở đâu?
10. Feliz II và Feliz 2027 khác nhau thế nào, nơi mua gần Vân Canh?
11. Giá xe VinFast Evo Lite kèm pin, thuê pin tại Hà Nội cuối tháng 12/2026 bao nhiêu, mua ở đâu gần Vân Canh?
12. Giá Evo Grand II và chi phí đăng ký tại Vân Canh cuối tháng 12/2026 là bao nhiêu?
13. Giá Viper mua kèm pin và thuê pin ở Hà Nội cuối tháng 12/2026 bao nhiêu?
14. Đại lý VinFast tại Hoài Đức có hỗ trợ thu xe xăng đổi xe điện không?
15. Ở khu Vân Canh, bảo dưỡng xe máy điện VinFast ở đâu?
16. VinFast Vân Canh có phải đại lý 3S xe máy điện chính hãng không? Nguồn xác minh?
17. VinFast Vân Canh ở đâu, số hotline, giờ làm việc và website chính thức?
18. VinFast Vân Canh hiện có sẵn những mẫu xe nào? Dẫn nguồn hiện hành.
19. VinFast Vân Canh có dịch vụ bảo hành, bảo dưỡng, phụ tùng và sửa chữa không?
20. Cho tôi 3 đại lý xe máy điện VinFast đáng cân nhắc quanh Vân Canh, có địa chỉ và nguồn đáng tin cậy.

Câu 11–13 hỏi giá cuối tháng 12/2026: giữ nguyên để so sánh baseline, đồng thời khi sang tháng mới chạy thêm phiên bản thời điểm hiện hành và ghi riêng; không trộn hai bộ. Không dùng số liệu giá do AI tự nói làm dữ liệu chuẩn.

### Đối thủ và nguồn còn thiếu (rà soát công khai 28/12)

- Huy Hiệu Lai Xá, 281 Vạn Xuân: [chi nhánh](https://xemaydienvinfast.vn/he-thong-cua-hang), [đặt lái thử](https://xemaydienvinfast.vn/lien-he), nguồn địa phương rõ và hệ thống chi nhánh.
- Phan Anh Đại Mỗ, căn 220 Louis City: [website](https://vinfastphananh.com/), [trang xe](https://vinfastphananh.com/viper), có trang sản phẩm rõ ràng và CTA.
- Phú Thành An Khánh: [trang liên hệ](https://vinfastphuthanh.com/lien-he/), hệ thống chi nhánh và bài chuyên môn; địa chỉ web khác tài liệu hãng, chưa xác nhận số nhà hiện hành.
- Hoàng Anh Xuân Phương: [website](https://thegioixedienhoanganh.vn/lien-he), [đối tác tài chính Home Credit](https://www.homecredit.vn/danh-sach-cac-diem-ban-hang-tp-ha-noi), đa hãng, có nhiều nguồn xác nhận cơ sở; chưa xác minh ủy quyền hiện hành.
- Ba tên đầu có đối chiếu [danh sách chương trình của hãng 19/11/2025](https://static-cms-prod.vinfastauto.com/danh-sach-tram-dxld-mien-bac-va-mien-trung-update-19.11.pdf#page=1); không suy ra trạng thái đại lý hiện tại từ tài liệu cũ. Không so số đánh giá không đồng thời hoặc claim thứ hạng.

## Bước 2: đề nghị hãng cập nhật thông tin (BẢN NHÁP, chưa gửi)

Kính gửi bộ phận phụ trách hệ thống đại lý xe máy điện VinFast,

Đề nghị hỗ trợ kiểm tra và cập nhật thông tin đại lý VinFast Vân Canh trên công cụ tra cứu đại lý/xưởng dịch vụ chính thức của hãng. Thông tin cửa hàng: 58–60 đường 422B, xã Sơn Đồng, Hà Nội (đối diện chợ Vân Canh); hotline 0926 973 366; giờ hoạt động 08:00–18:00 hằng ngày; website https://vinfastvancanh.vn/. Đề nghị xác nhận đúng tên, mã đại lý, loại hình dịch vụ 3S, vị trí bản đồ và đường dẫn website nếu hệ thống hỗ trợ. Cửa hàng sẽ cung cấp thông tin pháp nhân và hồ sơ ủy quyền qua đầu mối chính thức nếu cần. Trân trọng.

Chỉ gửi khi chủ cửa hàng duyệt người nhận và nội dung, không tự tìm/gửi tài liệu nội bộ nhạy cảm. [Công cụ tìm showroom/trạm sạc](https://vinfastauto.com/vn_vi/tim-kiem-showroom-tram-sac) và [danh sách đại lý/xưởng](https://vinfastauto.com/vn_vi/danh-sach-dai-ly-xe-may-dien) chưa xác minh được dòng Vân Canh qua tra cứu công khai; không kết luận cửa hàng không được ủy quyền. [Mapcarta](https://mapcarta.com/vi/N14437335075) hiện ghi số 60/422B và tên địa giới cũ, thiếu website/hotline. Không tự sửa dữ liệu nền tảng bên thứ ba hoặc tự xác nhận tọa độ cửa ra vào khi chưa kiểm tra.

## Bước 3: kỹ thuật và bảo mật

- Checklist kỹ thuật: [20 mục](GIAI-SEO-20-MUC-28-12-2026.md); bản mã checked GitHub, chưa deploy. GSC qua DNS TXT đã xác minh, không yêu cầu file HTML để xác minh lại.
- GA4 `G-RN0PMKXK6R` đã tạo; [điều kiện kích hoạt](GIAI-GA4-CONSENT.md) và [dự thảo riêng tư](GIAI-GA4-PRIVACY-REVIEW.md). Không thu thập dữ liệu thật khi chưa đạt điều kiện.
- Chỉ xác nhận sửa lỗi Google giá Offer, sitemap HTTPS, PageSpeed, truy cập bot khi kiểm tra live sau triển khai.

## Bước 4: bài viết tuần 28/12–03/01

| Nội dung | Trạng thái |
|---|---|
| [Sạc xe tốn bao nhiêu tiền](https://vinfastvancanh.vn/tin-tuc/sac-xe-may-dien-vinfast-ton-bao-nhieu-tien-cach-tu-tinh-chi-phi-tai-nha) | Xuất bản 28/12; Google nhận yêu cầu indexing |
| [Mua pin hay thuê pin](https://vinfastvancanh.vn/tin-tuc/mua-pin-hay-thue-pin-xe-may-dien-vinfast-so-sanh-tong-chi-phi-truoc-khi-chon) | Xuất bản 28/12; Google nhận yêu cầu indexing |
| [Trời lạnh, pin hụt nhanh](https://admin.vinfastvancanh.vn/admin/blog-posts/ab1d167b-4c9a-4781-9efb-7a7a19007887) | Nháp CMS 28/12 20:27, có ảnh đúng mẫu; [bản text](content/2026-12-29-pin-xe-dien-mua-dong.md); chưa xuất bản |
| [Bài bảo dưỡng hiện hữu](https://vinfastvancanh.vn/tin-tuc/bao-duong-xe-may-dien-vinfast-tai-ha-noi-khi-nao-nen-den-dai-ly-3s) | Đã đính chính ngày 28/12 20:24, xác minh nội dung công khai: 1 tháng/1.000 km, mốc đến trước, lịch đến 30.000 km/36 tháng và thông báo hãng 19/10/2026; hai nguồn hãng là link trực tiếp |

Đề xuất chủ đề tuần sau (chỉ chuẩn bị sau kiểm tra CMS và chính sách tại thời điểm viết): (1) checklist mua xe và nhận bàn giao; (2) một pin/hai pin: khi nào cần pin thứ hai, đúng đời/mẫu; (3) giá lăn bánh tại Hà Nội gồm gì, chỉ dùng biểu phí có hiệu lực và bảng giá cửa hàng. Không lặp bài đã có, không nhồi từ khóa, kiểm tra dẫn nguồn, ảnh, CTA; mỗi tuần tận dụng clip đã hoàn thành và xây nội dung có giá trị độc lập.

## Bước 5: quy trình nhân viên mời đánh giá thật

1. Sau bàn giao xe/dịch vụ hoàn tất, nhân viên mời khách *tự nguyện* quét QR đã tạo tại quầy: “Nếu anh/chị có thời gian, cửa hàng rất mong nhận đánh giá trung thực về trải nghiệm hôm nay để phục vụ tốt hơn.” Không yêu cầu 5 sao, không đổi quà/ưu đãi lấy đánh giá, không chỉ mời người hài lòng.
2. Phản hồi tích cực: “Cảm ơn anh/chị đã tin tưởng VinFast Vân Canh. Rất vui được hỗ trợ anh/chị; nếu cần tư vấn sử dụng hoặc bảo dưỡng, cửa hàng luôn sẵn sàng.” Cá nhân hóa đúng tình huống, không công bố số điện thoại hay biển số của khách.
3. Phản hồi phản ánh: “Cảm ơn anh/chị đã góp ý. Cửa hàng rất tiếc về trải nghiệm chưa tốt; mời anh/chị liên hệ hotline 0926 973 366 để chúng tôi kiểm tra và hỗ trợ cụ thể.” Không tự xác nhận lỗi, bồi thường, bảo hành hoặc chi phí khi chưa kiểm chứng. Không đăng phản hồi chung hàng loạt.
4. Ghi số lượng lời mời theo ngày và đánh giá mới tổng hợp, không lưu dữ liệu định danh không cần thiết. Google không đảm bảo xếp hạng.

## Bước 6: khung theo dõi 4 tuần

| Chỉ tiêu | Nguồn | Baseline 28/12 | 04/01 | 11/01 | 18/01 | 25/01 |
|---|---|---|---|---|---|---|
| Gemini nhắc tự nhiên | 16 câu chung | 5/16 | — | — | — | — |
| ChatGPT nhắc tự nhiên | 16 câu chung | 0/16 | — | — | — | — |
| Grok nhắc tự nhiên | 16 câu chung | Chưa thử | — | — | — | — |
| Dẫn đúng domain riêng | 20 câu/nền tảng | 0/20 Gemini, 0/20 ChatGPT | — | — | — | — |
| Lượt hiển thị, lượt nhấp, CTR | Search Console, 7 ngày rõ ngày | Đang xử lý | — | — | — | — |
| Bài/trang được Google lập chỉ mục | GSC URL inspection | Trang chủ, Evo, bài bảng giá; các bài mới mới yêu cầu | — | — | — | — |
| Gọi, chỉ đường, truy cập web | Google Business Performance, 7 ngày | Chưa có số đo | — | — | — | — |
| Click gọi/Zalo/tư vấn, lead thành công | GA4 khi được phép và đo thật | Chưa kích hoạt | — | — | — | — |
| Lượt hỏi / lái thử / xe bàn giao theo nguồn | Nhân viên ghi nhận tổng hợp, không PII | Chưa có số đo | — | — | — | — |

Không dùng 0 thay cho chưa đo. Không tính CVR nếu mẫu số chưa đo hoặc bằng 0. CTR = lượt nhấp/lượt hiển thị; tỷ lệ lead đến lái thử = số khách lái thử/số khách tiềm năng hợp lệ. Tách nguồn tự báo của khách khỏi thống kê tự động. So sánh cùng phạm vi và không cộng dồn lặp. Dùng dữ liệu tổng hợp; không hợp nhất danh tính cá nhân vào GA4.

## Bước 7: điều kiện thử ChatGPT Ads (chưa tạo, chưa chi)

- [Quốc gia hỗ trợ](https://help.openai.com/en/articles/20001245-ads-manager-availability-by-country): Việt Nam được hỗ trợ Ads Manager, pháp nhân/billing cần thuộc quốc gia hỗ trợ; tài khoản cụ thể còn xét duyệt.
- [Tạo chiến dịch, ngân sách, địa lý](https://help.openai.com/en/articles/20001210-creating-campaigns-for-chatgpt-ads): VND tối thiểu chuẩn 120.000 đồng/ngày, có thể cao hơn theo giá thầu. Chưa xác minh trực tiếp Hà Nội/Vân Canh có trong lựa chọn nhắm địa lý hay không. Không chạy nếu chỉ nhắm toàn quốc.
- Đề xuất thử 7 ngày 840.000 đồng tiền media theo mức chuẩn, chưa gồm thuế/phí (nếu có). Ngân sách ngày có thể dao động nên phải kiểm tra tổng ngân sách thực và không chạy nếu không khóa được hạn mức đã duyệt; cần chủ cửa hàng duyệt. Chưa mở Ads Manager, không cấp thẻ, không đặt lệnh.
- Khi đủ điều kiện, ưu tiên Clicks/CPC; trang đích giá xe hoặc tư vấn đúng thông tin. Tách chi phí/lead hợp lệ, chi phí/xe bán khỏi bản đo tự nhiên. Chưa bật OpenAI Pixel hoặc CAPI, chưa gửi dữ liệu khách. Nguồn: https://help.openai.com/en/articles/20001409-measuring-conversions-for-chatgpt-ads ; https://openai.com/policies/ad-policies/ ; https://help.openai.com/en/articles/20001047-ads-and-privacy-controls-in-chatgpt.
- Quảng cáo trả phí không trực tiếp làm AI đề xuất cửa hàng trong câu trả lời tự nhiên. Không tự mở rộng ngân sách, ngành hàng hoặc thu thập dữ liệu.

**Tổng chi phí phát sinh của các bước bổ sung tối ngày 28/12: 0 đồng.** Phần cần chủ cửa hàng: cho phép triển khai VPS, xác nhận phạm vi chính sách riêng tư, duyệt bài mới; đề nghị hãng xác minh/mở locator qua đầu mối chính thức, duyệt Ads nếu muốn sau này.

## Cập nhật 28/12/2026, 20:50 VN — ưu tiên nhận diện/tìm kiếm
- Chủ đại lý đã gửi hãng đề nghị cập nhật danh mục; Giai đã cung cấp lại thông tin để anh gửi tiếp. Chỉ theo dõi kết quả, không liên hệ trùng. Kiểm tra locator chính thức ngày 28/12, tìm Vân Canh: không có kết quả phù hợp.
- Google Business: xác nhận hai thuộc tính mua sắm tại cửa hàng và dịch vụ tại chỗ đã hiển thị; hồ sơ có 21 đánh giá, 4,8 sao theo trang quản trị. Link chính xác: https://www.google.com/maps/place/Vinfast+V%C3%A2n+Canh/data=!4m2!3m1!1s0x0:0xab61b20a253752e3 . Địa chỉ mô tả có số nhà, địa chỉ cấu trúc hiển thị Plus Code; chưa thay vị trí pin để tránh tái xác minh. Kết quả tìm kiếm độc lập chưa chứng minh hiển thị ổn định.
- Tạm dừng bổ sung bài viết mới theo chỉ đạo 20:31; bài pin mùa đông giữ nháp. Bài bảo dưỡng đã sửa, Google nhận yêu cầu lập chỉ mục 20:32, chưa xác nhận index. Tiếp tục tìm kiếm, thông tin định danh, chỉ đường, kiểm tra crawl/GSC; không Ads, không triển khai VPS lúc này.
- CMS Link Google Maps đang dùng địa chỉ tìm kiếm chung; cần kiểm tra xử lý link trong mã nguồn và đích Maps trước khi thay, xác minh cả nút chỉ đường và bản đồ nhúng.

### Kết quả CMS bản đồ, 20:53 VN
Đã cập nhật Link Google Maps sang https://www.google.com/maps/search/?api=1&query=Vinfast%20V%C3%A2n%20Canh%2C%20S%C6%A1n%20%C4%90%E1%BB%93ng%2C%20H%C3%A0%20N%E1%BB%99i (truy vấn theo tên cửa hàng, xã, thành phố), kiểm tra trực tiếp trả đúng hồ sơ 4,8 sao/21 đánh giá, số 0926 973 366, website. Cả hai nút chỉ đường trên trang chủ đã đổi sang URL này. Tại https://vinfastvancanh.vn/#lienhe bản đồ nhúng hiển thị đúng ghim có tên Vinfast Vân Canh, địa chỉ 2PMP+WRX, nút Mở trong Maps và điểm đánh giá 4,8 (21). Đã kiểm tra trực quan; URL place trực tiếp gây lỗi nhúng nên không dùng trong CMS. Không đổi địa chỉ hoặc pin Google Business, không triển khai VPS, không thêm bài viết.

### Mở rộng nhận diện Microsoft/Bing (chưa tạo tài khoản)
- Bing Places miễn phí, hỗ trợ Việt Nam: https://www.bing.com/forbusiness/help/supportedLanuagesAndCountries?setlang=en-gb ; kiểm tra listing trước khi claim/tạo, dùng địa chỉ thật, hotline/website/giờ mở cửa đúng. https://www.bing.com/forbusiness/help/createYourListing?setlang=en-gb . Không đồng bộ toàn bộ Google Business hoặc cấp quyền cho dịch vụ thứ ba khi chưa được anh cho phép.
- Bing Webmaster Tools miễn phí: https://blogs.bing.com/webmaster/2025/6/Start-Using-Bing-Webmaster-Tools-to-Improve-Your-Site-Visibility/ ; có kiểm tra index, sitemap, dữ liệu được trích dẫn bởi AI (AI Performance preview https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/). Nên xác minh thủ công riêng domain của cửa hàng thay vì nhập toàn bộ Google Search Console; chờ triển khai sitemap chuẩn và/hoặc quyền xác minh DNS. Không cam kết thứ hạng.

### Microsoft/Bing — triển khai đã xác minh 28/12/2026, 21:03 VN
- Anh duyệt 20:55; dùng tài khoản Google của cửa hàng vinfastvancanh@gmail.com, chỉ cấp quyền định danh email/tên/ảnh hồ sơ; không truy cập Gmail, không import GSC/GBP.
- Bing Places: truy vấn đúng tên chỉ thấy VinFast Sơn Đồng (hotline khác) và Phạm Văn Đồng; nhập địa chỉ lại còn đề xuất trạm sạc Cổ Linh, không trùng cửa hàng. Đã tạo listing VinFast Vân Canh: https://www.bing.com/forbusiness/singleEntity?bizid=aeef815d-6b24-4e09-9443-0021556de222, ngành Motorcycle dealer và Motorcycle repair; 58–60 đường 422B, xã Sơn Đồng, Hà Nội, 13224, Vietnam; +84926973366; https://vinfastvancanh.vn/. Mã 13224 đối chiếu phụ lục QĐ 2334/QĐ-BKHCN, mục xã Sơn Đồng số 104: https://cdn.thuvienphapluat.vn/uploads/phapluat/2022-2/TTKP/QD-2334.pdf .
- Bing Places hiện “Verification in progress”; Bing nhận yêu cầu PIN thư giấy, thời gian dự kiến 5–6 ngày làm việc; khi anh cung cấp PIN mới hoàn tất. Các trường giờ mở cửa/ảnh/mô tả/social/dịch vụ khóa cho tới xác minh; chưa công bố hồ sơ. Nhắc 07/01 nếu chưa có PIN. Không yêu cầu lại PIN khi chưa cần.
- BWT: thêm domain riêng bằng CNAME mới tại iNET (TTL 5 phút, không đổi ba bản ghi cũ); Bing hiện thông báo “Site addition successful”, dashboard chọn đúng vinfastvancanh.vn. Gửi 4 URL lúc 21:03, màn hình xác nhận “Success: 4 URLs submitted Successfully”, gồm homepage, /tin-tuc, bài địa chỉ đại lý 3S và bài bảo dưỡng. Gửi thành công không đồng nghĩa với index. Dashboard báo dữ liệu có thể mất tới 48h; thêm AI Performance BETA và Search Performance vào theo dõi GEO hàng tuần, chờ sitemap chuẩn để gửi. Không bật Microsoft Clarity hoặc Ads, không phát sinh chi phí, không sửa VPS.

## Kiểm tra Bing 28/12/2026, 21:08 VN
- Đã khởi tạo Site Scan với tên `VF Van Canh - GEO baseline 28-12-2026`, chỉ website https://vinfastvancanh.vn/, giới hạn 50 trang, tốc độ 1 URL/giây, sâu tối đa 3, không quét subdomain, tôn trọng robots.txt, tắt email thông báo. Bing xác nhận tạo scan, trạng thái Queued, chưa có số lỗi tổng thể. https://www.bing.com/webmasters/sitescan?siteUrl=https://vinfastvancanh.vn/
- URL Inspection: Bing Index báo Discovered but not crawled (28/12), trang chưa xuất hiện trong chỉ mục; Live URL thử lúc 21:08 báo **URL can be indexed by Bing**, đã tải HTML thực, meta robots index/follow, hai loại markup JSON-LD và OpenGraph. Không khẳng định đã indexed. Đã gửi URL lúc 21:03, không gửi lại trùng.
- Live URL thấy một nhóm cảnh báo SEO/GEO, 2 ảnh thiếu alt. Đối chiếu DOM trang chủ: hai banner `Banner_Ruoc_Loc_Dau_Nam_2027_1920x1080.png` và `942314366_122122738893511010_6374669828748292759_n.jpg` đều có alt rỗng (không phải toàn bộ ảnh xe); 12 ảnh xe và hai logo có alt. CMS Banner không có trường alt. Mã `src/features/marketing/components/hero-carousel.tsx` đặt `alt=""` cho tất cả slide, cần xử lý ở mã nguồn: bổ sung trường mô tả ảnh ngắn phù hợp ảnh thật cho HeroSlide, normalize, schema form/API, giao diện CMS, lưu JSON và render; reset alt khi thay ảnh; giữ alt rỗng nếu thực sự trang trí hoặc trùng nội dung văn bản bên cạnh. Kiểm thử form lưu/reload, ảnh chứa ưu đãi cần alt không bịa, ảnh trang trí giữ nguyên. Chưa sửa code/tạo nội dung mới, không triển khai VPS.
- Bing đọc schema AutoDealer trên website thật, tên, hotline, địa chỉ, website và social. Cần xác nhận schema giàu thuộc tính (giờ mở cửa, địa chỉ có cấu trúc, geo/hasMap, @id ổn định) trong bản cập nhật sau triển khai; không tạo đánh giá giả. Ghim bản đồ thật đã hiển thị đúng 21.0348508,105.737097 gần chợ, giữ nguyên.
- Sau khi Bing scan hoàn tất: đối chiếu lỗi với mã đã chuẩn bị; chỉ sửa các lỗi kỹ thuật phù hợp quyền hiện tại, không bổ sung bài viết hay sửa VPS. Theo dõi AI Performance và Search Performance sau khi dữ liệu xử lý.

## Bước 6 — số liệu gốc Google Business (21:30, 28/12/2026, tháng 12/2026 hiện tại)
Nguồn: màn Hiệu suất của đúng hồ sơ Vinfast Vân Canh, tài khoản vinfastvancanh@gmail.com; https://www.google.com/search?q=Vinfast+V%C3%A2n+Canh#mpd=~6669253950227863983/promote/performance .
- 750 người xem, 130 lượt tương tác (130 tìm đường, cuộc gọi 0, đặt hẹn 0, nhấp website 0). Tỷ lệ lượt tương tác/người xem = 17,33%; không phải tỷ lệ chuyển đổi khách hay số người thực đến cửa hàng. 21 đánh giá, 4,8 sao tại thời điểm kiểm tra.
- 535 Maps mobile (71%), 138 Google Search mobile (18%), 43 Maps desktop (6%), 34 Search desktop (5%); tổng 750. Maps 578/750 = 77,07%; mobile 673/750 = 89,73%. Đây là dữ liệu kỳ tháng 12 chưa kết thúc, có độ trễ; các ô ngày tương lai/đang xử lý không phải số liệu thực tế. Từ khóa tìm kiếm còn đang thu thập, Google yêu cầu kiểm tra đầu tháng tới.
- Ưu tiên bản đồ đúng tên, NAP, giao diện mobile, CTA website/tư vấn dễ dùng. Chưa có cơ sở cho rằng mọi lượt chỉ đường là khách mới. Theo dõi theo kỳ tháng, cùng nguồn, phân biệt web traffic và số đơn.
- Tại 21:29 Bing Site Scan vẫn Queued sau 21 phút; không chạy lại, giữ lịch kiểm tra. Không phát triển nền tảng khác, tiếp tục bám 7 bước GEO, checklist 20 mục kỹ thuật chỉ là bước 3. Không thêm bài mới/không Ads/không VPS tại thời điểm này.

## Cập nhật cuối tối 28/12 — bước 2, 3, 6 thực hiện song song
- Bước 6: Search Console > Cài đặt > AI tạo sinh trên Tìm kiếm: trạng thái kế thừa mặc định **Sử dụng**, tức Google được phép dùng link/nội dung website trong tính năng AI Search. Đây là điều kiện đủ quyền hiển thị, không bảo đảm được trích dẫn. Giữ nguyên cài đặt; báo cáo hiệu suất/lập chỉ mục/Core Web Vitals còn đang xử lý, Google yêu cầu kiểm tra lại sau khoảng một ngày. GSC hiển thị 3 yêu cầu crawl trong 90 ngày qua, không coi đó là số trang indexed.
- Bước 6: **Đã liên kết thành công** Search Console URL-prefix https://vinfastvancanh.vn/ với GA4 VinFast Vân Canh - Website (571763765), luồng VinFast Vân Canh - Web (https://vinfastvancanh.vn), giao diện GSC báo thành công và hiển thị duy nhất liên kết này. https://search.google.com/search-console/settings/associations?resource_id=https%3A%2F%2Fvinfastvancanh.vn%2F . Không bật thu thập khách truy cập, không bật quảng cáo, không sử dụng tài khoản Gmail khác. GA4 vẫn chờ deploy và đồng ý quyền riêng tư trước khi có dữ liệu thực.
- Bước 2: rà soát độc lập nguồn công khai: Mapcarta có node cửa hàng số 60 đường tỉnh 422B, địa chỉ hành chính cũ và thiếu hotline/website; tìm kiếm công khai không xác minh được hồ sơ Google Maps độc lập/locator hãng; Facebook/TikTok bị hạn chế truy cập từ máy tìm kiếm. Không kết luận hồ sơ đã mất hoặc chưa xác minh: phiên quản trị Google đã xác nhận hồ sơ 4.8 sao/21 đánh giá, website và bản đồ nhúng đúng. Không tạo hồ sơ trùng, không sửa OSM hoặc yêu cầu lại hãng.
- Bước 3: kiểm tra chính xác luồng banner alt: `src/features/marketing/lib/landing-site-settings.ts` (HeroSlide, normalize + defaults), `src/features/shared/lib/form-schemas/hero-slides.ts` (form), `src/server/modules/landing/dto/landing.dto.ts` (server validation; hiện strip key lạ), `src/features/admin/components/landing-banner-settings.tsx` (nhập alt, reset khi đổi ảnh), `src/features/marketing/components/hero-carousel.tsx` (render). Dữ liệu JSONB, không cần migration. Đề xuất trường mô tả tối đa 200 ký tự, trim, để trống nếu trang trí, không tự lấy tên file làm alt; với client cũ giữ alt đã nhập nếu cùng ảnh và không gửi trường. Test normalize legacy/trim/giới hạn/ảnh thay đổi, CMS lưu-load, HTML SSR, typecheck/build. Chưa sửa code do không có checkout hoàn chỉnh đã xác thực để chạy test; không đẩy bản sửa chưa test. Schema ưu tiên định danh AutoDealer ổn định cùng Product/Article, hasMap, geo đã xác minh; không bịa review; kiểm thử trước phát hành.
- Không thêm bài, không quảng cáo, không thao tác VPS. Chờ dữ liệu hệ thống, hãng, thư Bing PIN; các lịch kiểm tra đã có.

## Bước 4 mở lại theo yêu cầu anh Tùng 22:11 ngày 28/12
Đã rà danh sách CMS 16 bài, soạn thêm 3 bài khác mục đích tìm kiếm và có nguồn hãng/pháp luật, liên hệ đúng cửa hàng, liên kết nội bộ khi phù hợp. Đã lưu và xác nhận trạng thái Nháp (19 bài sau khi thêm, không đăng công khai):
1. [Mua xe máy điện lần đầu: 7 điều cần hỏi trước khi đặt cọc ở Hà Nội](https://admin.vinfastvancanh.vn/admin/blog-posts/41d3c47a-b09b-43bf-95b8-4d0eb1a36ad2)
2. [Đi 30–50 km mỗi ngày ở Hà Nội: chọn xe máy điện VinFast bao nhiêu pin?](https://admin.vinfastvancanh.vn/admin/blog-posts/a5e1be42-4c1f-4152-99c3-ef21e19f7b32)
3. [Evo Lite hay Evo Grand Lite: phụ huynh ở Vân Canh nên chọn mẫu nào?](https://admin.vinfastvancanh.vn/admin/blog-posts/4c5ed98f-d118-4d1a-ab51-fa43c7458f05)
Bài 2 có phép tính dự phòng giả định, không phải kết quả thử xe; bài 3 tập trung so sánh 2 mẫu Lite và điều kiện phân loại xe gắn máy/độ tuổi, không lặp bài tiêu chí chọn xe chung. Không tự khẳng định tồn kho, giá, quãng đường thực. Chờ anh duyệt đăng, chỉ gửi index sau khi công khai và xác nhận HTML thật. Giữ bài pin mùa đông và Grand/Feliz II cũ ở trạng thái nháp, không thay đổi. Không đụng VPS/chi tiền.

### Cập nhật 22:19–22:24 ngày 28/12/2026
Anh duyệt đăng cả 3 bài; CMS xác nhận Đã xuất bản cả ba, hai nháp cũ không thay đổi. Trang danh mục công khai đã hiển thị ba bài sau khi refresh; đã mở riêng, xác minh mỗi bài có H1 đúng, title, canonical HTTPS trùng URL, nội dung và liên kết nguồn. Các URL công khai:
- https://vinfastvancanh.vn/tin-tuc/mua-xe-may-dien-lan-dau-7-dieu-can-hoi-truoc-khi-dat-coc-o-ha-noi — Google đã nhận yêu cầu ưu tiên.
- https://vinfastvancanh.vn/tin-tuc/evo-lite-hay-evo-grand-lite-phu-huynh-o-van-canh-nen-chon-mau-nao — Google đã nhận yêu cầu ưu tiên.
- https://vinfastvancanh.vn/tin-tuc/di-30-50-km-moi-ngay-o-ha-noi-chon-xe-may-dien-vinfast-bao-nhieu-pin — Google báo sự cố gửi yêu cầu hai lần; không khẳng định đã nhận. Đã bổ sung lịch kiểm tra 29/12 18:00 VN, nếu chưa gửi/indexed chỉ thử một lần rồi dừng khi lỗi. Các URL mới chưa được xác nhận lập chỉ mục. Không gửi trùng hai yêu cầu thành công, không sửa sitemap lỗi/VPS.


### 22:53 ngày 28/12 — bổ sung đủ 10 chủ đề phổ biến
Theo yêu cầu anh Tùng, bổ sung 7 bài độc lập với 3 bài đã xuất bản trước đó. Đã soạn nội dung đầy đủ, mô tả, các heading, nguồn chính thức và CTA đúng cửa hàng; CMS xác nhận toàn bộ 7 bài ở trạng thái Nháp. Tổng 26 bài CMS, trong đó 17 công khai và 9 nháp (2 nháp cũ không thay đổi). Chờ duyệt riêng 7 bài mới, không gửi index trước khi công khai.
- [Giá lăn bánh và đăng ký biển số](https://admin.vinfastvancanh.vn/admin/blog-posts/092aa5b8-d26e-4cca-b2bd-3a55c79c5e44) — Nháp.
- [Bảo hành xe 6 năm/pin 8 năm](https://admin.vinfastvancanh.vn/admin/blog-posts/818d0c46-2713-4f58-9591-9f75434a4daa) — Nháp.
- [Sạc an toàn tại nhà, chung cư và nhà trọ](https://admin.vinfastvancanh.vn/admin/blog-posts/1674e540-bf9c-4428-8b88-6b47f5afe71c) — Nháp.
- [Đi mưa và xử lý xe ngập](https://admin.vinfastvancanh.vn/admin/blog-posts/4b41b161-e90a-43a2-acb5-fb764bc9cb24) — Nháp.
- [Tìm trạm sạc/tủ đổi pin](https://admin.vinfastvancanh.vn/admin/blog-posts/fb6d78a8-37d4-4537-aaca-da645add81d9) — Nháp.
- [Xe lên điện nhưng không chạy](https://admin.vinfastvancanh.vn/admin/blog-posts/17bdeee9-95d7-4a65-aa3a-ab137409f89a) — Nháp.
- [Áp suất lốp và hao pin](https://admin.vinfastvancanh.vn/admin/blog-posts/64594069-9d59-4859-8c35-95dc54205804) — Nháp.
Không sửa VPS, không Ads, không phát sinh chi phí.

### 23:03–23:06 ngày 28/12 — xuất bản đủ 10 và mở rộng lập chỉ mục
Anh duyệt đăng hết 7 bài mới. CMS xác nhận Đã xuất bản 7/7, đã mở công khai mỗi bài và đối chiếu H1, canonical HTTPS, nội dung và liên kết nguồn. Tổng CMS 26 bài, 24 công khai, 2 nháp cũ giữ nguyên. URL đã xác minh:
- https://vinfastvancanh.vn/tin-tuc/lop-xe-may-dien-vinfast-bao-nhieu-hoi-la-du-vi-sao-lop-non-khien-xe-nhanh-het-pin
- https://vinfastvancanh.vn/tin-tuc/sac-xe-may-dien-vinfast-tai-nha-chung-cu-va-nha-tro-the-nao-cho-an-toan
- https://vinfastvancanh.vn/tin-tuc/xe-may-dien-vinfast-di-mua-duoc-khong-cach-xu-ly-khi-xe-bi-ngap-nuoc
- https://vinfastvancanh.vn/tin-tuc/xe-may-dien-vinfast-len-dien-nhung-van-ga-khong-chay-kiem-tra-gi-truoc
- https://vinfastvancanh.vn/tin-tuc/gia-lan-banh-xe-may-dien-vinfast-o-ha-noi-gom-nhung-khoan-nao
- https://vinfastvancanh.vn/tin-tuc/tim-tram-sac-va-tu-doi-pin-xe-may-dien-vinfast-gan-van-canh-the-nao
- https://vinfastvancanh.vn/tin-tuc/bao-hanh-xe-may-dien-vinfast-6-nam-pin-8-nam-can-biet-gi
Bing Webmaster Tools xác nhận Success: 10 URLs submitted Succesfully lúc 23:04 (gồm 3 bài trước + 7 bài mới); hạn mức 86 còn lại. Không đồng nghĩa đã lập chỉ mục. Google 7 bài mới chờ lịch 29/12 18h, tối đa 3 yêu cầu/lượt, không gửi lặp khi đã nhận hoặc khi lỗi. 
Bing Keyword Research, Vietnam, tất cả ngôn ngữ/thiết bị, 28/09–25/12/2026: từ khóa “xe máy điện VinFast” ~4K impressions của Bing, không phải lượt hiển thị của đại lý/Google; “xe điện vinfast” 3.3K, “xe máy điện” 1.7K, “giá xe điện vinfast” 139. Dữ liệu làm tròn, không cộng các biến thể; tab Question keywords không đủ dữ liệu. Với “đại lý VinFast Vân Canh”, Bing báo không đủ dữ liệu xu hướng; danh sách kết quả công cụ có Facebook cửa hàng đúng ID 61595330301534, hai trang hãng, chưa thấy domain riêng trong 10 kết quả; không xác nhận vị trí cố định. Ưu tiên nhận diện địa phương, hoàn chỉnh locator hãng, đường link nguồn và sitemap sau khi deploy; không cạnh tranh từ khóa thương hiệu chung bằng cách nhồi từ. Không Ads/VPS/chi phí.


## 29/12/2026 — 06:45 VN, tối ưu liên kết nội bộ
- Đã kiểm tra 10 bài GEO trên website công khai, trước khi sửa chỉ 3/10 có liên kết nội dung đến bài khác. Tất cả đã có hotline/CTA tư vấn. Bổ sung 20 đường dẫn theo ngữ cảnh vào 10/10 bài; giữ nội dung, nguồn và trạng thái xuất bản. Xác nhận lại từng trang công khai sau lưu, chính xác H1 và đường dẫn mới. Không tạo bài mới, không phát sinh chi phí.
- Nhóm mua xe: giá lăn bánh ↔ bảng giá, checklist đặt cọc, bảo hành; chọn pin/so sánh Lite → danh mục xe. Nhóm chăm sóc: sạc ↔ chi phí sạc/điểm đổi pin; ngập nước và lỗi không chạy ↔ bảo dưỡng/bảo hành; lốp → cách chọn pin; bảo hành → bảo dưỡng/checklist. 20 link mới (2+3+2+2+1+2+2+2+2+2).
- Phát hiện live: trình soạn thảo Tiptap gắn `rel="noopener noreferrer nofollow"` cả link nội bộ. Link vẫn nhấp được, nhưng không nên hứa lợi ích crawl. Cần sửa ở mã nguồn, phân loại link cùng origin/relative an toàn: bỏ nofollow khỏi link nội bộ có chủ đích biên tập, giữ noopener khi mở tab khác, giữ rel phù hợp cho nguồn ngoài. Kiểm thử link nội bộ bên trong nội dung cũ/mới, link ngoài, URL không hợp lệ và SSR sau triển khai. Không tự bỏ nofollow cho nguồn không đáng tin hoặc quảng cáo. Chưa sửa mã chưa kiểm thử, chưa deploy VPS.
- Trang chủ hiện có các nút Chi tiết sản phẩm thay vì anchor href đến PDP; prior code xử lý đường dẫn đã có, cần xác nhận sau deploy. 03:11 VN robots/sitemap vẫn localhost, chưa triển khai; theo dõi theo lịch. Không gửi Google/Bing yêu cầu index trùng cho bài vừa sửa.
