import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPublicRepository, parseRepo, summarize } from './analyze.js';

test('parses a GitHub repository URL and removes a .git suffix', () => {
  assert.deepEqual(parseRepo('https://github.com/a/b.git'), ['a', 'b']);
});

for (const [url, expected] of [
  ['https://github.com/a/b', ['a', 'b']],
  ['https://github.com/a/b/', ['a', 'b']],
  ['https://github.com/a/b.GIT', ['a', 'b']],
  ['https://github.com/a_b/repo.name', ['a_b', 'repo.name']],
]) {
  test(`parses valid repository URL ${url}`, () => {
    assert.deepEqual(parseRepo(url), expected);
  });
}

for (const url of [
  'not a URL',
  'https://example.com/a/b',
  'http://github.com/a/b',
  'https://github.com:8443/a/b',
  'https://user@github.com/a/b',
  'https://github.com/a/b?tab=readme',
  'https://github.com/a/b#readme',
  'https://github.com/a/b/tree/main',
  'https://github.com/a/.git',
  'https://github.com/a',
  'https://github.com/a/b/c',
  'https://github.com/a%2Fb/c',
  'https://github.com//b',
  'https://github.com/acme//widget',
]) {
  test(`rejects unsafe or non-repository URL: ${url}`, () => {
    assert.throws(() => parseRepo(url), /public GitHub repository URL/);
  });
}

test('rejects missing repository URL values', () => {
  for (const value of [undefined, null, '', 4, {}]) {
    assert.throws(() => parseRepo(value), /public GitHub repository URL/);
  }
});

test('only treats explicitly public GitHub repository metadata as public', () => {
  assert.equal(isPublicRepository({ private: false }), true);
  assert.equal(isPublicRepository({ private: true }), false);
  assert.equal(isPublicRepository({}), false);
  assert.equal(isPublicRepository(null), false);
});

test('summarizes files only and detects expected repository markers', () => {
  const result = summarize([
    { type: 'tree', path: 'tests' },
    { type: 'blob', path: 'README.md' },
    { type: 'blob', path: 'src/a.test.js' },
    { type: 'blob', path: 'package.json' },
    { type: 'blob', path: null },
  ]);
  assert.deepEqual(result.files, ['README.md', 'src/a.test.js', 'package.json']);
  assert.deepEqual(result.checks.map(check => check.present), [true, true, true]);
});

test('summarizes an empty repository without reporting markers', () => {
  assert.deepEqual(summarize([]), {
    files: [],
    checks: [
      { name: 'README', present: false },
      { name: 'Tests', present: false },
      { name: 'Package manifest', present: false },
    ],
  });
});

test('ignores malformed tree entries while keeping valid blob paths', () => {
  const result = summarize([
    null,
    {},
    { type: 'blob' },
    { type: 'blob', path: 4 },
    { type: 'blob', path: 'README.md' },
  ]);
  assert.deepEqual(result.files, ['README.md']);
  assert.equal(result.checks[0].present, true);
});

test('detects README filenames case-insensitively', () => {
  assert.equal(summarize([{ type: 'blob', path: 'ReadMe.MD' }]).checks[0].present, true);
});

test('detects test directories and test file suffixes', () => {
  assert.equal(summarize([{ type: 'blob', path: 'src/__tests__/screen.jsx' }]).checks[1].present, true);
  assert.equal(summarize([{ type: 'blob', path: 'src/screen.spec.ts' }]).checks[1].present, true);
});

test('does not count nested package manifests as root package.json', () => {
  assert.equal(summarize([{ type: 'blob', path: 'packages/app/package.json' }]).checks[2].present, false);
});

test('rejects an invalid GitHub file tree', () => {
  assert.throws(() => summarize(null), /invalid file tree/);
});
