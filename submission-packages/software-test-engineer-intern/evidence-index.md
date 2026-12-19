# Software Test Engineer Intern — Evidence Index

## Current assessment-run results

| Check | Result |
|---|---|
| `cd server && npm test` | 60 passed, 0 failed; includes live integration and user-isolation checks |
| `cd client && npm run build` | Passed; 23 modules transformed |
| `cd client && npm run test:e2e` | 1 Playwright workflow passed |
| `npm audit` in `client/` | 0 vulnerabilities |
| `npm audit` in `server/` | 0 vulnerabilities |
| Production frontend and proxied health endpoint | HTTP 200; backend health reported database connected |

The [RepoLens QA ledger](../../QA_TEST_CASES.md) retains earlier application
observations and distinguishes those historical rows from this rerun.

## Code0 product test package

- [30 test cases](../../code0-qa-assessment/test-cases.csv): all Blocked
- [Coverage matrix](../../code0-qa-assessment/coverage-matrix.csv)
- [Regression ledger](../../code0-qa-assessment/regression-ledger.csv)
- [Environment report](../../code0-qa-assessment/environment-report.md)
- [Manual test guide](../../code0-qa-assessment/manual-test-guide.md)

The usage allowance exhaustion is recorded as an environment limitation, not a
confirmed product defect. No Code0-specific test was executed.

## Local Playwright screenshots

- [Desktop](../../client/evidence/repolens-secure-desktop.png)
- [Mobile](../../client/evidence/repolens-secure-mobile.png)
- [Issue tracker](../../client/evidence/repolens-secure-issue-tracker.png)

These screenshots show the local application with synthetic test data; there
are no production or Code0 screenshots in this package.
