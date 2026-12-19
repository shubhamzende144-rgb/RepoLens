# RepoLens QA test cases

The 63 rows below are an application-QA observation ledger from an earlier
RepoLens run. They are not 63 independent runner tests, and their recorded
`PASS` results were not all individually re-executed in the final assessment.
The final assessment reran the current backend suite (60/60 passed) and one
Playwright Chromium workflow (passed); current build, audit, and production
smoke-check results are listed below.

**Scope:** All 63 checks test the RepoLens application. CodeZero was used as the
development workspace, but these results are not QA tests of CodeZero itself;
no separate CodeZero product test run is claimed.

| ID | Test case | Result | Evidence |
|---|---|---|---|
| QA-001 | Parse a GitHub URL with a `.git` suffix | PASS | `server/analyze.test.js`; `npm test` |
| QA-002 | Parse a valid owner/repository URL | PASS | `server/analyze.test.js`; `npm test` |
| QA-003 | Parse a repository URL with trailing slash | PASS | `server/analyze.test.js`; `npm test` |
| QA-004 | Remove an uppercase `.GIT` suffix | PASS | `server/analyze.test.js`; `npm test` |
| QA-005 | Parse owner underscores and repository dots | PASS | `server/analyze.test.js`; `npm test` |
| QA-006 | Reject non-URL input | PASS | `server/analyze.test.js`; `npm test` |
| QA-007 | Reject a non-GitHub host | PASS | `server/analyze.test.js`; `npm test` |
| QA-008 | Reject insecure HTTP | PASS | `server/analyze.test.js`; `npm test` |
| QA-009 | Reject a non-default port | PASS | `server/analyze.test.js`; `npm test` |
| QA-010 | Reject URL user information | PASS | `server/analyze.test.js`; `npm test` |
| QA-011 | Reject query-string repository URLs | PASS | `server/analyze.test.js`; `npm test` |
| QA-012 | Reject fragment repository URLs | PASS | `server/analyze.test.js`; `npm test` |
| QA-013 | Reject nested GitHub paths | PASS | `server/analyze.test.js`; `npm test` |
| QA-014 | Reject a `.git`-only repository name | PASS | `server/analyze.test.js`; `npm test` |
| QA-015 | Reject a URL with only an owner path | PASS | `server/analyze.test.js`; `npm test` |
| QA-016 | Reject a URL with more than two path segments | PASS | `server/analyze.test.js`; `npm test` |
| QA-017 | Reject percent-encoded path separators | PASS | `server/analyze.test.js`; `npm test` |
| QA-018 | Reject an empty owner segment | PASS | `server/analyze.test.js`; `npm test` |
| QA-019 | Reject absent or non-string URL values | PASS | `server/analyze.test.js`; `npm test` |
| QA-020 | Summarize blobs and detect README, tests, and root manifest | PASS | `server/analyze.test.js`; `npm test` |
| QA-021 | Summarize an empty repository | PASS | `server/analyze.test.js`; `npm test` |
| QA-022 | Detect README filenames case-insensitively | PASS | `server/analyze.test.js`; `npm test` |
| QA-023 | Detect a test directory and a `.spec` file | PASS | `server/analyze.test.js`; `npm test` |
| QA-024 | Ignore a nested package manifest for the root-manifest check | PASS | `server/analyze.test.js`; `npm test` |
| QA-025 | Reject an invalid GitHub file-tree response | PASS | `server/analyze.test.js`; `npm test` |
| QA-026 | Health endpoint reports unavailable database as HTTP 503 | PASS | `server/index.test.js`; `npm test` |
| QA-027 | Repository import rejects missing and invalid URLs before GitHub access | PASS | `server/index.test.js`; `npm test` |
| QA-028 | Issue routes reject malformed repository/issue IDs | PASS | `server/index.test.js`; `npm test` |
| QA-029 | Issue creation rejects a missing title | PASS | `server/index.test.js`; `npm test` |
| QA-030 | Issue creation rejects a whitespace-only title | PASS | `server/index.test.js`; `npm test` |
| QA-031 | Issue creation rejects a non-string title | PASS | `server/index.test.js`; `npm test` |
| QA-032 | Issue creation rejects titles over 200 characters | PASS | `server/index.test.js`; `npm test` |
| QA-033 | Issue creation rejects unsupported severity | PASS | `server/index.test.js`; `npm test` |
| QA-034 | Issue update rejects an empty object | PASS | `server/index.test.js`; `npm test` |
| QA-035 | Issue update rejects unrecognized fields | PASS | `server/index.test.js`; `npm test` |
| QA-036 | Issue update rejects a whitespace-only title | PASS | `server/index.test.js`; `npm test` |
| QA-037 | Issue update rejects titles over 200 characters | PASS | `server/index.test.js`; `npm test` |
| QA-038 | Issue update rejects unsupported severity | PASS | `server/index.test.js`; `npm test` |
| QA-039 | Issue update rejects unsupported status | PASS | `server/index.test.js`; `npm test` |
| QA-040 | Issue update rejects array payloads | PASS | `server/index.test.js`; `npm test` |
| QA-041 | Disallowed browser origin receives HTTP 403 | PASS | `server/index.test.js`; `npm test` |
| QA-042 | Local development origin passes CORS preflight | PASS | `server/index.test.js`; `npm test` |
| QA-043 | Oversized JSON payload receives HTTP 413 | PASS | `server/index.test.js`; `npm test` |
| QA-044 | Treat a repository as public only when GitHub explicitly says `private: false` | PASS | `server/analyze.test.js`; `npm test` |
| QA-045 | Repository import rejects a JSON `null` body | PASS | `server/index.test.js`; `npm test` |
| QA-046 | Repository import rejects an array body | PASS | `server/index.test.js`; `npm test` |
| QA-047 | Repository import rejects a non-string URL field | PASS | `server/index.test.js`; `npm test` |
| QA-048 | Ignore malformed GitHub tree entries and retain valid files | PASS | `server/analyze.test.js`; `npm test` |
| QA-049 | Reject an empty repository path segment between owner and name | PASS | `server/analyze.test.js`; `npm test` |
| QA-050 | Live API health reports the connected local MongoDB database | PASS | `server/database.integration.test.js`; final `npm test` |
| QA-051 | Import public `octocat/Hello-World` through GitHub API | PASS | `server/database.integration.test.js`; final `npm test` |
| QA-052 | Imported repository metadata persists in MongoDB and appears in repository list | PASS | `server/database.integration.test.js`; final `npm test` |
| QA-053 | Create issue, persist it, and retrieve it through API | PASS | `server/database.integration.test.js`; final `npm test` |
| QA-054 | Update issue title/status and verify stored values | PASS | `server/database.integration.test.js`; final `npm test` |
| QA-055 | Delete issue through API and confirm it is absent in MongoDB | PASS | `server/database.integration.test.js`; final `npm test` |
| QA-056 | Desktop page renders the workspace and saved-repository navigation | PASS | `client/e2e/workspace.spec.js`; Playwright |
| QA-057 | Import public repository and render its analysis view | PASS | `client/e2e/workspace.spec.js`; Playwright |
| QA-058 | Capture desktop repository-analysis screenshot | PASS | `client/evidence/repolens-desktop.png` |
| QA-059 | Resize to 390px mobile viewport and keep repository heading visible | PASS | `client/e2e/workspace.spec.js`; Playwright |
| QA-060 | Capture responsive mobile screenshot | PASS | `client/evidence/repolens-mobile.png` |
| QA-061 | Create high-severity issue through UI and display it | PASS | `client/e2e/workspace.spec.js`; Playwright |
| QA-062 | Edit issue title and change status to Resolved through UI | PASS | `client/e2e/workspace.spec.js`; Playwright |
| QA-063 | Delete issue through UI and confirm row disappears | PASS | `client/e2e/workspace.spec.js`; Playwright |

## Final assessment verification (2026-12-19)

- `cd server && npm test`: PASS; 60 tests passed, including live MongoDB health,
  public GitHub import, persistence, issue CRUD, and cross-account isolation.
- `cd client && npm run build`: PASS; Vite transformed 23 modules.
- `cd client && npm run test:e2e`: PASS; one local Chromium desktop/mobile
  authenticated workflow passed and generated screenshots in `client/evidence/`.
- `npm audit` in both `client/` and `server/`: PASS; zero vulnerabilities
  reported for each dependency tree.
- Production smoke checks: the Vercel frontend and its `/api/health` rewrite
  returned HTTP 200; the Render API health response reported a connected
  database. No production browser flow or production user-isolation test was
  run.

The Code0 product test package is separate:
`code0-qa-assessment/test-cases.csv` preserves 30 Code0-specific cases. All 30
are **Blocked** because the Code0 usage allowance was reported exhausted before
execution. This is an environment limitation, not a confirmed product defect;
RepoLens QA results do not replace Code0 product testing.
