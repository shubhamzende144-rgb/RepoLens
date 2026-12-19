# Software Developer Intern — RepoLens 1.0

**Status:** Prepared, not submitted. Align this draft with the official role
brief, rubric, and AI-use policy before submission.

- **Public repository:** <https://github.com/shubhamzende144-rgb/RepoLens>
- **Live application:** <https://repolens-sable.vercel.app>

RepoLens is a MERN workspace for exploring public GitHub repositories and
tracking engineering issues in authenticated, per-account workspaces. The
React/Vite frontend uses an Express/Mongoose API, MongoDB, and GitHub's public
API. It analyzes repository metadata and files without executing repository
code.

## Technology stack

- MongoDB
- Express.js
- React
- Node.js
- Mongoose and Vite

## Engineering contributions

- Implemented registration/login, salted password hashing, signed sessions,
  HttpOnly cookies, CSRF checks, and account-scoped repository/issue access.
- Hardened public-repository URL/metadata validation and API input handling;
  made database health and failure responses explicit.
- Built responsive repository analysis and issue workflows, including issue
  create/edit/status/delete and sign-out/sign-in recovery.
- Configured the Vercel same-origin `/api/*` rewrite to Render and documented
  production settings and secret handling.

## Verification

- Backend: 60/60 tests passed, including live MongoDB/GitHub integration and
  cross-account access-denial checks.
- Frontend production build passed (23 modules transformed).
- One local Playwright desktop/mobile workflow passed, covering registration,
  session persistence, import, issue lifecycle, and sign-out/sign-in.
- `npm audit` reported zero vulnerabilities in both client and server.
- Read-only production probes returned HTTP 200 for the frontend and Vercel API
  rewrite; the backend health response reported a connected database. Full
  production browser behavior and production user isolation were not tested.
- The local Playwright workflow reloads after registration before signing out;
  logout from register mode without a reload is not verified.

Fresh local Playwright screenshots are available through the
[evidence index](evidence-index.md). They are not production or Code0
screenshots.

Prior Code0-assisted engineering activities are documented in the
[development activity record](../../code0-qa-assessment/developer-activities.md).
The record includes a session-history summary of the SameSite cookie regression
and distinguishes that partial history from a verbatim Code0 transcript.
The separate 30-case Code0 product QA package is all **Blocked** because the
Code0 usage allowance was reported exhausted before execution. This is an
environment limitation, not a confirmed product defect; RepoLens tests do not
substitute for Code0 testing.

No deployment or assessment submission was made. The official assessment
instructions and AI-use policy remain to be reviewed.
