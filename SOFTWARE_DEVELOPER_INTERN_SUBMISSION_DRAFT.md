# Software Developer Intern — submission draft

**Status:** Draft only; not submitted. The role's official assessment brief and
scoring rubric were not present in the RepoLens checkout, so confirm this draft
against the assessor's instructions before use.

## Project

RepoLens is a local MERN application for analyzing public GitHub repositories
and tracking engineering issues. The React/Vite client uses an Express API,
MongoDB persistence, and GitHub's public API. The service binds to loopback by
default and does not execute repository code.

## Engineering work

- Improved repository URL and GitHub response validation, error reporting,
  database health checks, CORS allow-listing, and issue request validation.
- Rejected repositories unless GitHub metadata explicitly marks them public.
- Reworked the UI for responsive and accessible use, with useful loading,
  empty, and error states; added issue-title editing.
- Upgraded Mongoose to 9.13.6 and pinned the MongoDB driver to 7.9.1 to resolve
  the two prior critical dependency advisories. The final npm audit reported
  zero vulnerabilities.
- Configured local MongoDB through an ignored `.env` file; no database
  credentials were used.

## Verification

- Backend: 51 Node tests passed, including live MongoDB health, public GitHub
  import, persistence, and issue CRUD integration coverage.
- Frontend: Vite production build succeeded (23 modules).
- Browser: one Playwright Chromium flow passed on desktop and a 390px mobile
  viewport. Screenshots are in `client/evidence/`.
- The QA ledger contains 63 observed checks: 63 Pass, 0 Fail, 0 Blocked, 0 Not
  Run. This count covers listed test cases, not untested release/security gates.

## Limitations and release status

The application has no API authentication and is intended only for local,
single-user use. It was not pushed or deployed. A staged-file credential scan
was blocked by the environment, so no release commit was made. The official
assessment requirements and AI-use policy were not available locally.

## AI assistance

AI assistance was used to inspect and modify code, add tests/documentation, and
review the dependency and API security changes. All reported test outcomes and
screenshots are from actual local runs. CodeZero was used as the development
workspace; the QA ledger is application testing, not testing of CodeZero itself.
No assessment was submitted.
