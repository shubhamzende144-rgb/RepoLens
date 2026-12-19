# RepoLens assessment bug report

These reports describe defects observed during earlier RepoLens development.
The authentication finding (BUG-008) was resolved for RepoLens 1.0. The current
assessment reran automated and live MongoDB/GitHub checks; production browser
behavior and production account isolation remain unverified.

| ID | Priority | Finding | Resolution | Verification |
|---|---|---|---|---|
| BUG-001 | Medium | Repository URL parsing accepted URL attributes such as a custom port, credentials, query, or fragment even though the feature is limited to canonical public GitHub repository URLs. | Restrict accepted URLs to HTTPS `github.com` owner/repository paths and reject unsupported URL components. | `server/analyze.test.js`; `npm test` |
| BUG-002 | Medium | Dependency manifest fetch/parse failures were caught and converted into an empty dependency list, which looked like a successful analysis. | Return an explicit error when the root manifest cannot be retrieved or parsed. | Code path review and backend suite; live successful GitHub import was exercised. Error responses were not simulated. |
| BUG-003 | Medium | The health route returned success without checking MongoDB connection state. | Report database availability and HTTP 503 while disconnected. | `server/index.test.js`; `npm test` |
| BUG-004 | Medium | Issue endpoints relied on Mongoose casting/validation for malformed identifiers and issue input, producing inconsistent or opaque errors. | Validate identifiers and supported issue fields/status/severity before database operations. | `server/index.test.js`; `npm test` |
| BUG-005 | Medium | Issue titles could be edited through the API but there was no UI control to do so. | Add inline edit/save/cancel controls. | Frontend production build and Playwright issue-title edit flow passed. |
| BUG-006 | Low | Client API handling assumed every response was valid JSON and used the server error value without a fallback. | Show an explicit invalid-response or status-based message for failed parsing/error responses. | Frontend production build passed; browser interaction not verified. |
| BUG-007 | High | A server-side GitHub token could be used to analyze a private repository if a caller supplied its URL. | Reject repositories unless GitHub metadata explicitly marks them public. | Public metadata helper test and live public GitHub import passed. A private-repository response was not simulated. |
| BUG-008 | High | Earlier implementation exposed API routes without user authentication or authorization. | Resolved in RepoLens 1.0 with account registration/login, signed sessions, CSRF checks, and account-scoped repository/issue access. | Current backend suite: 60/60 passed, including live cross-account isolation checks. Production isolation was not tested. |

## External blockers

- BrowserOS could not initialize in the final assessment session, so no
  production browser screenshots were captured. Local Playwright Chromium ran
  successfully and generated current desktop/mobile screenshots.
