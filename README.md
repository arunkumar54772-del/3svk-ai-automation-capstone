# 3SVK Ecosystem Platform — AI Automation & Workflow Engineering (`3SVK-AI-69`)

End-to-end Google Sheets + Google Apps Script automation pipeline for the **3SVK Ecosystem Platform** 160-hour virtual internship (19 Dec 2026 – 16 Jan 2027), built by **Arun Kumar** (`3SVK-AI-69`).

- **Portal:** https://script.google.com/macros/s/AKfycbxd8gAlMIplmsGy-47MbnwhtC5doqCVEf6d_nCDApFjGQjXhIOXZreGYI7YhlyouYddAw/exec
- **Workbook:** https://docs.google.com/spreadsheets/d/1HSvdK9MU9fk9gpQ9S8BfthSfMzMqlFXIW9zeaaW30oE/edit?usp=sharing
- **Verification Portal:** https://3svk-ai-automation.github.io/3svk-ai-automation-certificate-verify/verify.html

## Architecture
- **Week 1–2 (`scripts/workflow.gs`):** Normalization, deduplication, 0–100 scoring, `DRY_RUN`-gated outreach queue, `doPost(e)` webhook handler, 48h SLA escalation.
- **Week 3 (`scripts/ai_triage_analytics.gs` + tests):** LLM JSON classifier with exponential backoff + deterministic fallback, `Approval_Queue`, `Suppression_List`, `Ops_Summary`.
- **Week 4 (`scripts/master_orchestrator.gs`):** `runEndToEndCapstone()` with `Capstone_Checkpoints`, `runHealthCheck()` -> `System_Health`, `onOpen()` menu, and `runCapstoneTests()`.

## Script Properties (Never Commit Secrets)
| Key | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `DRY_RUN` | Yes | `true` | Blocks live external sends |
| `LLM_API_URL` | Optional | `""` | OpenAI-compatible JSON endpoint |
| `LLM_API_KEY` | Optional | `""` | Bearer token |
| `LLM_MODEL` | Optional | `gpt-4o-mini` | Model ID |
| `WEBHOOK_TOKEN` | Optional | `""` | Shared token for `doPost(e)` |

## Guardrails
- Synthetic fixtures only; emails masked in queues; snippets redacted in `Run_Logs`.
- `certificates.json` stays isolated from CRM/partner records.
