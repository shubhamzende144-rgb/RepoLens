import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
let csrfToken = null;

async function api(path, method = 'GET', body) {
  const headers = body === undefined ? {} : { 'Content-Type': 'application/json' };
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    if (!csrfToken) throw new Error('Your session expired. Sign in again.');
    headers['X-CSRF-Token'] = csrfToken;
  }
  const response = await fetch(`${apiBase}${path}`, {
    method,
    headers,
    credentials: 'include',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The server returned an invalid response');
  }
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repositories, setRepositories] = useState([]);
  const [repository, setRepository] = useState(null);
  const [url, setUrl] = useState('');
  const [issues, setIssues] = useState([]);
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [filter, setFilter] = useState('');
  const [editingIssue, setEditingIssue] = useState(null);
  const [editedTitle, setEditedTitle] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async action => {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (requestError) {
      if (requestError.status === 401) {
        csrfToken = null;
        setUser(null);
        setAuthMode('login');
        setRepositories([]);
        setRepository(null);
        setIssues([]);
      }
      setError(requestError.message || 'The request could not be completed');
    } finally {
      setBusy(false);
    }
  };

  const refreshIssues = async repositoryId => {
    setIssues(await api(`/repos/${repositoryId}/issues`));
  };

  const selectRepository = async selected => {
    const nextIssues = await api(`/repos/${selected._id}/issues`);
    setRepository(selected);
    setIssues(nextIssues);
    setFilter('');
    setEditingIssue(null);
  };

  useEffect(() => {
    let active = true;
    api('/auth/me').then(async session => {
      csrfToken = session.csrfToken;
      if (!active) return;
      setUser(session.user);
      setRepositories(await api('/repos'));
    }).catch(sessionError => {
      if (active && sessionError.status !== 401) setError(sessionError.message);
    }).finally(() => {
      if (active) setAuthReady(true);
    });
    return () => { active = false; };
  }, []);

  const submitAuth = event => {
    event.preventDefault();
    run(async () => {
      const result = await api(`/auth/${authMode}`, 'POST', { email, password });
      csrfToken = result.csrfToken;
      setUser(result.user);
      setPassword('');
      setError('');
      setRepositories(await api('/repos'));
    });
  };

  const logout = () => run(async () => {
    await api('/auth/logout', 'POST', {});
    csrfToken = null;
    setUser(null);
    setRepositories([]);
    setRepository(null);
    setIssues([]);
    setError('');
  });

  const importRepository = event => {
    event.preventDefault();
    run(async () => {
      const saved = await api('/repos', 'POST', { url });
      setRepositories(await api('/repos'));
      await selectRepository(saved);
      setUrl('');
    });
  };

  const addIssue = event => {
    event.preventDefault();
    run(async () => {
      await api(`/repos/${repository._id}/issues`, 'POST', { title, severity });
      setTitle('');
      await refreshIssues(repository._id);
    });
  };

  const saveIssueTitle = issueId => {
    run(async () => {
      await api(`/issues/${issueId}`, 'PATCH', { title: editedTitle.trim() });
      setEditingIssue(null);
      setEditedTitle('');
      await refreshIssues(repository._id);
    });
  };

  const visibleFiles = (repository?.files || []).filter(path =>
    path.toLowerCase().includes(filter.toLowerCase()),
  );
  const activeIssues = issues.filter(issue => issue.status !== 'Resolved').length;

  if (!authReady) {
    return <main><p role="status">Checking your session…</p></main>;
  }

  if (!user) {
    return (
      <main className="auth-page">
        <header className="topbar">
          <strong className="brand">RepoLens <span>/ workspace</span></strong>
          <span className="topbar__caption">Private, personal workspace</span>
        </header>
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">REPOSITORY INTELLIGENCE</p>
          <h1 id="page-title">{authMode === 'login' ? 'Welcome back.' : 'Create your workspace.'}</h1>
          <p>Sign in to keep your repositories and issues private to your account.</p>
        </section>
        <form className="auth-form" onSubmit={submitAuth}>
          <label htmlFor="account-email">Email</label>
          <input id="account-email" autoComplete="email" required type="email" value={email} onChange={event => setEmail(event.target.value)} />
          <label htmlFor="account-password">Password</label>
          <input
            id="account-password"
            autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
            minLength={authMode === 'register' ? 12 : undefined}
            required
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={busy} type="submit">{busy ? 'Working…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button>
          <button
            className="button-secondary"
            disabled={busy}
            onClick={() => {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
              setError('');
            }}
            type="button"
          >
            {authMode === 'login' ? 'Create an account' : 'I already have an account'}
          </button>
          {authMode === 'register' && <small>Use a password of at least 12 characters.</small>}
        </form>
      </main>
    );
  }

  return (
    <main>
      <header className="topbar">
        <strong className="brand">RepoLens <span>/ workspace</span></strong>
        <div className="account-actions">
          <span className="topbar__caption">{user.email}</span>
          <button className="button-secondary" disabled={busy} onClick={logout} type="button">Sign out</button>
        </div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">PUBLIC REPOSITORY EXPLORER</p>
        <h1 id="page-title">Understand your codebase.</h1>
        <p>Explore repository structure and keep engineering issues in one place.</p>
      </section>

      <form className="import-form" onSubmit={importRepository}>
        <label className="visually-hidden" htmlFor="repository-url">GitHub repository URL</label>
        <input
          id="repository-url"
          required
          type="url"
          placeholder="https://github.com/owner/repository"
          value={url}
          onChange={event => setUrl(event.target.value)}
        />
        <button disabled={busy} type="submit">{busy ? 'Working…' : 'Analyze repository'}</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="layout">
        <aside aria-labelledby="saved-heading">
          <div className="section-heading">
            <h2 id="saved-heading">Saved repositories</h2>
            <span className="count">{repositories.length}</span>
          </div>
          {repositories.length ? (
            <nav aria-label="Saved repositories">
              {repositories.map(saved => (
                <button
                  aria-current={repository?._id === saved._id ? 'page' : undefined}
                  className={`repository-link${repository?._id === saved._id ? ' is-selected' : ''}`}
                  disabled={busy}
                  key={saved._id}
                  onClick={() => run(() => selectRepository(saved))}
                  type="button"
                >
                  {saved.name}
                </button>
              ))}
            </nav>
          ) : (
            <p className="muted empty-state">No repositories yet. Import a public GitHub repository to get started.</p>
          )}
        </aside>

        <article className="workspace">
          {repository ? (
            <>
              <div className="repository-heading">
                <div>
                  <p className="eyebrow">ANALYSIS</p>
                  <h2>{repository.name}</h2>
                </div>
                <a href={repository.url} target="_blank" rel="noreferrer">Open on GitHub ↗</a>
              </div>

              {repository.truncated && (
                <p className="notice" role="status">GitHub returned a partial file tree. Some files may be missing.</p>
              )}

              <div className="metrics" aria-label="Repository summary">
                <section className="metric">
                  <b>{repository.files?.length || 0}</b>
                  <p>Files returned</p>
                </section>
                <section className="metric">
                  <b>{repository.dependencies?.length || 0}</b>
                  <p>Root packages</p>
                </section>
                <section className="metric">
                  <b>{activeIssues}</b>
                  <p>Active issues</p>
                </section>
              </div>

              <section>
                <h3>Repository checks</h3>
                <ul className="check-list">
                  {(repository.checks || []).map(check => (
                    <li key={check.name}>
                      <span className={check.present ? 'check-mark is-present' : 'check-mark'} aria-hidden="true">
                        {check.present ? '✓' : '—'}
                      </span>
                      {check.name}
                    </li>
                  ))}
                </ul>
                <small>Presence checks only; these do not assess code quality or security.</small>
              </section>

              <section>
                <h3>Languages <span className="muted">(bytes)</span></h3>
                {Object.keys(repository.languages || {}).length ? (
                  <ul className="language-list">
                    {Object.entries(repository.languages).map(([name, bytes]) => (
                      <li key={name}><span>{name}</span><b>{Number(bytes).toLocaleString()}</b></li>
                    ))}
                  </ul>
                ) : <p className="muted">No language data available.</p>}
                <h3 className="subheading">Root dependencies</h3>
                <p className="dependency-list">
                  {repository.dependencies?.length ? repository.dependencies.join(', ') : 'None detected'}
                </p>
              </section>

              <section>
                <div className="section-heading">
                  <h3>File explorer</h3>
                  <span className="count">{visibleFiles.length}</span>
                </div>
                <label className="visually-hidden" htmlFor="file-filter">Filter repository file paths</label>
                <input
                  id="file-filter"
                  placeholder="Filter paths"
                  value={filter}
                  onChange={event => setFilter(event.target.value)}
                />
                <div className="files" role="list" aria-label="Repository files">
                  {visibleFiles.length ? visibleFiles.map(path => (
                    <div key={path} role="listitem">{path}</div>
                  )) : <p className="muted">{filter ? 'No matching paths.' : 'No files returned.'}</p>}
                </div>
              </section>

              <section>
                <div className="section-heading">
                  <h3>Issue tracker</h3>
                  <span className="count">{issues.length}</span>
                </div>
                <form className="issue-form" onSubmit={addIssue}>
                  <label className="visually-hidden" htmlFor="new-issue-title">New issue title</label>
                  <input
                    id="new-issue-title"
                    required
                    maxLength={200}
                    value={title}
                    onChange={event => setTitle(event.target.value)}
                    placeholder="New issue"
                  />
                  <label className="visually-hidden" htmlFor="new-issue-severity">Issue severity</label>
                  <select id="new-issue-severity" value={severity} onChange={event => setSeverity(event.target.value)}>
                    {['Low', 'Medium', 'High'].map(value => <option key={value}>{value}</option>)}
                  </select>
                  <button disabled={busy} type="submit">Add issue</button>
                </form>

                {issues.length ? (
                  <ul className="issue-list">
                    {issues.map(issue => (
                      <li className="issue" key={issue._id}>
                        {editingIssue === issue._id ? (
                          <form
                            className="edit-issue-form"
                            onSubmit={event => {
                              event.preventDefault();
                              saveIssueTitle(issue._id);
                            }}
                          >
                            <label className="visually-hidden" htmlFor={`edit-${issue._id}`}>Edit issue title</label>
                            <input
                              id={`edit-${issue._id}`}
                              autoFocus
                              required
                              maxLength={200}
                              value={editedTitle}
                              onChange={event => setEditedTitle(event.target.value)}
                            />
                            <button disabled={busy} type="submit">Save</button>
                            <button
                              className="button-secondary"
                              disabled={busy}
                              onClick={() => setEditingIssue(null)}
                              type="button"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <>
                            <div className="issue__summary">
                              <span className="issue__title">{issue.title}</span>
                              <span className={`severity severity--${issue.severity.toLowerCase()}`}>
                                {issue.severity}
                              </span>
                            </div>
                            <div className="issue__actions">
                              <label className="visually-hidden" htmlFor={`status-${issue._id}`}>
                                Status for {issue.title}
                              </label>
                              <select
                                id={`status-${issue._id}`}
                                disabled={busy}
                                value={issue.status}
                                onChange={event => run(async () => {
                                  await api(`/issues/${issue._id}`, 'PATCH', { status: event.target.value });
                                  await refreshIssues(repository._id);
                                })}
                              >
                                {['Open', 'In Progress', 'Resolved'].map(value => (
                                  <option key={value}>{value}</option>
                                ))}
                              </select>
                              <button
                                className="button-secondary"
                                disabled={busy}
                                onClick={() => {
                                  setEditingIssue(issue._id);
                                  setEditedTitle(issue.title);
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="button-danger"
                                disabled={busy}
                                onClick={() => run(async () => {
                                  await api(`/issues/${issue._id}`, 'DELETE');
                                  await refreshIssues(repository._id);
                                })}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : <p className="muted empty-state">No issues tracked for this repository.</p>}
              </section>
            </>
          ) : (
            <div className="welcome-state">
              <span className="welcome-state__icon" aria-hidden="true">⌘</span>
              <h2>Select a repository</h2>
              <p>Choose a saved project or enter a public GitHub URL to view its structure and track issues.</p>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
