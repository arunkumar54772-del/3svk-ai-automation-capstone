# 3SVK AI Automation Capstone

**AI Automation & Workflow Engineering | Google Apps Script · JavaScript · Google Sheets · LLM integration**

A four-week internship capstone bringing together B2B lead enrichment, outreach-queue automation, webhook event logging, AI-assisted reply classification, human-review queues, SLA checks, and operational diagnostics.

![Project banner](assets/project-banner.svg)

![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?logo=google&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=222)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?logo=googlesheets&logoColor=white)
![AI assisted](https://img.shields.io/badge/AI-LLM%20assisted-8250DF)
![Status](https://img.shields.io/badge/status-learning%20capstone-informational)

> **Project status:** Internship learning capstone / prototype. This repository documents implemented modules and known limitations; it does not claim a production deployment.

## At a glance

| Item | Details |
|---|---|
| Author | Arun Kumar |
| Learning track | AI Automation & Workflow Engineering Intern |
| Internship period | 19 Dec 2026 – 16 Jan 2027 |
| Programme duration | 160-hour virtual internship (as stated in the supplied internship portal) |
| Platform | 3SVK Ecosystem Platform |
| Runtime | Google Apps Script with Google Sheets |
| Sample data | Synthetic records using reserved `.example` domains |

## Four-week project scope

| Week | Assignment | Main source file |
|---|---|---|
| 1 | B2B Lead Enrichment & Automated Verification Funnel | `scripts/workflow.gs` |
| 2 | Automated Outreach Dispatch, Webhook Ingestion & SLA Escalation Engine | `scripts/workflow.gs` |
| 3 | AI-Assisted Reply Classification, Approval Queue & Analytics Dashboard | `scripts/ai_triage_analytics.gs` |
| 4 | End-to-End Orchestrator, Health Diagnostics & Production Handover | `scripts/master_orchestrator.gs` |

## Implemented capabilities

- Normalize company names and email addresses; perform basic email-format validation.
- Generate lead keys, detect duplicate rows, and route invalid or duplicate records to a review sheet.
- Score leads using organization type, team size, and signal keywords; assign workflow tiers.
- Create outreach queue records with masked email addresses and a `DRY_RUN` / `LIVE` mode label.
- Check a 48-hour SLA and create escalation records for qualifying rows.
- Accept JSON webhook requests, check a shared token, and log accepted or rejected events.
- Classify synthetic reply examples using an optional OpenAI-compatible LLM endpoint, with deterministic fallback rules.
- Route unsubscribe intents to a suppression list and selected replies to a human approval queue.
- Generate operational summaries, health diagnostics, run logs, and capstone checkpoints.

## Architecture

```mermaid
flowchart TD
    A[Raw synthetic lead data] --> B[Week 1: Normalize and validate]
    B --> C{Valid and unique?}
    C -- No --> D[Review_Needed]
    C -- Yes --> E[Lead scoring and tiering]
    E --> F[Leads_Master / Clean_Leads]
    F --> G[Week 2: Outreach queue]
    G --> H[48-hour SLA check]
    G --> I[Webhook endpoint and event log]
    H --> J[Escalations]
    I --> K[Webhook_Log]
    F --> L[Week 3: Synthetic reply triage]
    L --> M[LLM classifier]
    M --> N{LLM available and valid?}
    N -- No --> O[Deterministic fallback]
    N -- Yes --> P[Classified intent]
    O --> P
    P --> Q{Intent}
    Q -- Unsubscribe --> R[Suppression_List]
    Q -- Needs review --> S[Approval_Queue]
    P --> T[Ops_Summary]
    D --> U[Week 4: Master orchestrator]
    J --> U
    K --> U
    R --> U
    S --> U
    T --> U
    U --> V[System_Health / Checkpoints / Run_Logs]
```

See [Architecture & data flow](docs/architecture.md) for details and current boundaries.

## Repository structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── .gitignore
├── README.md
├── SECURITY.md
├── assets/
│   └── project-banner.svg
├── docs/
│   ├── architecture.md
│   ├── LICENSING-NOTE.md
│   ├── implementation-notes.md
│   ├── setup-and-validation.md
│   └── screenshots/
│       └── README.md
├── scripts/
│   ├── workflow.gs
│   ├── ai_triage_analytics.gs
│   ├── ai_triage_analytics_tests.gs
│   └── master_orchestrator.gs
└── sheets/
    ├── Raw_Sample_Leads_synthetic.csv
    └── schema_reference.md
```

## Technology stack

| Technology | Role |
|---|---|
| Google Apps Script | Automation runtime and Google Workspace integration |
| JavaScript (ES6+) | Workflow, validation, scoring, orchestration, and classification |
| Google Sheets | Tabular storage, queues, logs, and operational summaries |
| LLM API (optional) | AI-assisted reply-intent classification using a chat-completions-compatible request shape |
| JSON / HTTP | Webhook payloads and LLM request/response exchange |

## Setup

This is a Google Apps Script project, not a Node.js application. Add the `.gs` files to a Google Apps Script project connected to a Google Spreadsheet.

1. Create a disposable test spreadsheet.
2. Open **Extensions → Apps Script**.
3. Add the four source files from `scripts/`.
4. In **Project Settings → Script Properties**, set `DRY_RUN` to `true` (or leave unset; the code defaults to safe dry-run mode).
5. Initially leave LLM properties unset to exercise deterministic fallback behavior.
6. Configure `WEBHOOK_TOKEN` only when testing the webhook in a controlled environment. Never commit its value.
7. Run the test functions and inspect the generated sheets and Apps Script execution logs.

Read [Setup and validation](docs/setup-and-validation.md) before running the pipeline.

## Sheets created by the scripts

`Raw_Sample_Leads`, `Leads_Master`, `Clean_Leads`, `Review_Needed`, `Outreach_Queue`, `Escalations`, `Webhook_Log`, `Approval_Queue`, `Suppression_List`, `Ops_Summary`, `System_Health`, `Capstone_Checkpoints`, and `Run_Logs`.

Column definitions are documented in [schema_reference.md](sheets/schema_reference.md).

## Tests and validation

The repository includes Apps Script test entry points:

- `runWeek3Tests()` — classifier fallback, intent examples, masking, suppression helper, and classifier wrapper checks.
- `runCapstoneTests()` — selected scoring, dispatch helper, webhook-token helper, SLA helper, suppression initialization, fallback, health-check, and certificate-payload safety assertions.

**These tests have not been independently executed in a live Google Apps Script environment as part of this documentation update.** Record actual results only after running them in your own test spreadsheet.

## Safety, privacy, and known limitations

- The committed CSV uses synthetic sample records and reserved `.example` domains.
- Keep `DRY_RUN` enabled while validating.
- Do not commit API keys, webhook tokens, real lead data, private workbook links, intern workspace links, or account credentials.
- The current webhook reads its shared token from a URL query parameter. Treat this as demo-only: query strings can be captured in logs and should not be used as a production secret transport.
- The current outreach module creates queue rows; the inspected `workflow.gs` does **not** implement an email-sending call.
- The webhook handler records accepted events; it does **not** yet apply event-specific updates to lead records.
- The Week 3 pipeline uses embedded synthetic replies rather than a live mailbox integration.

See [SECURITY.md](SECURITY.md) and [Implementation notes](docs/implementation-notes.md).

## Roadmap

- [ ] Implement validated webhook event processing and explicit lead-state transitions.
- [ ] Separate `QUEUED`, `DRY_RUN`, `SENT`, and `FAILED` outreach states.
- [ ] Add idempotency keys and duplicate-event protection.
- [ ] Replace query-string webhook credentials with a safer supported authentication design.
- [ ] Validate LLM HTTP status, response shape, intent, and confidence range.
- [ ] Add integration tests with an isolated spreadsheet.
- [ ] Add redacted screenshots of actual generated sheets and health reports.

## Learning context

This repository was developed as the practical capstone for the 3SVK Ecosystem Platform AI Automation & Workflow Engineering internship track. Weekly assignment titles above are based on the internship workspace snapshot supplied with the project.

This README describes the code present in this repository. It does not claim an internship completion certificate, verified internship outcome, or production deployment.

## Links

- [3SVK certificate verification portal](https://3svk-ai-automation.github.io/3svk-ai-automation-certificate-verify/verify.html)
- [Google Apps Script documentation](https://developers.google.com/apps-script)
- [Spreadsheet service](https://developers.google.com/apps-script/reference/spreadsheet)
- [URL Fetch service](https://developers.google.com/apps-script/reference/url-fetch)

## Licensing

No license is included yet. Review [the licensing note](docs/LICENSING-NOTE.md) and confirm redistribution rights before adding an open-source license.

## Author

**Arun Kumar** · B.Tech Computer Science & Engineering student

Interested in software development, backend systems, JavaScript, Python, and practical workflow automation.
