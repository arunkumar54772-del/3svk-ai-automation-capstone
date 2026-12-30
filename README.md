# 3SVK AI Automation Capstone
## Execution Evidence

### Apps Script final verification
![Apps Script execution completed](assets/screenshots/apps-script-execution.webp)

### Pipeline checkpoints
![Pipeline checkpoints showing successful stages](assets/screenshots/pipeline-checkpoints.webp)

### Pipeline run logs
![Pipeline run logs showing successful weekly runs](assets/screenshots/pipeline-run-logs.webp)


**AI Automation & Workflow Engineering | Google Apps Script · JavaScript · Google Sheets · LLM Integration**


An end-to-end AI automation and workflow engineering capstone developed as part of a four-week virtual internship. This project demonstrates B2B lead enrichment, automated workflow management, webhook event logging, AI-assisted reply classification, human approval queues, SLA monitoring, and operational diagnostics.

![Project Banner](assets/project-banner.svg)

![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?logo=google&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=222)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?logo=googlesheets&logoColor=white)
![AI Assisted](https://img.shields.io/badge/AI-LLM%20Assisted-8250DF)
![Project Status](https://img.shields.io/badge/Status-Learning%20Capstone-informational)

> **Project status:** Internship capstone / learning project. This repository documents implemented functionality, validation resources, and known limitations. It is not represented as a production deployment.

## Project Overview

The 3SVK AI Automation Capstone explores how Google Apps Script, Google Sheets, JavaScript, and optional LLM integration can be combined to build structured business automation workflows.

The project follows four weekly assignments, progressing from lead enrichment to workflow orchestration and operational diagnostics.

## At a Glance

| Item | Details |
|---|---|
| Author | Arun Kumar |
| Learning Track | AI Automation & Workflow Engineering Intern |
| Internship Period | 19 December 2026 – 16 January 2027 |
| Programme Duration | 160-hour virtual internship |
| Platform | 3SVK Ecosystem Platform |
| Runtime | Google Apps Script |
| Primary Language | JavaScript |
| Data Storage | Google Sheets |
| Sample Data | Synthetic test fixtures |

## Key Features

- **Lead Enrichment:** Normalize company names and email addresses, validate basic email formats, and generate unique lead identifiers.
- **Duplicate Detection:** Identify duplicate and invalid records and route them to review sheets.
- **Lead Scoring:** Evaluate leads using organization type, team size, and signal keywords.
- **Outreach Automation:** Generate outreach queues with masked email addresses and configurable `DRY_RUN` / `LIVE` mode labels.
- **SLA Monitoring:** Check 48-hour SLA conditions and generate escalation records.
- **Webhook Integration:** Accept JSON webhook requests, validate a shared token, and log accepted or rejected events.
- **AI-Assisted Classification:** Use an optional OpenAI-compatible LLM endpoint with deterministic fallback classification.
- **Human-in-the-Loop Review:** Route selected replies to approval queues and unsubscribe intents to suppression lists.
- **Operational Diagnostics:** Generate system health reports, execution logs, operational summaries, and capstone checkpoints.

## Weekly Project Modules

| Week | Assignment | Main Source |
|---|---|---|
| 1 | B2B Lead Enrichment & Automated Verification Funnel | `scripts/workflow.gs` |
| 2 | Automated Outreach Dispatch, Webhook Ingestion & SLA Escalation Engine | `scripts/workflow.gs` |
| 3 | AI-Assisted Reply Classification, Approval Queue & Analytics Dashboard | `scripts/ai_triage_analytics.gs` |
| 4 | End-to-End Orchestrator, Health Diagnostics & Production Handover | `scripts/master_orchestrator.gs` |

## System Architecture

The following diagram illustrates the intended workflow and the relationship between the four weekly modules.

```mermaid
flowchart TD
    A[Raw Synthetic Lead Data] --> B[Week 1: Normalize and Validate]
    B --> C{Valid and Unique?}

    C -->|No| D[Review Needed]
    C -->|Yes| E[Lead Scoring and Tiering]

    E --> F[Leads Master / Clean Leads]
    F --> G[Week 2: Outreach Queue]

    G --> H[48-Hour SLA Check]
    G --> I[Webhook Endpoint and Event Log]

    H --> J[Escalations]
    I --> K[Webhook Log]

    F --> L[Week 3: Synthetic Reply Triage]
    L --> M[LLM Classifier]

    M --> N{LLM Available and Valid?}
    N -->|No| O[Deterministic Fallback]
    N -->|Yes| P[Classified Intent]

    O --> P
    P --> Q{Intent}

    Q -->|Unsubscribe| R[Suppression List]
    Q -->|Needs Review| S[Approval Queue]

    P --> T[Operations Summary]

    D --> U[Week 4: Master Orchestrator]
    J --> U
    K --> U
    R --> U
    S --> U
    T --> U

    U --> V[System Health / Checkpoints / Run Logs]
```

For detailed workflow explanations, see [Architecture & Data Flow](docs/architecture.md).

## Technology Stack

| Technology | Purpose |
|---|---|
| Google Apps Script | Automation runtime and Google Workspace integration |
| JavaScript (ES6+) | Workflow logic, validation, scoring, and orchestration |
| Google Sheets | Data storage, processing queues, logs, and summaries |
| LLM API (Optional) | AI-assisted reply-intent classification |
| JSON / HTTP | Webhook payloads and API communication |

## Repository Structure

```text
3svk-ai-automation-capstone/
│
├── .github/
│   └── ISSUE_TEMPLATE/
│
├── assets/
│   └── project-banner.svg
│
├── docs/
│   ├── architecture.md
│   ├── implementation-notes.md
│   ├── setup-and-validation.md
│   └── screenshots/
│       └── README.md
│
├── scripts/
│   ├── workflow.gs
│   ├── ai_triage_analytics.gs
│   ├── ai_triage_analytics_tests.gs
│   └── master_orchestrator.gs
│
├── sheets/
│   ├── Raw_Sample_Leads_synthetic.csv
│   └── schema_reference.md
│
├── .gitignore
├── README.md
├── SECURITY.md
└── certificates.json.example
```

## Installation and Setup

This project uses Google Apps Script and Google Sheets. It is not a standalone Node.js application.

### Prerequisites

- Google account
- Google Spreadsheet
- Access to Google Apps Script
- Optional LLM API credentials for AI-assisted classification

### Configuration

1. Create a new Google Spreadsheet for testing.
2. Open **Extensions → Apps Script**.
3. Add the four `.gs` files from the `scripts/` directory.
4. Open **Project Settings → Script Properties**.
5. Configure the following properties as required:

| Property | Description |
|---|---|
| `DRY_RUN` | Set to `true` for safe testing |
| `LLM_API_URL` | Optional LLM API endpoint |
| `LLM_API_KEY` | Optional API authentication key |
| `LLM_MODEL` | Optional model identifier |
| `WEBHOOK_TOKEN` | Shared token for webhook testing |

6. Keep dry-run mode enabled during initial testing.
7. Run the available test functions.
8. Review the generated spreadsheet tabs and Apps Script execution logs.

For additional instructions, see [Setup and Validation](docs/setup-and-validation.md).

**Security:** Never commit API keys, webhook tokens, passwords, or private credentials to GitHub.

## Generated Google Sheets

The automation scripts create or use the following spreadsheet tabs:

- `Raw_Sample_Leads`
- `Leads_Master`
- `Clean_Leads`
- `Review_Needed`
- `Outreach_Queue`
- `Escalations`
- `Webhook_Log`
- `Approval_Queue`
- `Suppression_List`
- `Ops_Summary`
- `System_Health`
- `Capstone_Checkpoints`
- `Run_Logs`

For the detailed column definitions, refer to [Schema Reference](sheets/schema_reference.md).

## Testing and Validation

The repository includes the following Apps Script test entry points:

**1. `runWeek3Tests()`**

Covers:
- Classifier fallback
- Intent examples
- Email masking
- Suppression helper
- Classifier wrapper checks

**2. `runCapstoneTests()`**

Covers selected:
- Lead scoring
- Dispatch helper
- Webhook-token helper
- SLA helper
- Suppression initialization
- Fallback classification
- Health-check functionality
- Certificate-payload safety assertions

> **Testing note:** These test functions are included in the repository. They have not been independently executed in a live Google Apps Script environment as part of this README update. Actual test results should only be reported after execution in a dedicated test spreadsheet.

## Security and Privacy

The project follows basic security-conscious development practices:

- Uses synthetic sample data and reserved `.example` email domains.
- Keeps dry-run mode available for safer workflow validation.
- Avoids committing real lead information and private credentials.
- Documents webhook authentication limitations.
- Uses masked email addresses in outreach queue examples.

### Known Limitations

The current implementation has some important boundaries:

1. The webhook handler validates and logs incoming events but does not yet update lead states.
2. The outreach module generates queue records but does not implement actual email delivery in the inspected `workflow.gs` file.
3. The webhook currently reads its shared token from a URL query parameter, which is not recommended for production secret handling.
4. LLM classification is optional and uses deterministic fallback rules when the endpoint is unavailable or not configured.

See [Security Policy](SECURITY.md) and [Implementation Notes](docs/implementation-notes.md) for further details.

## Future Improvements

- [ ] Implement validated webhook event processing and lead-state transitions.
- [ ] Introduce separate `QUEUED`, `DRY_RUN`, and genuinely `SENT` outreach states.
- [ ] Implement webhook idempotency and duplicate-event protection.
- [ ] Improve webhook authentication and secret management.
- [ ] Validate LLM response formats, intent labels, and confidence values.
- [ ] Add integration tests using a dedicated Google Spreadsheet.
- [ ] Add redacted screenshots of generated sheets and system health reports.
- [ ] Improve operational monitoring and workflow error reporting.

## Learning Outcomes

Through this capstone, the project explores practical concepts in:

- Business process automation
- JavaScript-based workflow engineering
- Google Workspace automation
- API and webhook integration
- AI-assisted text classification
- Data validation and transformation
- Human-in-the-loop approval systems
- Logging, monitoring, and diagnostics
- Secure configuration management

## Learning Context

This repository represents practical work associated with the **3SVK Ecosystem Platform – AI Automation & Workflow Engineering Internship Track**.

It documents the weekly assignments, implementation structure, technical learning, and known limitations of the capstone project.

The project is intended as a learning and demonstration resource, not as evidence of a production deployment or completed internship certification.

## Useful Resources

- [3SVK Certificate Verification Portal](https://3svk-ai-automation.github.io/3svk-ai-automation-certificate-verify/verify.html)
- [Google Apps Script Documentation](https://developers.google.com/apps-script)
- [Google Apps Script Spreadsheet Service](https://developers.google.com/apps-script/reference/spreadsheet)
- [Google Apps Script URL Fetch Service](https://developers.google.com/apps-script/reference/url-fetch)

## Author

**Arun Kumar**

B.Tech – Computer Science & Engineering

Interested in software development, backend systems, JavaScript, Python, AI automation, and practical workflow engineering.

---

*Built as a practical learning project exploring AI-assisted business automation and workflow engineering.*