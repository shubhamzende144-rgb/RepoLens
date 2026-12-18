# RepoLens assessment bug report

These reports describe defects observed in the checked-out implementation and
the corresponding code changes. Automated and live MongoDB/GitHub checks
verified the fixes where noted. Browser presentation remains unverified.

| ID | Priority | Finding | Resolution | Verification |
|---|---|---|---|---|
| BUG-001 | Medium | Repository URL parsing accepted URL attributes such as a custom port, credentials, query, or fragment even though the feature is limited to canonical public GitHub repository URLs. | Restrict accepted URLs to HTTPS `github.com` owner/repository paths and reject unsupported URL components. | `server/analyze.test.js`; `npm test` |
| BUG-002 | Medium | Dependency manifest fetch/parse failures were caught and converted into an empty dependency list, which looked like a successful analysis. | Return an explicit error when the root manifest cannot be retrieved or parsed. | Code path review and backend suite; live successful GitHub import was exercised. Error responses were not simulated. |
| BUG-003 | Medium | The health route returned success without checking MongoDB connection state. | Report database availability and HTTP 503 while disconnected. | `server/index.test.js`; `npm test` |
| BUG-004 | Medium | Issue endpoints relied on Mongoose casting/validation for malformed identifiers and issue input, producing inconsistent or opaque errors. | Validate identifiers and supported issue fields/status/severity before database operations. | `server/index.test.js`; `npm test` |
| BUG-005 | Medium | Issue titles could be edited through the API but there was no UI control to do so. | Add inline edit/save/cancel controls. | Frontend production build and Playwright issue-title edit flow passed. |
| BUG-006 | Low | Client API handling assumed every response was valid JSON and used the server error value without a fallback. | Show an explicit invalid-response or status-based message for failed parsing/error responses. | Frontend production build passed; browser interaction not verified. |
| BUG-007 | High | A server-side GitHub token could be used to analyze a private repository if a caller supplied its URL. | Reject repositories unless GitHub metadata explicitly marks them public. | Public metadata helper test and live public GitHub import passed. A private-repository response was not simulated. |
| BUG-008 | High | API routes do not implement user authentication or authorization. | Not implemented: no assessment rubric requiring auth was found, and the application is a local single-user prototype. It binds to loopback by default; do not configure a network-facing `HOST` or deploy without an authentication design. | Live API runs locally. No authentication behavior is claimed. |

## External blockers

- BrowserOS was unavailable, but Playwright Chromium was installed and used;
  desktop/mobile screenshots were captured.
- Staged-file secret scan remains unperformed because the environment blocked
  the requested check; no alternate scan was attempted.
