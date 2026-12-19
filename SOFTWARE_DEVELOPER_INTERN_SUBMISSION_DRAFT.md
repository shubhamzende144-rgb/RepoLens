# Software Developer Intern — submission draft

**Status:** Prepared, not submitted. The official role brief, scoring rubric,
and AI-use policy were not available in the repository; align this draft to
those instructions before submission.

- **Public repository:** <https://github.com/shubhamzende144-rgb/RepoLens>
- **Live application:** <https://repolens-sable.vercel.app>

## Project

RepoLens is a MERN workspace for exploring public GitHub repositories and
tracking engineering issues in authenticated, per-account workspaces. The
React/Vite frontend uses an Express/Mongoose API, MongoDB, and GitHub's public
API. It does not execute repository code.

## Engineering work

- Implemented account registration and login, salted password hashing, signed
  sessions, HttpOnly cookies, CSRF checks, and per-account data ownership.
- Hardened public-repository URL/metadata validation and API input handling;
  made database health and failure responses explicit.
- Built responsive repository analysis and issue workflows, including issue
  create/edit/status/delete and sign-out/sign-in recovery.
- Configured the Vercel same-origin `/api/*` rewrite to the current Render API
  hostname; deployment settings and safe secret handling are documented.

## Verification completed in this assessment

- Backend: **60/60 tests passed**, including MongoDB/GitHub integration,
  registration/login, repository and issue persistence, and assertions that a
  second account cannot list, read, update, or delete another account's data.
- Frontend: Vite production build **passed** (23 modules transformed).
- Playwright: **1/1 workflow passed** in local Chromium. It covered account
  creation, session persistence, public repository import, issue lifecycle,
  sign-out/sign-in, desktop rendering, and a 390px mobile viewport.
- Dependency security: `npm audit` reported **0 vulnerabilities** for both
  `client` and `server`.
- Production probes: frontend and Vercel `/api/health` rewrite returned HTTP
  200; the backend health endpoint reported
  `{"ok":true,"database":"connected"}`. This was a read-only check, not a full
  production browser or account-isolation test.

Fresh local Playwright screenshots are in `client/evidence/`:
`repolens-secure-desktop.png`, `repolens-secure-mobile.png`, and
`repolens-secure-issue-tracker.png`. They depict the local test environment;
they are not production or Code0 screenshots.

## Code0 evidence and limits

Prior Code0-assisted engineering activities are documented in
[`code0-qa-assessment/developer-activities.md`](code0-qa-assessment/developer-activities.md)
with references to existing task records, commits, source, tests, and a
local session-history summary of the SameSite cookie regression. Complete
verbatim prompts were not retained.
The separate 30-case Code0 product QA package is preserved in
[`code0-qa-assessment/`](code0-qa-assessment/); every case is **Blocked** because
the Code0 usage allowance was reported exhausted before those tests could be
run. This is an environment limitation, not a confirmed product defect. The
RepoLens tests above do not substitute for Code0 product testing.

## Release status

Production endpoints are documented in [docs/deployment.md](docs/deployment.md).
This assessment did not deploy, change production, or submit an application.
The role rubric and AI-use policy still need review before this draft is final.
