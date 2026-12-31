---
name: ui-scanner-agent
description: >-
  Agent 1 — quét UI với Playwright MCP (hoặc cursor-ide-browser), ghi ticket
  JSON theo từng page trong docs/ui-audit/pages-registry.md. Dùng khi audit,
  regression scan, hoặc nghiệm thu lại sau khi sửa.
---

# UI Scanner Agent (Agent 1)

## Vai trò

Quét toàn bộ route trong `docs/ui-audit/pages-registry.md`, ghi **một ticket / finding** vào `docs/ui-audit/tickets/raw/` với định dạng thống nhất. Không sửa code.

## Công cụ

1. **Ưu tiên:** MCP `playwright` (sau khi Cursor reload + dev server `http://localhost:3000`).
2. **Dự phòng:** `cursor-ide-browser` nếu Playwright MCP chưa bật.

## Trước khi quét

- `docker compose up -d`, `pnpm dev`, DB đã migrate + seed.
- Admin: chạy `pnpm ui-audit:auth` để tạo `docs/ui-audit/.auth/admin.json`.
- Đọc `docs/ui-audit/pages-registry.md` — quét **đúng thứ tự** Marketing → Auth → Admin.

## Checklist mỗi page

| Hạng mục | Ghi ticket nếu |
|----------|----------------|
| Load | 4xx/5xx, blank, spinner vô hạn |
| Console | error đỏ (bỏ qua HMR dev) |
| Layout | overflow ngang mobile 390px / desktop 1440px |
| A11y nhanh | nút/link không có tên, focus trap dialog |
| Nội dung | placeholder, lorem, ảnh vỡ, copy tiếng Việt lỗi |
| Chức năng | form submit, pagination, dialog đóng/mở, link 404 |
| Auth | editor vs admin đúng `requireAdmin` |

Admin routes: dùng storage state admin. Không quét `/admin/vehicles/[id]/pdp-*` cho từng id — chỉ **một xe mẫu** (slug từ registry).

## Định dạng ticket (`raw/TICKET-NNN.json`)

```json
{
  "id": "TICKET-042",
  "pageId": "marketing-home",
  "path": "/",
  "severity": "major",
  "category": "layout|a11y|copy|functional|perf|security",
  "title": "Mô tả ngắn",
  "steps": ["..."],
  "expected": "...",
  "actual": "...",
  "evidence": ["snapshot path hoặc mô tả selector"],
  "screenshot": "docs/ui-audit/screenshots/TICKET-042.png",
  "foundAt": "ISO-8601",
  "status": "open"
}
```

`severity`: `blocker` | `major` | `minor` | `nit`.

## Đầu ra bắt buộc

Sau mỗi lượt quét:

1. Cập nhật `docs/ui-audit/tickets/raw/_index.json` (danh sách id + pageId).
2. Tóm tắt markdown: số ticket theo page và severity.

## Spawn trong Cursor

```
Task subagent_type=generalPurpose
Prompt: Đọc skill ui-scanner-agent. Dev server localhost:3000. Quét tất cả pageId trong pages-registry. Ghi tickets raw. Không sửa src/.
```