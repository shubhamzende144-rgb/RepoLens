# RepoLens
MERN developer workspace for public GitHub repository exploration and issue tracking.

## Run locally
Requires Node.js 20+ and a running MongoDB instance (local or Atlas).
1. `cd server && npm install && cp .env.example .env` then configure MongoDB and run `npm start`.
2. In another terminal, `cd client && npm install && npm run dev`.
3. Open http://localhost:5173 and import a public GitHub URL.

React → Express REST API → GitHub API / MongoDB. File trees, language bytes, root package dependencies and presence checks are stored with issue records. No repository code is executed.

## Tests
`cd server && npm test` runs pure analysis tests. Live API, database and UI testing remain required.

## Limitations
Public repositories only; GitHub rate limits and truncated trees apply. Dependency extraction covers root package.json only. Presence checks are not code-quality or security guarantees. Local single-user prototype without authentication; do not expose publicly as-is. Issue title editing is supported by API but not UI. Dependency fetch failures currently appear as no detected dependencies.

## Assessment evidence (pending)
Install Code0 and record 3–5 genuine development activities, independent verification and outcomes. Add actual screenshots and test results before submission. Do not claim Code0 usage until performed.
