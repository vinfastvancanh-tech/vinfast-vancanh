# Phần 10 — Tích hợp catalog (popup)

**Yêu cầu agent:** *"Làm phần 10 PDP"*

## Goal

Giữ **popup** trên trang chủ; thêm đường vào PDP nội bộ.

## File

- `src/components/marketing/vehicle-catalog.tsx`

## Thay đổi

1. Link **"Xem trang chi tiết sản phẩm"** → `/xe/{slug}` (Next `Link`, same tab).
2. Giữ (hoặc thu gọn) link ra VinFast: `vinfastSourceUrl` — nhãn gợi ý: "Xem trang chính hãng" (phụ).
3. Nút "Tư vấn mẫu xe này" → `#lienhe` + đóng dialog (như hiện tại).

## Không đổi

- Grid card, filter, popup chọn màu trong dialog.

## Kiểm tra

- [ ] Mọi xe trong catalog có `slug` publish → link không 404.
- [ ] Popup vẫn mở từ "Chi tiết" trên card.

## Phụ thuộc

Phần 1 (route tồn tại).