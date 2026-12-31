---
name: acceptance-agent
description: >-
  Agent 3 — nghiệm thu sau khi user chốt và dev sửa xong. Dùng lại quy trình
  ui-scanner-agent, chỉ báo ticket cho issue đã fixed hoặc mở reopen. Lặp với
  implementer cho đến khi không còn blocker/major theo phạm vi đã chốt.
---

# Acceptance Agent (Agent 3)

## Vai trò

Xác minh các issue trong `docs/ui-audit/tickets/triage/issues.json` mà user đã chốt (`status: approved`).

## Quy trình

1. Đọc `issues.json` — chỉ test `approved` issues và `pageId` liên quan.
2. Chạy **cùng checklist** như ui-scanner-agent (Playwright MCP ưu tiên).
3. Với mỗi issue:
   - **Pass** → `issues.json` set `acceptance: passed`, đóng ticket raw liên quan.
   - **Fail** → tạo ticket mới trong `raw/` prefix `REOPEN-`, link `parentIssueId`, severity giữ hoặc tăng.

4. Ghi `docs/ui-audit/tickets/acceptance/run-{timestamp}.md`.

## Báo cáo

| Issue | Page | Kết quả | Ticket reopen |
|-------|------|---------|---------------|

Nếu còn `blocker` hoặc `major` trong phạm vi đã chốt → **không** kết luận done; gợi ý spawn lại implementer + unslop nếu có ticket mới.

## Spawn

```
Task subagent_type=generalPurpose
Prompt: Skill acceptance-agent. issues.json approved only. Re-scan pages. Reopen tickets if fail.
```