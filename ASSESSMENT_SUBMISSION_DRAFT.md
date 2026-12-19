# RepoLens 1.0 Assessment Preparation

**Status:** Preparation only; no assessment was submitted. The official role
brief, rubric, and AI-use policy were not available, so the two role-specific
drafts still require alignment to the assessor's instructions.

## Separate role packages

- [Software Developer Intern](submission-packages/software-developer-intern/submission.md)
- [Software Test Engineer Intern](submission-packages/software-test-engineer-intern/submission.md)

The corresponding editable drafts remain at
`SOFTWARE_DEVELOPER_INTERN_SUBMISSION_DRAFT.md` and
`SOFTWARE_TEST_ENGINEER_INTERN_SUBMISSION_DRAFT.md`.

## Current verification snapshot

- Backend: 60/60 tests passed, including live MongoDB/GitHub integration and
  account-isolation checks.
- Frontend production build passed; one local Playwright desktop/mobile
  workflow passed.
- `npm audit` found zero vulnerabilities in both client and server.
- Production frontend and same-origin `/api/health` returned HTTP 200; backend
  health reported a connected database. Production browser functionality and
  production account isolation were not tested.
- All 30 Code0 product cases are **Blocked** because the Code0 usage allowance
  was reported exhausted before execution. This is an environment limitation,
  not a confirmed product defect. No RepoLens test is substituted for Code0
  product testing.

No deployment, production mutation, or submission was performed in this
assessment continuation.
