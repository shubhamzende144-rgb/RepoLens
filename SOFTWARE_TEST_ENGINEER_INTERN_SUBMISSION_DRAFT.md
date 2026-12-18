# Software Test Engineer Intern — submission draft

**Status:** Draft only; not submitted. The role's official test brief and
scoring rubric were not present in the RepoLens checkout, so verify this draft
against the assessor's instructions before use.

## Test approach

RepoLens was assessed at unit/API, live integration, and browser levels. Test
records and evidence sources are listed in `QA_TEST_CASES.md`; behavior defects
and limitations are recorded in `BUG_REPORTS.md`.

## Results

- **63 documented QA observations:** 63 Pass, 0 Fail, 0 Blocked, 0 Not Run.
- **Backend runner:** 51 Node tests passed, including validation, CORS, error
  handling, MongoDB health, live public GitHub import, persistence, and issue
  create/read/update/delete.
- **Browser runner:** one Playwright Chromium test passed. It checked desktop
  rendering, a 390px mobile viewport, repository import, issue creation,
  title/status editing, and deletion.
- **Build/security:** Vite production build succeeded; npm audit reported zero
  vulnerabilities after pinning the MongoDB driver to 7.9.1.
- **Visual evidence:** three genuine screenshots are stored in `client/evidence/`.

## Coverage limits and release blockers

The 63-count covers only test cases with observed results; it does not mean all
release gates passed. Browser checks use Playwright Chromium, not a manual
cross-browser matrix. API authentication is absent and the application must
remain local-only. The staged-file credential scan was blocked, so no release
commit, push, or deployment was made. No deployment URL exists.

## AI assistance

AI assistance helped inspect the implementation, produce regression and browser
tests, review security and dependency findings, and draft the QA record. Every
reported result is based on actual test or build output. CodeZero was used as
the development workspace, but the 63 checks test RepoLens, not CodeZero. No
separate CodeZero product QA run or assessment submission is claimed.
