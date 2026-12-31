---
name: ui-audit-pipeline
description: >-
  Quét toàn bộ UI (Impeccable CLI + Playwright/browser), loop ticket → unslop →
  (sau khi user/commit baseline) implement → acceptance. Dùng khi audit unslop,
  regression, hoặc pipeline fix UI tự động.
---

# UI audit pipeline

## Stack đề xuất (không cần extension tay)

| Lớp | Công cụ | Vai trò |
|-----|---------|---------|
| **Detector 62 rule** | `pnpm ui-audit:impeccable` (Impeccable CLI) | Slop, contrast, kickers, spacing — **cùng rule** extension Chrome |
| **Hành vi / hydration** | Playwright MCP hoặc `cursor-ide-browser` | Form, auth, dialog, console |
| **Gom & đề xuất** | skill `unslop` | `triage/report.md`, `issues.json` |
| **Ticket** | skill `ui-scanner-agent` | `tickets/raw/TICKET-*.json` |
| **Nghiệm thu** | skill `acceptance-agent` | Re-scan sau fix |
| **Điểm Nielsen /40** (tuỳ chọn) | `npx impeccable install --providers=cursor` rồi `/impeccable critique` | Design Health Score, không thay `detect` |

Extension **Impeccable** trên Chrome: chỉ overlay thủ công; agent **không** điều khiển DevTools — dùng CLI thay thế.

## Loop chuẩn

```
1. pnpm dev + db (docker compose up -d)
2. pnpm ui-audit:auth
3. pnpm ui-audit:impeccable     → docs/ui-audit/impeccable/*.json
4. Task Agent 1 (ui-scanner-agent) → raw tickets
5. Merge Impeccable → raw/TICKET-IMP-* (script hoặc agent)
6. Task Agent 2 (unslop) → triage/
7. **CHECKPOINT git commit + push** (trước khi sửa src/)
8. Đánh dấu issues `approved` → implement theo sprint trong report
9. Task Agent 3 (acceptance) → reopen nếu fail
10. git commit + push từng cụm fix
```

## Impeccable ticket format

`docs/ui-audit/tickets/raw/TICKET-IMP-{pageId}-{rule}.json`

```json
{
  "id": "TICKET-IMP-marketing-home-kicker-above-heading",
  "pageId": "marketing-home",
  "path": "/",
  "severity": "minor",
  "category": "unslop",
  "source": "impeccable",
  "rule": "kicker-above-heading",
  "title": "...",
  "status": "open"
}
```

Map severity: contrast/low → major; AI slop tells → minor unless WCAG fail → major.

## Commit checkpoint

Trước mọi đợt sửa UI hàng loạt: một commit chỉ chứa audit infra + tickets + triage (baseline rollback).