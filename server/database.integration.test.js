import 'dotenv/config';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
process.env.SESSION_SECRET ||= 'integration-test-session-secret-with-more-than-32-bytes';
const [{ default: app, prepareDatabaseIndexes }, { User, createSession }] = await Promise.all([
  import('./index.js'),
  import('./auth.js'),
]);

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/repolens';
const importedRepoName = 'octocat/Hello-World';
let server;
let baseUrl;
let Repo;
let Issue;
let owner;
let otherOwner;
let session;
let otherSession;
let registeredUserId;
let originalRepo;
let importedRepoId;
let createdIssueId;

before(async () => {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  await prepareDatabaseIndexes();
  Repo = mongoose.model('Repo');
  Issue = mongoose.model('Issue');
  owner = await User.create({
    email: `integration-${Date.now()}@example.test`,
    passwordHash: 'test-hash',
    passwordSalt: 'test-salt',
  });
  otherOwner = await User.create({
    email: `other-${Date.now()}@example.test`,
    passwordHash: 'test-hash',
    passwordSalt: 'test-salt',
  });
  session = createSession(owner._id);
  otherSession = createSession(otherOwner._id);
  originalRepo = await Repo.findOne({ name: importedRepoName, owner: owner._id }).lean();
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (createdIssueId) await Issue.findByIdAndDelete(createdIssueId);
  if (importedRepoId) {
    if (originalRepo) {
      await Repo.collection.replaceOne({ _id: originalRepo._id }, originalRepo);
    } else {
      await Repo.findByIdAndDelete(importedRepoId);
    }
    if (owner?._id) await User.findByIdAndDelete(owner._id);
    if (otherOwner?._id) await User.findByIdAndDelete(otherOwner._id);
    if (registeredUserId) await User.findByIdAndDelete(registeredUserId);
  }
  if (server) await new Promise((resolve, reject) => {
    server.close(error => (error ? reject(error) : resolve()));
  });
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

async function request(path, method = 'GET', body, identity = session) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      Cookie: `repolens_session=${encodeURIComponent(identity.token)}`,
      'X-CSRF-Token': identity.csrf,
      Origin: process.env.CLIENT_ORIGIN?.split(',')[0] || 'http://localhost:5173',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { response, data: await response.json() };
}

test('live health endpoint confirms MongoDB connectivity', async () => {
  const { response, data } = await request('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(data, { ok: true, database: 'connected' });
});

test('registration and login issue secure session cookies without returning password hashes', async () => {
  const email = `auth-${Date.now()}@example.test`;
  const password = 'a-long-test-password-123';
  const registered = await request('/api/auth/register', 'POST', { email, password });
  assert.equal(registered.response.status, 201);
  assert.equal(registered.data.user.email, email);
  assert.equal(typeof registered.data.csrfToken, 'string');
  assert.equal('passwordHash' in registered.data.user, false);
  assert.match(registered.response.headers.get('set-cookie'), /HttpOnly/);
  registeredUserId = registered.data.user.id;

  const stored = await User.findById(registeredUserId).lean();
  assert.notEqual(stored.passwordHash, password);
  assert.ok(stored.passwordSalt);

  const loggedIn = await request('/api/auth/login', 'POST', { email, password });
  assert.equal(loggedIn.response.status, 200);
  assert.equal(loggedIn.data.user.id, registeredUserId);
  assert.equal(typeof loggedIn.data.csrfToken, 'string');

  const duplicate = await request('/api/auth/register', 'POST', { email, password });
  assert.equal(duplicate.response.status, 409);

  const invalidPassword = await request('/api/auth/register', 'POST', {
    email: `weak-${Date.now()}@example.test`,
    password: 'short',
  });
  assert.equal(invalidPassword.response.status, 400);
});

test('public GitHub import persists and supports issue CRUD', async () => {
  const imported = await request('/api/repos', 'POST', {
    url: `https://github.com/${importedRepoName}`,
  });
  assert.equal(imported.response.status, 200, JSON.stringify(imported.data));
  assert.equal(imported.data.name, importedRepoName);
  importedRepoId = imported.data._id;
  assert.equal(imported.data.owner, String(owner._id));

  const savedRepo = await Repo.findById(importedRepoId).lean();
  assert.equal(savedRepo.name, importedRepoName);
  assert.ok(Array.isArray(savedRepo.files));
  assert.ok(savedRepo.url.startsWith('https://github.com/'));

  const listed = await request('/api/repos');
  assert.equal(listed.response.status, 200);
  assert.ok(listed.data.some(repo => repo._id === importedRepoId));
  assert.equal(listed.data.some(repo => repo.owner === String(otherOwner._id)), false);
  const isolatedList = await request('/api/repos', 'GET', undefined, otherSession);
  assert.deepEqual(isolatedList.data, []);

  const created = await request(`/api/repos/${importedRepoId}/issues`, 'POST', {
    title: `RepoLens integration check ${Date.now()}`,
    severity: 'Low',
  });
  assert.equal(created.response.status, 201, JSON.stringify(created.data));
  createdIssueId = created.data._id;

  const persistedIssue = await Issue.findById(createdIssueId).lean();
  assert.equal(persistedIssue.severity, 'Low');
  assert.equal(persistedIssue.status, 'Open');

  const listedIssues = await request(`/api/repos/${importedRepoId}/issues`);
  assert.ok(listedIssues.data.some(issue => issue._id === createdIssueId));
  const isolatedIssues = await request(`/api/repos/${importedRepoId}/issues`, 'GET', undefined, otherSession);
  assert.equal(isolatedIssues.response.status, 404);

  const updated = await request(`/api/issues/${createdIssueId}`, 'PATCH', {
    title: 'RepoLens integration check updated',
    status: 'In Progress',
  });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.data.status, 'In Progress');

  const persistedUpdate = await Issue.findById(createdIssueId).lean();
  assert.equal(persistedUpdate.title, 'RepoLens integration check updated');
  assert.equal(persistedUpdate.status, 'In Progress');

  const crossUserUpdate = await request(`/api/issues/${createdIssueId}`, 'PATCH', {
    title: 'Unauthorized change',
  }, otherSession);
  assert.equal(crossUserUpdate.response.status, 404);
  const crossUserDelete = await request(`/api/issues/${createdIssueId}`, 'DELETE', undefined, otherSession);
  assert.equal(crossUserDelete.response.status, 404);

  const deleted = await request(`/api/issues/${createdIssueId}`, 'DELETE');
  assert.equal(deleted.response.status, 200);
  assert.equal(await Issue.findById(createdIssueId), null);
  createdIssueId = undefined;
});
