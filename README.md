# RepoLens
MERN developer workspace for public GitHub repository exploration and private,
per-account issue tracking.

## Run locally
Requires Node.js 20+ and a running MongoDB instance (local or Atlas).
1. `cd server && npm install && cp .env.example .env` then configure MongoDB and run `npm start`.
2. In another terminal, `cd client && npm install && npm run dev`.
3. Open http://localhost:5173, create an account or sign in, and import a public GitHub URL.

React → authenticated Express REST API → GitHub API / MongoDB. Repository
imports and issues are scoped to the signed-in account. File trees, language
bytes, root package dependencies and presence checks are stored with issue
records. No repository code is executed.

## Tests
`cd server && npm test` runs repository-analysis and API validation tests plus live integration tests. A running MongoDB instance and public GitHub API access are required; configure `server/.env` first.

After `cd client && npm install`, install Chromium locally with `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium`. Then `npm run test:e2e` runs the desktop/mobile flow and captures screenshots under `client/evidence/`; it requires the API and MongoDB configuration described above.

## Limitations
Public repositories only; GitHub rate limits and truncated trees apply.
Dependency extraction covers root `package.json` only. Presence checks are not
code-quality or security guarantees. Repository import rejects private
repositories and reports dependency-manifest retrieval or parsing errors.

## Production deployment

See [docs/deployment.md](docs/deployment.md) for Atlas, Render, and Vercel
configuration. Production requires private `MONGODB_URI`, a random
`SESSION_SECRET`, and an exact HTTPS `CLIENT_ORIGIN`. Do not expose the API
without these settings or bypass the Vercel same-origin `/api` proxy. Free-tier
providers may sleep, restrict networking, or change their terms; confirm
provider settings before deployment.

## Assessment evidence (pending)
Install Code0 and record 3–5 genuine development activities, independent verification and outcomes. Add actual screenshots and test results before submission. Do not claim Code0 usage until performed.
