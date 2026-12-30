# Implementation notes and review findings

This document records boundaries observed in the repository source and gives a practical roadmap for the next iteration.

## Implemented in the inspected source

- Basic normalization and email-format validation.
- Lead scoring and tier assignment using fixed rules.
- Duplicate-key checks during the Week 1 processing run.
- Outreach queue row generation for leads above the configured score threshold.
- 48-hour SLA escalation checks.
- Webhook token check, JSON parsing, and event logging.
- LLM-assisted classification with deterministic fallback.
- Approval and suppression sheet writes.
- Health checks, checkpoints, run logs, and helper-level assertions.

## Known gaps to address

| Area | Current behavior | Suggested next step |
|---|---|---|
| Outreach | Creates queue rows; no `MailApp.sendEmail()` call exists in the inspected workflow module. Queue rows are labelled `DISPATCHED` even in dry-run mode. | Use explicit states such as `QUEUED`, `DRY_RUN`, `SENT`, and `FAILED`; mark `SENT` only after confirmed send. |
| Webhooks | Checks token and parses JSON, then logs the event. | Validate required fields and event types; apply allowed state transitions; return meaningful response status. |
| Webhook auth | Reads token from a URL query parameter. | Avoid query-string secrets; use a safer authenticated transport supported by the deployment design. |
| Idempotency | No persistent event-ID deduplication is visible in `doPost(e)`. | Require an event ID and reject previously processed IDs. |
| SLA | Appends an escalation once the threshold is crossed. | Persist an escalation marker or unique key to prevent repeated escalation records. |
| LLM response | Parses response JSON and checks intent membership. | Check HTTP status, expected fields, numeric confidence bounds, and response shape. |
| Reply source | Uses four hard-coded synthetic replies. | Read controlled fixtures from a dedicated sheet or a validated event source. |
| Orchestration | A missing optional stage function can still be recorded as successful. | Mark unavailable stages `SKIPPED` or `FAILED`; derive overall status from required stages. |
| Testing | Includes helper-level Apps Script assertions. | Add end-to-end tests using isolated spreadsheet fixtures and explicit cleanup. |

## Scope statement

The current repository is best described as an **internship learning capstone / prototype** demonstrating workflow design and AI-assisted classification patterns. Do not describe it as a production CRM, live email automation service, or fully event-driven integration until the missing behavior is implemented and tested.
