# Assessment submission draft — RepoLens

**Status:** Draft only. Not submitted.

Role-specific drafts are in `SOFTWARE_DEVELOPER_INTERN_SUBMISSION_DRAFT.md` and
`SOFTWARE_TEST_ENGINEER_INTERN_SUBMISSION_DRAFT.md`. Neither could be checked
against an official rubric because the assessment briefs were not in the
workspace.

## Software Developer assessment

RepoLens is a React/Vite client with an Express/Mongoose API that analyzes public
GitHub repositories and tracks issues. This work tightened GitHub URL and API
input validation, improved error reporting and health checks, and added a
responsive repository workspace with accessible controls and issue-title editing.

The frontend production build passed. Backend tests passed 51/51, including live
MongoDB connectivity, public GitHub repository import, MongoDB persistence, and
issue CRUD. The vulnerable MongoDB driver was upgraded to 7.9.1 through
Mongoose 9.13.6; npm reported zero vulnerabilities after the upgrade. A Playwright
Chromium browser test verified the desktop/mobile UI workflow and captured
screenshots.

## Software Test Engineer assessment

`QA_TEST_CASES.md` documents 63 observations: 49 unit/API validation cases,
six live MongoDB/GitHub integration observations, and eight browser UI checks.
The browser evidence is automated Playwright coverage, not manual testing.

## AI assistance and evidence

The checked-out README requests genuine Code0 activity evidence and says not to
claim Code0 usage until performed. During this work item, the assistant helped
inspect the code, implement changes, add test coverage, and run independent
build/test commands. No separate assessment-specific AI policy or rubric was
present in the checked-out workspace. Confirm the assessor's current rules and
attach authentic screenshots before using this draft.

## Known gaps before submission

- Review the captured Playwright screenshots in `client/evidence/`.
- Review the external assessment rubrics and AI-use rules; they were not present
  in this checkout.
- Add authentication/authorization before exposing the API beyond its default
  loopback-only setup.
- Do not describe the automated Playwright run as manual browser testing.
