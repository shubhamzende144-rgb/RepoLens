# RepoLens
MERN developer workspace for public GitHub repository exploration and issue tracking.

## Run locally
Requires Node.js 20+ and a running MongoDB instance (local or Atlas).
1. `cd server && npm install && cp .env.example .env` then configure MongoDB and run `npm start`.
2. In another terminal, `cd client && npm install && npm run dev`.
3. Open http://localhost:5173 and import a public GitHub URL.

React → Express REST API → GitHub API / MongoDB. File trees, language bytes, root package dependencies and presence checks are stored with issue records. No repository code is executed.

## Tests
`cd server && npm test` runs repository-analysis and API validation tests plus live integration tests. A running MongoDB instance and public GitHub API access are required; configure `server/.env` first.

After `cd client && npm install`, install Chromium locally with `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium`. Then `npm run test:e2e` runs the desktop/mobile flow and captures screenshots under `client/evidence/`; it requires the API and MongoDB configuration described above.

## Limitations
Public repositories only; GitHub rate limits and truncated trees apply. Dependency extraction covers root `package.json` only. Presence checks are not code-quality or security guarantees. The API binds to loopback by default, but this remains a single-user prototype without authentication; do not expose it on a network or publicly as-is. Repository import now rejects private repositories and reports dependency-manifest retrieval or parsing errors instead of treating them as no dependencies.

## Assessment evidence (pending)
Install Code0 and record 3–5 genuine development activities, independent verification and outcomes. Add actual screenshots and test results before submission. Do not claim Code0 usage until performed.
