# RepoLens

RepoLens is a MERN workspace for exploring public GitHub repositories and
tracking engineering issues in authenticated, per-account workspaces.

## Live application

- Website: <https://repolens-sable.vercel.app>
- API: <https://repolens-api-23b9.onrender.com>

The Vercel frontend proxies `/api/*` to the Render API. The URLs above are the
production endpoints supplied for this assessment. The final assessment
performed read-only HTTP checks; it did not deploy or change either service.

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
- Free-tier providers may sleep, restrict networking, or change their terms.

## Code0-assisted development activities

Existing Code0 task records, commits, source, and tests corroborate these five
previously completed engineering activities. Original prompt transcripts were
not retained, so this is source/commit-backed documentation rather than a
claim that every individual edit is attributable to Code0:

1. Reviewed and extended the existing RepoLens application for its 1.0 release
   (`.code0/tasks/6b25a9f218b0984e77130a97.md`, commit `29568d7`).
2. Added account registration, signed sessions, CSRF protection, and
   per-account authorization (`server/auth.js`, `server/index.js`).
3. Hardened repository/API validation and added backend regression and
   integration coverage (`server/analyze.js`, `server/analyze.test.js`,
   `server/database.integration.test.js`).
4. Configured the Vercel same-origin API proxy and Render deployment settings
   (`client/vercel.json`, `render.yaml`, commit `29275ff`).
5. Improved responsive workspace styling and the authenticated browser workflow
   (`client/src/style.css`, commit `94e8ee1`; `client/e2e/workspace.spec.js`,
   commit `29568d7`).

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
