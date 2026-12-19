# Software Test Engineer Intern — submission draft

**Status:** Prepared, not submitted. The official role brief, scoring rubric,
and AI-use policy were not available in the repository; align this draft to
those instructions before submission.

## Test approach

RepoLens was checked at backend unit/API, live integration, local browser, build,
dependency-audit, and limited production endpoint levels. The separate Code0
product test package is `code0-qa-assessment/`; its 30 test cases evaluate
Code0, not RepoLens.

## Results

- **Backend:** `npm test` passed **60/60** tests. Live integration coverage
  exercised MongoDB health, public GitHub import, persistence, issue CRUD, and
  account isolation, including denied cross-account reads and mutations.
- **Frontend:** `npm run build` passed; Vite transformed 23 modules.
- **Browser:** `npm run test:e2e` passed **1/1** local Chromium workflow. It
  exercised registration, session persistence, import, issue create/edit/status
  and delete, sign-out/sign-in, and desktop/mobile rendering.
- **Dependency audits:** `npm audit` reported **0 vulnerabilities** for both
  client and server.
- **Production smoke checks:** the provided frontend and Vercel `/api/health`
  rewrite returned HTTP 200; the backend health endpoint reported a connected
  database. These read-only endpoint checks do not establish full production
  functionality or isolation.

Playwright captured local application evidence in `client/evidence/`, including
desktop, mobile, and issue-tracker states. These are authentic local test
screenshots, not production captures or screenshots of Code0.

## Code0-specific QA status

All **30 Code0 product cases are Blocked** because the Code0 usage allowance
was exhausted before execution. No Code0 product behavior was observed in this
assessment run, no Code0 defect is confirmed, and RepoLens test results are not
substituted for Code0 testing. See the Code0 QA package's environment report
and regression ledger for the status and evidence limitations.

## Coverage limits and submission status

The local Playwright workflow is automated and uses Chromium; no manual
cross-browser matrix was run. Production was not exercised through a browser,
and production user isolation was not tested. BrowserOS was unavailable in this
session, and no production credentials or test accounts were used. No
deployment or assessment submission was made.

The official assessment rubric and AI-use policy must be obtained and reviewed
before this draft can be considered submission-ready.
