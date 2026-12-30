# Implementation notes and review findings

This document records boundaries observed in the committed source. It is intended to keep the public project description technically accurate and to guide future iterations.

## Implemented in the inspected source

- Basic normalization and email-format validation.
- Lead scoring and tier assignment based on fixed rules.
- Duplicate-key checks within the Week 1 processing run.
- Queue row generation for leads above the configured score threshold.
- 48-hour SLA escalation checks.
- Webhook token check, JSON parsing, and event logging.
- LLM-assisted classification with a deterministic fallback.
- Approval and suppression sheet writes.
- Health checks, checkpoints, run logs, and helper-level assertions.

## Known gaps to address

| Area | Current behavior | Suggested next step |
|---|---|---|
| Outreach | Creates queue rows; no `MailApp.sendEmail()` call exists in the inspected workflow module. Rows are labelled `DISPATCHED` even when `DRY_RUN` is true. | Use explicit states such as `QUEUED`, `DRY_RUN`, `SENT`, and `FAILED`; only mark `SENT` after a confirmed send result. |
| Webhooks | Checks token and parses JSON, then logs the event. | Validate required fields and event types; apply allowed state transitions; return meaningful status codes and response bodies. |
| Webhook auth | Reads token from URL query parameter. | Avoid secrets in query strings; use a safer authenticated transport supported by the deployment architecture. |
| Idempotency | No persistent event-id deduplication is visible in `doPost(e)`. | Require an event ID and reject previously processed IDs. |
| SLA | Appends an escalation when the threshold is crossed. | Persist an escalation marker or unique key to prevent repeated escalation records across runs. |
| LLM response | Parses response JSON and checks intent membership. | Check HTTP status, expected response fields, numeric confidence bounds, and response shape before accepting a result. |
| Reply source | Uses four hard-coded synthetic replies. | Read controlled test replies from a dedicated sheet or a validated event source. |
| Orchestration | Missing optional stage functions can still be followed by a `SUCCESS` checkpoint. | Mark unavailable stages `SKIPPED` or `FAILED`; derive overall success from required stage outcomes. |
| Testing | Contains helper-level Apps Script assertions. | Add end-to-end tests with isolated spreadsheet fixtures and explicit cleanup. |

## Scope statement

The current repository is best described as an **internship learning capstone / prototype** demonstrating workflow design and AI-assisted classification patterns. Do not describe it as a production CRM, live email automation service, or fully event-driven integration until the missing behaviors above are implemented and tested.
