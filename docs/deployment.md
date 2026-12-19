# RepoLens 1.0 Deployment

This deployment uses a Vercel static React client, a Render Express API, and
MongoDB Atlas. Authentication uses an HttpOnly, Secure, SameSite=Lax session
cookie. The Vercel `/api/*` rewrite proxies requests to Render so the browser
uses the Vercel origin; it does not depend on third-party cookies.

## Known production endpoints

- Frontend: <https://repolens-sable.vercel.app>
- Backend base URL: `https://repolens-api-23b9.onrender.com`
- Backend health endpoint: <https://repolens-api-23b9.onrender.com/api/health>
- The checked-in `client/vercel.json` currently rewrites `/api/*` to
  `https://repolens-api-23b9.onrender.com/api/:path*`.

These are the production URLs supplied for this assessment. The assessment
performed read-only availability and health checks only; it did not deploy or
change either service. See the submission drafts for the exact check results
and limits.

## Status and safety

The deployment configuration is checked in and the endpoints above are
identified as production. No Atlas, Render, or Vercel credentials are stored
in this repository. Do not expose a new or replacement Render service until
`MONGODB_URI`, a random `SESSION_SECRET` (at least 32 bytes), and the exact
HTTPS Vercel origin are configured. The API refuses production startup without
valid required settings. `/api/health` is intentionally public and reveals
only database readiness; data routes require an authenticated account.

## MongoDB Atlas

1. Create a free-tier Atlas project and cluster using the account you control.
   Do not upgrade to a paid tier.
2. Create a database user with a strong generated password and access limited to
   the RepoLens database. Do not reuse the Atlas account password.
3. Configure Atlas Network Access for the Render service. On a free Render
   instance without a stable outbound IP, Atlas may require broad `0.0.0.0/0`
   access. This increases network exposure; use a unique least-privilege DB user
   and confirm the provider's current networking options before enabling it.
   If broad access is unacceptable, stop and request a supported network path.
4. Copy the Atlas connection URI into Render's secret setting `MONGODB_URI`,
   selecting the intended database. Never paste the URI in chat, source, logs,
   or screenshots.

## Render API

1. Create a Render Web Service from the RepoLens repository and use the included
   `render.yaml` blueprint, or set root directory to `server`, build command
   `npm install`, start command `npm start`, and health check `/api/health`.
2. Select the free instance plan. Free instances may sleep when idle and cold
   starts may affect availability.
3. In Render's private environment settings, configure:
   - `MONGODB_URI`: Atlas URI.
   - `SESSION_SECRET`: a newly generated random value with at least 32 bytes.
   - `CLIENT_ORIGIN`: the exact HTTPS Vercel deployment origin, without a path
     or trailing slash.
   - `NODE_ENV=production` and `HOST=0.0.0.0` (the blueprint sets these).
4. Verify health from the Render service URL after Atlas connection. Do not
   treat a healthy response as proof that auth or data isolation works.

## Vercel frontend and same-origin API proxy

1. Import the same GitHub repository into Vercel and set the project root to
   `client`. Use the default Vite build command `npm run build` and output
   directory `dist`.
2. The checked-in `client/vercel.json` rewrites `/api/*` to
   `https://repolens-api-23b9.onrender.com/api/:path*`. If Render assigns
   another service hostname, update this destination and verify the configured
   Render service name/hostname before deployment.
3. Set Render `CLIENT_ORIGIN` to the exact Vercel production domain (for example
   `https://repolens-sable.vercel.app`). Add a separate exact origin only if a
   verified preview origin is intentionally needed.
4. Redeploy Vercel and verify the `/api/health` rewrite, sign-up/login, cookie
   persistence, CSRF-protected issue writes, logout, and two-user isolation
   through the Vercel origin. Browser requests should be same-origin to Vercel;
   the Vercel server-side rewrite forwards them to Render.

## Cookie, CSRF, and origin requirements

- **Resolved local browser regression:** the first Playwright run returned
  `201` from registration, then `401 Authentication required` when the client
  loaded repositories. The test page used `http://127.0.0.1:5175`, while the
  development client called `http://localhost:4000/api`; browsers treat those
  hosts as different sites for `SameSite=Lax`, so the session cookie was not
  sent on the follow-up fetch. The client now calls relative `/api` and
  `client/vite.config.js` proxies it to `http://127.0.0.1:4000`, keeping the
  browser request same-origin without relaxing cookie, CORS, or CSRF protections.
- A subsequent browser check also found logout left the auth form in account
  creation mode. Logout now resets the form to sign-in; the test verifies the
  cleared session cookie and login recovery.
- The successful browser flow writes sanitized API status/console diagnostics
  to the ignored `client/test-results/auth-network-console.log`. It records
  request method, URL, status and browser console/error events, not headers,
  cookies or payloads.
- Session cookie attributes: `HttpOnly`, `Secure` in production, `SameSite=Lax`,
  root path, and bounded lifetime. The client does not store bearer tokens or
  passwords in local storage.
- Mutating authenticated requests send `X-CSRF-Token`; the server compares it
  to the CSRF value bound to the signed session. Missing or incorrect tokens
  are rejected.
- Registration, login, and state changes require an allowed `Origin` in
  production. Keep `CLIENT_ORIGIN` exact; do not use wildcard origins.
- The Vercel rewrite is required for the recommended cookie approach. Do not
  point the browser directly at the Render hostname as a workaround for a
  broken rewrite, and do not weaken SameSite/CORS settings to bypass browser
  restrictions.
- Verify proxy forwarding, Set-Cookie delivery, cookie inclusion on subsequent
  proxied requests, allowed-origin checks, CSRF rejection and success, and
  isolation between two separately registered users before public use.

## Production verification limits

The assessment confirmed the supplied frontend and Render hostnames and
performed read-only HTTP checks on 2026-12-19: the frontend and its Vercel
`/api/health` rewrite returned HTTP 200, and the health body reported a
connected database. No deployment or production data change was performed.

These checks do not verify production registration/login, cookie attributes,
CSRF handling, issue writes, or isolation between production accounts.
Browser-based production verification was unavailable in this session. The
owner should separately review private provider settings, including Atlas
network access and the exact Render `CLIENT_ORIGIN`, before making any
configuration changes.

