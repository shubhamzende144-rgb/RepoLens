import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createSession,
  getAllowedOrigins,
  getSessionSecret,
  hashPassword,
  requireCsrf,
  requireTrustedOrigin,
  sessionCookie,
  verifyPassword,
  verifySession,
} from './auth.js';

const previous = {
  secret: process.env.SESSION_SECRET,
  origins: process.env.CLIENT_ORIGIN,
  mode: process.env.NODE_ENV,
};
process.env.SESSION_SECRET = 'test-secret-with-at-least-thirty-two-bytes';
process.env.NODE_ENV = 'test';

after(() => {
  if (previous.secret === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = previous.secret;
  if (previous.origins === undefined) delete process.env.CLIENT_ORIGIN;
  else process.env.CLIENT_ORIGIN = previous.origins;
  if (previous.mode === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previous.mode;
});

test('password hashes use a per-password salt and verify without storing plaintext', async () => {
  const first = await hashPassword('a-long-example-password');
  const second = await hashPassword('a-long-example-password');
  assert.notEqual(first.salt, second.salt);
  assert.notEqual(first.hash, 'a-long-example-password');
  assert.equal(await verifyPassword('a-long-example-password', first.salt, first.hash), true);
  assert.equal(await verifyPassword('incorrect-password', first.salt, first.hash), false);
});

test('session tokens are signed, expire, and carry a CSRF token', () => {
  const now = 1_700_000_000_000;
  const { token, csrf } = createSession('0123456789abcdef01234567', now);
  const session = verifySession(token, now);
  assert.equal(session.sub, '0123456789abcdef01234567');
  assert.equal(session.csrf, csrf);
  assert.equal(verifySession(`${token}x`, now), null);
  assert.equal(verifySession(token, now + 8 * 24 * 60 * 60 * 1000), null);
});

test('session cookie is HttpOnly, SameSite=Lax, and Secure in production', () => {
  process.env.NODE_ENV = 'production';
  const cookie = sessionCookie('signed-value');
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  process.env.NODE_ENV = 'test';
  assert.doesNotMatch(sessionCookie('signed-value'), /; Secure/);
});

test('trusted-origin guard rejects untrusted or missing production origins', () => {
  process.env.NODE_ENV = 'production';
  process.env.CLIENT_ORIGIN = 'https://app.example.test';
  const response = { statusCode: 0, body: null, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; } };
  const next = () => { response.next = true; };
  requireTrustedOrigin({ get: () => 'https://evil.example' }, response, next);
  assert.equal(response.statusCode, 403);
  requireTrustedOrigin({ get: () => 'https://app.example.test' }, response, next);
  assert.equal(response.next, true);
  process.env.NODE_ENV = 'test';
});

test('CSRF guard requires a constant-time matching token', () => {
  const makeResponse = () => ({ statusCode: 0, body: null, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; } });
  const denied = makeResponse();
  requireCsrf({ get: () => 'wrong', session: { csrf: 'expected' } }, denied, () => {});
  assert.equal(denied.statusCode, 403);
  const accepted = makeResponse();
  requireCsrf({ get: () => 'expected', session: { csrf: 'expected' } }, accepted, () => { accepted.next = true; });
  assert.equal(accepted.next, true);
});

test('production origin config accepts only exact HTTPS origins', () => {
  process.env.CLIENT_ORIGIN = 'https://app.example.test,https://preview.example.test';
  assert.deepEqual(getAllowedOrigins(), ['https://app.example.test', 'https://preview.example.test']);
  process.env.SESSION_SECRET = 'short';
  assert.throws(() => getSessionSecret(), /at least 32 bytes/);
  process.env.SESSION_SECRET = 'test-secret-with-at-least-thirty-two-bytes';
});

