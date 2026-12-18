import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../server/index.js';

const requireFromServer = createRequire(new URL('../../server/package.json', import.meta.url));
const mongoose = requireFromServer('mongoose');
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/repolens';
const repositoryName = 'octocat/Hello-World';
const evidenceDir = resolve(dirname(fileURLToPath(import.meta.url)), '../evidence');
let Repo;
let Issue;
let previousRepository;
let importedRepositoryId;
let createdIssueId;

test.beforeAll(async () => {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  Repo = mongoose.model('Repo');
  Issue = mongoose.model('Issue');
  previousRepository = await Repo.findOne({ name: repositoryName }).lean();
  await mkdir(evidenceDir, { recursive: true });
});

test.afterAll(async () => {
  if (Issue && createdIssueId) await Issue.findByIdAndDelete(createdIssueId);
  if (Repo && importedRepositoryId) {
    if (previousRepository) {
      await Repo.collection.replaceOne({ _id: previousRepository._id }, previousRepository);
    } else {
      await Repo.findByIdAndDelete(importedRepositoryId);
    }
  }
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

test('desktop and mobile repository import and issue lifecycle', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Understand your codebase.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Saved repositories' })).toBeVisible();

  await page.getByLabel('GitHub repository URL').fill(`https://github.com/${repositoryName}`);
  const importResponsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' &&
    response.url().endsWith('/api/repos'),
  );
  await page.getByRole('button', { name: 'Analyze repository' }).click();
  const importResponse = await importResponsePromise;
  expect(importResponse.status()).toBe(200);
  importedRepositoryId = (await importResponse.json())._id;

  await expect(page.getByRole('heading', { name: repositoryName })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'File explorer' })).toBeVisible();
  await page.screenshot({ path: resolve(evidenceDir, 'repolens-desktop.png'), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: repositoryName })).toBeVisible();
  await page.screenshot({ path: resolve(evidenceDir, 'repolens-mobile.png'), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });

  const initialTitle = `Playwright issue ${Date.now()}`;
  const updatedTitle = `${initialTitle} updated`;
  await page.getByLabel('New issue title').fill(initialTitle);
  await page.getByLabel('Issue severity').selectOption('High');
  const createIssueResponsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' &&
    response.url().endsWith(`/api/repos/${importedRepositoryId}/issues`),
  );
  await page.getByRole('button', { name: 'Add issue' }).click();
  const createIssueResponse = await createIssueResponsePromise;
  expect(createIssueResponse.status()).toBe(201);
  createdIssueId = (await createIssueResponse.json())._id;
  await expect(page.getByText(initialTitle, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Edit issue title').fill(updatedTitle);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(updatedTitle, { exact: true })).toBeVisible();
  await page.getByLabel(`Status for ${updatedTitle}`).selectOption('Resolved');
  await expect(page.getByLabel(`Status for ${updatedTitle}`)).toHaveValue('Resolved');
  await page.screenshot({ path: resolve(evidenceDir, 'repolens-issue-tracker.png'), fullPage: true });

  const issueRow = page.locator('.issue').filter({ hasText: updatedTitle });
  await issueRow.getByRole('button', { name: 'Delete' }).click();
  await expect(issueRow).toHaveCount(0);
});
