# Security policy

## Safe-use guidance

- Use synthetic or explicitly authorized data only.
- Keep `DRY_RUN=true` during development and validation.
- Never commit API keys, webhook tokens, passwords, private spreadsheet URLs, intern workspace URLs, or real contact records.
- Do not paste secrets into GitHub Issues, pull requests, screenshots, or logs.
- Rotate credentials that have accidentally been committed or shared.
- Use a disposable spreadsheet for test runs; some functions create or clear sheet contents.

## Current prototype limitations

The current webhook handler reads a shared token from a URL query parameter. Query strings may be retained by logs and intermediaries. Do not use a real production secret with this design.

The current outreach workflow creates queue entries but does not send email. The webhook handler logs accepted events but does not apply event-specific lead updates. Do not expose this prototype to production data or rely on it for live operations.

## Reporting a vulnerability

Do not publish credentials or sensitive personal data in a public issue. Contact the repository owner privately through GitHub profile contact options and share reproduction steps without live secrets.
