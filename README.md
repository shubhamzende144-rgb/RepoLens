# RepoLens

RepoLens is a MERN workspace for exploring public GitHub repositories and
tracking engineering issues in authenticated, per-account workspaces.

## Live application

- Public GitHub repository: <https://github.com/shubhamzende144-rgb/RepoLens>
- Website: <https://repolens-sable.vercel.app>
- API base URL: `https://repolens-api-23b9.onrender.com`
- API health endpoint: <https://repolens-api-23b9.onrender.com/api/health>

The Vercel frontend proxies `/api/*` to the Render API. The URLs above are the
production endpoints supplied for this assessment. The final assessment
performed read-only HTTP checks; it did not deploy or change either service.

## Technology stack

- **MongoDB** — document database for accounts, repositories, and issues.
- **Express.js** and **Node.js** — REST API and server runtime.
- **React** — browser application, built and served during development with Vite.
- **Mongoose** — MongoDB object modeling.

## Architecture

The React/Vite client calls an Express REST API backed by MongoDB and GitHub's
public API. Mongoose models store user-owned repository analyses and issues.
Authentication uses salted password hashes, signed HttpOnly session cookies,
and CSRF checks for state-changing requests. Repository source is analyzed,
never executed.

## Features

- Register, sign in/out, and keep repository/issue data scoped to the account.
- Import and inspect public GitHub repositories, including file-tree markers,
  language bytes, and root `package.json` dependencies.
- Create, edit, change status/severity, and delete engineering issues.
- Use a responsive desktop/mobile workspace with loading, empty, and error
  states.

## Install and run locally

Requires Node.js 20+ and a running MongoDB instance (local or Atlas).

1. In one terminal:
   ```sh
   cd server
   npm install
   cp .env.example .env
   ```
   Set `MONGODB_URI` and a random `SESSION_SECRET` of at least 32 bytes in
   `server/.env`, then run `npm start`.
2. In another terminal:
   ```sh
   cd client
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173`, create an account or sign in, and import a
   public GitHub repository.

## Tests and verification

Results below were obtained in the isolated assessment worktree on
2026-12-19:

- Local backend: `cd server && npm test` — **60/60 passed**, including live
  MongoDB/GitHub integration and cross-account isolation checks.
- Local frontend: `cd client && npm run build` — **passed**, 23 modules
  transformed.
- Local browser: install Chromium with
  `cd client && PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium`,
  then run `npm run test:e2e` — **1/1** Playwright workflow passed. Screenshots
  are in [`client/evidence/`](client/evidence/).
- Dependency audits: `npm audit` in both `client/` and `server/` — **0
  vulnerabilities** reported for each.
- Production HTTP checks: frontend and Vercel `/api/health` rewrite returned
  HTTP 200; API health returned `{"ok":true,"database":"connected"}`. These
  read-only checks do not prove full production functionality or data
  isolation.
- User-confirmed manual testing: **none was provided or verified** for this
  assessment. The results above are local automated tests or production HTTP
  probes, not user-conducted manual tests.

## Known limitations

- Only public GitHub repositories are supported; GitHub rate limits and
  truncated trees can limit analysis.
- Dependency extraction covers only the root `package.json`.
- Repository marker checks are presence checks, not code-quality or security
  guarantees.
- Production browser workflows and production account isolation were not
  manually verified in this assessment.
- The local Playwright workflow reloads after registration before signing out.
  The logout handler does not explicitly reset the auth form mode, so logout
  from a register-mode session without a reload remains unverified.
- Free-tier providers may sleep, restrict networking, or change their terms.

## Code0-assisted development activities

The Code0 task records, available local session-history summary, commits,
source, and tests support five concrete activities. The session-history
summary preserves the SameSite cookie diagnosis and fix details, but complete
verbatim prompts were not retained. The linked activity record distinguishes
task evidence from current independent verification and avoids attributing
every individual code change to Code0.

See the [activity evidence and verification limits](code0-qa-assessment/developer-activities.md).
The separate [Code0 QA package](code0-qa-assessment/) preserves all 30 product
test cases. They are **Blocked** because the Code0 usage allowance was reported
exhausted before execution; this is an environment limitation, not a confirmed
product defect. RepoLens tests are not substituted for Code0 testing.

## Assessment status

Separate [Software Developer Intern](submission-packages/software-developer-intern/submission.md)
and [Software Test Engineer Intern](submission-packages/software-test-engineer-intern/submission.md)
packages are prepared, not submitted. The official Frigga Cloud role brief,
rubric, and AI-use policy were not present in the repository and have not been
independently verified.
