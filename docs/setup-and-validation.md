# Setup and validation

## Prerequisites

- A Google account with access to Google Sheets and Google Apps Script.
- A new, disposable test spreadsheet.
- The source files in `scripts/`.
- Optional: an API endpoint compatible with the chat-completions request shape used by `classifyReplyIntent()`.

## Install the scripts

1. Create a blank Google Spreadsheet for testing.
2. Open **Extensions → Apps Script**.
3. Create script files and paste the matching contents from `scripts/`.
4. Save the Apps Script project.
5. Open **Project Settings → Script Properties**.
6. Set `DRY_RUN` to `true`. If the property is absent, the current source also defaults to safe dry-run mode.
7. Leave LLM properties unset initially to exercise the deterministic fallback path.

## Suggested validation order

1. Run `runTestPipeline()` to create/initialize the Week 1 sheets and process the synthetic lead fixture.
2. Inspect `Leads_Master`, `Clean_Leads`, and `Review_Needed`.
3. Run `runWeek2Pipeline()` and inspect `Outreach_Queue`. Confirm that the mode is `DRY_RUN`; do not interpret a queue row as an email sent.
4. Run `checkSlaBreaches()` after adjusting a test timestamp in a disposable spreadsheet, if you want to exercise the 48-hour condition without waiting.
5. Run `runWeek3Tests()` to exercise the Week 3 assertions.
6. Run `runWeek3Pipeline()` and inspect `Approval_Queue`, `Suppression_List`, and `Ops_Summary`.
7. Run `runHealthCheck()` and inspect `System_Health`.
8. Run `runCapstoneTests()` and inspect the Apps Script execution log and returned result.
9. Run `runEndToEndCapstone()` only after reviewing the side effects of each stage in the test spreadsheet.

## Optional LLM configuration

Set these Script Properties only if you intend to test an authorized endpoint:

- `LLM_API_URL`
- `LLM_API_KEY`
- `LLM_MODEL` (defaults in code to `gpt-4o-mini`)

Never put credentials in `.gs` source files, README examples, issue comments, screenshots, or commits. The LLM branch should be tested with a non-sensitive synthetic prompt first.

## Webhook testing

The current `doPost(e)` handler expects the shared token in the URL query parameter and a JSON body containing fields such as `lead_key` and `event`. This is a learning implementation. Do not expose a real token or use the current query-string authentication design for production. The handler currently records accepted events; it does not update lead records.

## Reporting test results

Only report tests as passed after executing them in your own Apps Script environment. When documenting a run, include:

- Date/time and script version/commit.
- Test function executed.
- Returned pass count and execution status.
- Any warnings or skipped checks.
- Confirmation that the test used synthetic data and a disposable spreadsheet.
