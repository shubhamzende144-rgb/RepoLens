import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SESSION_SECRET ||= 'unit-test-session-secret-with-more-than-32-bytes';
const [{ default: app }, { createSession }] = await Promise.all([
  import('./index.js'),
  import('./auth.js'),
]);

let server;
let baseUrl;
const validId = '0123456789abcdef01234567';

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close(error => (error ? reject(error) : resolve()));
  });
});

async function request(path, method = 'GET', body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { response, data: await response.json() };
}

test('repository list requires authentication', async () => {
  const { response, data } = await request('/api/repos');
  assert.equal(response.status, 401);
  assert.equal(data.error, 'Authentication required');
});

test('authenticated session logout requires a matching CSRF token', async () => {
  const { token, csrf } = createSession('0123456789abcdef01234567');
  const withoutCsrf = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: `repolens_session=${encodeURIComponent(token)}` },
  });
  assert.equal(withoutCsrf.status, 403);

  const withCsrf = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: {
      Cookie: `repolens_session=${encodeURIComponent(token)}`,
      'X-CSRF-Token': csrf,
    },
  });
  assert.equal(withCsrf.status, 200);
  assert.match(withCsrf.headers.get('set-cookie'), /Max-Age=0/);
});

test('health reports that the database is unavailable before connecting', async () => {
  const { response, data } = await request('/api/health');
  assert.equal(response.status, 503);
  assert.deepEqual(data, { ok: false, database: 'unavailable' });
});

test('repository import rejects missing and invalid URLs before calling GitHub', async () => {
  const missing = await request('/api/repos', 'POST', {});
  assert.equal(missing.response.status, 400);
  assert.equal(missing.data.error, 'A repository URL is required');

  const invalid = await request('/api/repos', 'POST', { url: 'https://example.com/a/b' });
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.data.error, 'Enter a public GitHub repository URL');
});

for (const [label, body] of [
  ['null', null],
  ['an array', []],
  ['a non-string URL', { url: 42 }],
]) {
  test(`repository import rejects ${label} request bodies`, async () => {
    const { response, data } = await request('/api/repos', 'POST', body);
    assert.equal(response.status, 400);
    assert.ok(data.error);
  });
}

test('issue endpoints reject malformed identifiers before accessing MongoDB', async () => {
  for (const [path, method, body] of [
    ['/api/repos/not-an-id/issues', 'GET'],
    ['/api/repos/not-an-id/issues', 'POST', { title: 'Bug' }],
    ['/api/issues/not-an-id', 'PATCH', { status: 'Resolved' }],
    ['/api/issues/not-an-id', 'DELETE'],
  ]) {
    const { response, data } = await request(path, method, body);
    assert.equal(response.status, 400);
    assert.match(data.error, /Invalid .* ID/);
  }
});

for (const [label, body, expectedMessage] of [
  ['missing title', {}, 'Issue title is required'],
  ['blank title', { title: '   ' }, 'Issue title is required'],
  ['non-string title', { title: 9 }, 'Issue title is required'],
  ['title over 200 characters', { title: 'x'.repeat(201) }, 'Issue title must be 200 characters or fewer'],
  ['unsupported severity', { title: 'Bug', severity: 'Critical' }, 'Severity must be Low, Medium, or High'],
]) {
  test(`issue creation rejects ${label} without a database connection`, async () => {
    const { response, data } = await request(`/api/repos/${validId}/issues`, 'POST', body);
    assert.equal(response.status, 400);
    assert.equal(data.error, expectedMessage);
  });
}

for (const [label, body] of [
  ['empty update', {}],
  ['unknown update field', { owner: 'attacker' }],
  ['blank title', { title: '  ' }],
  ['overlong title', { title: 'x'.repeat(201) }],
  ['unsupported severity', { severity: 'Critical' }],
  ['unsupported status', { status: 'Closed' }],
  ['array update', ['Resolved']],
]) {
  test(`issue update rejects ${label} without a database connection`, async () => {
    const { response, data } = await request(`/api/issues/${validId}`, 'PATCH', body);
    assert.equal(response.status, 400);
    assert.ok(data.error);
  });
}

test('disallowed web origins receive a forbidden response', async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://not-allowed.example' },
  });
  assert.equal(response.status, 403);
});

test('allowed local development origin passes CORS preflight', async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://127.0.0.1:5173',
      'Access-Control-Request-Method': 'GET',
    },
  });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');
});

test('oversized JSON requests receive a 413 response', async () => {
  const response = await fetch(`${baseUrl}/api/repos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://github.com/a/b', padding: 'x'.repeat(33_000) }),
  });
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { error: 'Request body is too large' });
});
