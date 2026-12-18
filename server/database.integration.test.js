import 'dotenv/config';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from './index.js';

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/repolens';
const importedRepoName = 'octocat/Hello-World';
let server;
let baseUrl;
let Repo;
let Issue;
let originalRepo;
let importedRepoId;
let createdIssueId;

before(async () => {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  Repo = mongoose.model('Repo');
  Issue = mongoose.model('Issue');
  originalRepo = await Repo.findOne({ name: importedRepoName }).lean();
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
  }
  if (server) await new Promise((resolve, reject) => {
    server.close(error => (error ? reject(error) : resolve()));
  });
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

async function request(path, method = 'GET', body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { response, data: await response.json() };
}

test('live health endpoint confirms MongoDB connectivity', async () => {
  const { response, data } = await request('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(data, { ok: true, database: 'connected' });
});

test('public GitHub import persists and supports issue CRUD', async () => {
  const imported = await request('/api/repos', 'POST', {
    url: `https://github.com/${importedRepoName}`,
  });
  assert.equal(imported.response.status, 200, JSON.stringify(imported.data));
  assert.equal(imported.data.name, importedRepoName);
  importedRepoId = imported.data._id;

  const savedRepo = await Repo.findById(importedRepoId).lean();
  assert.equal(savedRepo.name, importedRepoName);
  assert.ok(Array.isArray(savedRepo.files));
  assert.ok(savedRepo.url.startsWith('https://github.com/'));

  const listed = await request('/api/repos');
  assert.equal(listed.response.status, 200);
  assert.ok(listed.data.some(repo => repo._id === importedRepoId));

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

  const updated = await request(`/api/issues/${createdIssueId}`, 'PATCH', {
    title: 'RepoLens integration check updated',
    status: 'In Progress',
  });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.data.status, 'In Progress');

  const persistedUpdate = await Issue.findById(createdIssueId).lean();
  assert.equal(persistedUpdate.title, 'RepoLens integration check updated');
  assert.equal(persistedUpdate.status, 'In Progress');

  const deleted = await request(`/api/issues/${createdIssueId}`, 'DELETE');
  assert.equal(deleted.response.status, 200);
  assert.equal(await Issue.findById(createdIssueId), null);
  createdIssueId = undefined;
});
