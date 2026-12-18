const REPO_URL_ERROR = 'Enter a public GitHub repository URL';

export function parseRepo(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(REPO_URL_ERROR);
  }

  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'github.com' ||
    url.port ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(REPO_URL_ERROR);
  }

  const parts = url.pathname.slice(1).split('/');
  if (parts.at(-1) === '') parts.pop();
  if (parts.length !== 2 || !parts.every(part => /^[\w.-]+$/.test(part))) {
    throw new Error(REPO_URL_ERROR);
  }

  const [owner, rawRepository] = parts;
  const repository = rawRepository.replace(/\.git$/i, '');
  if (!owner || !repository) throw new Error(REPO_URL_ERROR);
  return [owner, repository];
}

export function isPublicRepository(metadata) {
  return metadata?.private === false;
}

export function summarize(tree) {
  if (!Array.isArray(tree)) throw new Error('GitHub returned an invalid file tree');

  const files = tree
    .filter(item => item?.type === 'blob' && typeof item.path === 'string')
    .map(item => item.path);

  return {
    files,
    checks: [
      { name: 'README', present: files.some(path => /^readme(\.|$)/i.test(path)) },
      {
        name: 'Tests',
        present: files.some(path => /(^|\/)(tests?|__tests__)(\/|$)|\.(test|spec)\./i.test(path)),
      },
      { name: 'Package manifest', present: files.includes('package.json') },
    ],
  };
}
