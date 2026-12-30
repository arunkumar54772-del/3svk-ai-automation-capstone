# 3SVK AI Automation Capstone

**AI Automation & Workflow Engineering | Google Apps Script · JavaScript · Google Sheets · LLM integration**

A four-week internship capstone that brings together B2B lead enrichment, outreach-queue automation, webhook event logging, AI-assisted reply classification, human-review queues, SLA checks, and operational diagnostics.

![Project banner](assets/project-banner.svg)

![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?logo=google&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=222)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?logo=googlesheets&logoColor=white)
![AI assisted](https://img.shields.io/badge/AI-LLM%20assisted-8250DF)
![Status](https://img.shields.io/badge/status-learning%20capstone-informational)

> **Project status:** Internship capstone / learning project. The repository documents implemented modules and known limitations; it is not presented as a production deployment.

## At a glance

| Item | Details |
|---|---|
| Author | Arun Kumar |
| Learning track | AI Automation & Workflow Engineering Intern |
| Internship period | 19 Dec 2026 – 16 Jan 2027 |
| Programme duration | 160-hour virtual internship (as stated in the supplied internship portal) |
| Platform | 3SVK Ecosystem Platform |
| Main runtime | Google Apps Script bound to Google Sheets |
| Sample data | Synthetic fixtures using reserved `.example` domains |

## What the project does

The capstone is organized around the four weekly assignments in the internship workspace:

| Week | Assignment | Main source file |
|---|---|---|
| 1 | B2B Lead Enrichment & Automated Verification Funnel | `scripts/workflow.gs` |
| 2 | Automated Outreach Dispatch, Webhook Ingestion & SLA Escalation Engine | `scripts/workflow.gs` |
| 3 | AI-Assisted Reply Classification, Approval Queue & Analytics Dashboard | `scripts/ai_triage_analytics.gs` |
| 4 | End-to-End Orchestrator, Health Diagnostics & Production Handover | `scripts/master_orchestrator.gs` |

### Implemented capabilities

- Normalize company names and email addresses; validate basic email format.
- Generate lead keys, detect duplicate records, and route invalid/duplicate rows to a review sheet.
- Score leads using organization type, team size, and signal keywords; assign a workflow tier.
- Create an outreach queue with masked email addresses and a `DRY_RUN` / `LIVE` mode label.
- Check a 48-hour SLA and create escalation records for qualifying rows.
- Accept JSON webhook requests, check a shared token, and log accepted or rejected events.
- Classify synthetic reply examples using an optional OpenAI-compatible LLM endpoint, with deterministic fallback rules.
- Route selected replies to a human approval queue and unsubscribe intents to a suppression list.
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

For the detailed data flow and current boundaries, see [Architecture & data flow](docs/architecture.md).

## Repository structure

```text
.
├── README.md
├── SECURITY.md
├── assets/
│   └── project-banner.svg
├── docs/
│   ├── architecture.md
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

| Technology | Role in this project |
|---|---|
| Google Apps Script | Automation runtime and Google Workspace integration |
| JavaScript (ES6+) | Workflow, validation, scoring, orchestration, and classification logic |
| Google Sheets | Lightweight tabular storage, queues, logs, and operational summaries |
| LLM API (optional) | AI-assisted reply-intent classification through an OpenAI-compatible chat-completions shape |
| JSON / HTTP | Webhook payloads and LLM request/response exchange |

## Setup

This is a Google Apps Script project, not a Node.js application. The `.gs` files must be added to a Google Apps Script project connected to a Google Spreadsheet.

1. Create a test Google Spreadsheet.
2. Open **Extensions → Apps Script**.
3. Add the four `.gs` files from `scripts/` to the Apps Script project. Keep the filenames recognizable.
4. In **Project Settings → Script Properties**, set `DRY_RUN` to `true` (or leave it unset; the code defaults to safe dry-run behavior).
5. Optionally configure `LLM_API_URL`, `LLM_API_KEY`, and `LLM_MODEL` for LLM-backed classification. Without these values, the deterministic fallback classifier is used.
6. Configure `WEBHOOK_TOKEN` only if you are testing the webhook endpoint. Do not put real secrets in source files or screenshots.
7. Run the test functions and review the generated tabs and execution logs.

See [Setup and validation](docs/setup-and-validation.md) for the test order and safety notes.

## Sheets created by the scripts

`Raw_Sample_Leads`, `Leads_Master`, `Clean_Leads`, `Review_Needed`, `Outreach_Queue`, `Escalations`, `Webhook_Log`, `Approval_Queue`, `Suppression_List`, `Ops_Summary`, `System_Health`, `Capstone_Checkpoints`, and `Run_Logs`.

The column definitions are documented in [`sheets/schema_reference.md`](sheets/schema_reference.md).

## Tests and validation

The repository includes Apps Script test entry points:

- `runWeek3Tests()` — classifier fallback, intent examples, masking, suppression helper, and classifier wrapper checks.
- `runCapstoneTests()` — selected scoring, dispatch helper, webhook-token helper, SLA helper, suppression initialization, fallback, health-check, and certificate-payload safety assertions.

**Important:** These functions are included in the source repository. They have not been independently executed in a live Google Apps Script environment as part of this documentation update. Record actual execution results only after running them in your own test spreadsheet.

## Safety and privacy

- The committed CSV uses synthetic sample data and reserved `.example` email domains.
- Keep `DRY_RUN` enabled while validating the workflow.
- Do not commit API keys, webhook tokens, real lead data, private workbook URLs, intern workspace URLs, or account credentials.
- The current webhook reads its shared token from a URL query parameter. Treat this as a demo implementation; query strings can be captured in logs and should not be used as a production secret transport.
- The current outreach module creates queue rows. It does **not** implement an email-sending call in the inspected `workflow.gs` file.
- The current webhook handler records the incoming event. It does **not** yet apply the event to update lead state.

See [Security notes](SECURITY.md) and [Implementation notes](docs/implementation-notes.md).

## Roadmap

- [ ] Implement validated webhook event processing and explicit lead-state transitions.
- [ ] Separate `QUEUED`, `DRY_RUN`, and genuinely `SENT` outreach states.
- [ ] Add idempotency keys and duplicate-event protection to webhook handling.
- [ ] Move webhook authentication away from query-string secrets where the platform permits.
- [ ] Validate HTTP status, response shape, intent, and confidence range for LLM responses.
- [ ] Add integration tests using a dedicated test spreadsheet and controlled fixtures.
- [ ] Add redacted screenshots of the generated sheets and health report.

## Learning context

This repository was developed as the practical capstone for the 3SVK Ecosystem Platform's AI Automation & Workflow Engineering internship track. The weekly assignment titles above are taken from the internship workspace supplied with this project. This README describes the code in this repository and does not claim an internship completion certificate or production deployment.

## Links

- [3SVK certificate verification portal](https://3svk-ai-automation.github.io/3svk-ai-automation-certificate-verify/verify.html)
- [Google Apps Script documentation](https://developers.google.com/apps-script)
- [Google Apps Script Spreadsheet service](https://developers.google.com/apps-script/reference/spreadsheet)
- [Google Apps Script URL Fetch service](https://developers.google.com/apps-script/reference/url-fetch)

## Author

**Arun Kumar** · B.Tech Computer Science & Engineering student

Interested in software development, backend systems, Python, JavaScript, and practical workflow automation.
