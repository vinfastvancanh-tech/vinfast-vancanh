## Git cho VinFast Vân Canh

Khi được yêu cầu push hoặc pull, đọc [quy trình Git](docs/git-workflow.md). Dùng `origin` tại `https://github.com/vinfastvancanh-tech/vinfast-vancanh.git`, nhánh mặc định `main`. Mặc định lấy mã từ bản Git mới trên VM. Xem `docs/vm-access.local.md` nếu có để xác định thư mục.

# Multi-agent UI audit — VinFast landing

## Kiến trúc

| Agent | Skill | Output |
|-------|-------|--------|
| **1 — Scanner** | `.cursor/skills/ui-scanner-agent` | `docs/ui-audit/tickets/raw/` |
| **2 — Unslop** | `.cursor/skills/unslop` | `docs/ui-audit/tickets/triage/report.md` |
| **3 — Acceptance** | `.cursor/skills/acceptance-agent` | `docs/ui-audit/tickets/acceptance/` |

**Orchestrator (bạn / chat chính):** chạy stack → Agent 1 → Agent 2 → **chờ user chốt** → implement → Agent 3 → lặp.

## Impeccable (unslop detector)

- `pnpm ui-audit:impeccable` — quét mọi path trong `pages-registry.md` (desktop + mobile), ticket `TICKET-IMP-*`.
- Optional: `npx impeccable install -y --providers=cursor --scope=project` → `/impeccable critique` cho điểm /40.
- Skill tổng: `.cursor/skills/ui-audit-pipeline`.

## Playwright MCP

- Cấu hình: `.cursor/mcp.json` + `playwright.mcp.config.json`
- Sau khi pull: bật MCP trong Cursor (Settings → MCP), **reload window**.
- Dev server bắt buộc: `pnpm dev` @ `http://localhost:3000`

## Lệnh nền

```bash
docker compose up -d
pnpm run db:migrate
pnpm db:seed-admin
pnpm ui-audit:auth    # session admin cho quét /admin
pnpm dev
```

## Prompt mẫu (Task tool)

**Scanner**

> Đọc `ui-scanner-agent` skill và `docs/ui-audit/pages-registry.md`. Quét mọi pageId. Ghi JSON vào `docs/ui-audit/tickets/raw/`. Không sửa `src/`.

**Unslop**

> Đọc skill `unslop`. Gom raw tickets → `triage/report.md` + `issues.json`. Liệt kê chi tiết theo từng page. Tiếng Việt.

**Acceptance**

> Skill `acceptance-agent`. Chỉ issue `approved` trong `issues.json`. Reopen nếu fail.

## Thư mục

- `docs/ui-audit/pages-registry.md` — danh mục page + URL động mẫu
- `docs/ui-audit/.auth/` — gitignored, storage state
- `docs/ui-audit/screenshots/` — bằng chứng quét