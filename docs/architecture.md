# Architecture & data flow

## System boundary

The project runs inside Google Apps Script and uses a Google Spreadsheet as its lightweight data store. The repository contains Apps Script source files and synthetic fixtures; it does not include a deployable web application or a standalone backend server.

## Weekly modules

### Week 1 — B2B Lead Enrichment & Automated Verification Funnel

Implemented in `scripts/workflow.gs`.

1. Read rows from `Raw_Sample_Leads`.
2. Normalize company names and email addresses.
3. Perform basic email-format validation.
4. Build a lead key and check it against existing keys in `Leads_Master`.
5. Write accepted leads to `Leads_Master` and `Clean_Leads`.
6. Write invalid or duplicate rows to `Review_Needed`.
7. Calculate a score from organization type, team size, and signal keywords, then assign a tier.

### Week 2 — Automated Outreach Dispatch, Webhook Ingestion & SLA Escalation Engine

Implemented in `scripts/workflow.gs`.

- `runWeek2Pipeline()` creates queue records for eligible leads.
- `DRY_RUN` defaults to enabled when the Script Property is absent.
- `checkSlaBreaches()` records rows whose dispatch timestamp is at least 48 hours old.
- `doPost(e)` checks a shared token, parses JSON, and appends an event record to `Webhook_Log`.

**Current boundary:** The queue builder does not send email. The webhook handler logs an accepted event but does not mutate lead status or implement event-specific business logic. The current token is read from the query parameter `e.parameter.token`.

### Week 3 — AI-Assisted Reply Classification, Approval Queue & Analytics Dashboard

Implemented in `scripts/ai_triage_analytics.gs` and `scripts/ai_triage_analytics_tests.gs`.

- Uses synthetic reply examples embedded in the pipeline.
- Calls an optional OpenAI-compatible chat-completions endpoint when API URL and key are configured.
- Uses deterministic keyword rules if credentials are absent or the LLM request/parsing fails.
- Routes unsubscribe intents to `Suppression_List`.
- Routes selected intents or low-confidence classifications to `Approval_Queue`.
- Writes aggregate operational metrics to `Ops_Summary`.

**Current boundary:** The pipeline uses hard-coded synthetic reply examples; it is not connected to a live mailbox or real inbound-reply feed.

### Week 4 — End-to-End Orchestrator, Health Diagnostics & Production Handover

Implemented in `scripts/master_orchestrator.gs`.

- `runEndToEndCapstone()` calls the weekly stages where available.
- `runHealthCheck()` checks expected sheets, safety mode, selected Script Property presence, and MailApp quota availability.
- Checkpoints and run logs provide a basic execution record.
- Test helpers cover selected business rules.

**Current boundary:** A missing optional stage function can currently be treated as a successful stage by the orchestrator. Review and harden this before relying on the stage status as a production signal.

## Data flow

```mermaid
flowchart LR
    A[Raw_Sample_Leads] --> B[Normalize / validate]
    B --> C{Valid and unique}
    C -->|No| D[Review_Needed]
    C -->|Yes| E[Score and tier]
    E --> F[Leads_Master]
    E --> G[Clean_Leads]
    G --> H[Outreach_Queue]
    G --> I[SLA check]
    I --> J[Escalations]
    K[Webhook POST] --> L[Token check and JSON parse]
    L --> M[Webhook_Log]
    N[Synthetic replies] --> O[LLM / fallback classifier]
    O --> P{Intent}
    P -->|Unsubscribe| Q[Suppression_List]
    P -->|Review required| R[Approval_Queue]
    O --> S[Ops_Summary]
    F --> T[Master orchestrator]
    H --> T
    J --> T
    M --> T
    Q --> T
    R --> T
    S --> T
    T --> U[System_Health / Capstone_Checkpoints / Run_Logs]
```

## Reliability and safety mechanisms present in source

- Script locks are used around several pipeline operations.
- Dry-run mode defaults to true.
- Synthetic sample records use `.example` domains.
- Email addresses are masked in selected operational queues and logs.
- LLM failure falls back to deterministic classification.
- Suppression logic blocks matching email/domain keys in the triage flow.

These mechanisms are useful foundations, but they do not by themselves make the project production-ready. See [Implementation notes](implementation-notes.md).
