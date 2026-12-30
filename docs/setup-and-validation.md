# Setup and validation

## Prerequisites

- Google account with access to Sheets and Apps Script.
- A new, disposable test spreadsheet.
- The source files in `scripts/`.
- Optional: a chat-completions-compatible LLM endpoint.

## Install the scripts

1. Create a blank Google Spreadsheet for testing.
2. Open **Extensions → Apps Script**.
3. Create script files and paste the matching content from `scripts/`.
4. Save the Apps Script project.
5. In **Project Settings → Script Properties**, set `DRY_RUN` to `true`. If absent, the current code also defaults to safe dry-run mode.
6. Initially leave LLM properties unset to exercise the deterministic fallback.
7. Configure `WEBHOOK_TOKEN` only when testing in a controlled environment. Never commit its value.

## Suggested validation order

1. Run `runTestPipeline()` and inspect `Leads_Master`, `Clean_Leads`, and `Review_Needed`.
2. Run `runWeek2Pipeline()` and inspect `Outreach_Queue`. A queue row is not evidence that an email was sent.
3. Exercise `checkSlaBreaches()` with a test timestamp in a disposable spreadsheet.
4. Run `runWeek3Tests()`.
5. Run `runWeek3Pipeline()` and inspect `Approval_Queue`, `Suppression_List`, and `Ops_Summary`.
6. Run `runHealthCheck()` and inspect `System_Health`.
7. Run `runCapstoneTests()` and record the actual Apps Script execution result.
8. Run `runEndToEndCapstone()` only after reviewing the side effects of each stage.

## Optional LLM configuration

Set these Script Properties only when testing an authorized endpoint:

- `LLM_API_URL`
- `LLM_API_KEY`
- `LLM_MODEL` (the source defaults to `gpt-4o-mini`)

Never put credentials in source files, screenshots, issues, or commits. Test first with synthetic text.

## Webhook testing

The current `doPost(e)` expects the shared token in the URL query parameter and a JSON body containing fields such as `lead_key` and `event`. This is a learning implementation. Do not use a real production secret with this query-string authentication design. The handler records accepted events but does not update lead records.

## Recording test evidence

Only report tests as passed after executing them in your Apps Script environment. Include the date/time, commit, test function, returned result, warnings/skips, and confirmation that the test used synthetic data and a disposable spreadsheet.
