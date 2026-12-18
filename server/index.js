import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { isPublicRepository, parseRepo, summarize } from './analyze.js';

const app = express();
const configuredOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map(origin => origin.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin)) return callback(null, true);
      return callback(Object.assign(new Error('Origin is not allowed'), { status: 403 }));
    },
  }),
);
app.use(express.json({ limit: '32kb' }));

const Repo = mongoose.model(
  'Repo',
  new mongoose.Schema(
    {
      name: { type: String, unique: true },
      url: String,
      files: [String],
      checks: [{ name: String, present: Boolean }],
      languages: mongoose.Schema.Types.Mixed,
      truncated: Boolean,
      dependencies: [String],
    },
    { timestamps: true },
  ),
);
const Issue = mongoose.model(
  'Issue',
  new mongoose.Schema(
    {
      repo: { type: mongoose.Schema.Types.ObjectId, required: true },
      title: { type: String, required: true, trim: true, maxlength: 200 },
      severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
      status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    },
    { timestamps: true },
  ),
);

const wrap = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const isObjectId = value => mongoose.Types.ObjectId.isValid(value);
const isObjectBody = body => body !== null && typeof body === 'object' && !Array.isArray(body);

async function github(path) {
  let response;
  try {
    response = await fetch(`https://api.github.com/${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Object.assign(new Error('GitHub API is unavailable; check the network and retry'), { status: 502 });
  }

  if (!response.ok) {
    const rateLimited = response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0';
    const error = rateLimited
      ? 'GitHub API rate limit reached; try again later'
      : response.status === 404
        ? 'GitHub repository or file not found'
        : 'GitHub request failed';
    throw Object.assign(new Error(error), { status: response.status === 404 ? 404 : 502 });
  }
  return response.json();
}

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ ok: connected, database: connected ? 'connected' : 'unavailable' });
});

app.get(
  '/api/repos',
  wrap(async (req, res) => {
    res.json(await Repo.find().sort({ updatedAt: -1 }));
  }),
);

app.post(
  '/api/repos',
  wrap(async (req, res) => {
    if (!isObjectBody(req.body) || typeof req.body.url !== 'string') {
      return res.status(400).json({ error: 'A repository URL is required' });
    }

    let owner;
    let repository;
    try {
      [owner, repository] = parseRepo(req.body.url);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    const path = `repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
    const metadata = await github(path);
    if (!isPublicRepository(metadata)) {
      return res.status(403).json({ error: 'Only public GitHub repositories can be analyzed' });
    }
    const [tree, languages] = await Promise.all([
      github(`${path}/git/trees/${encodeURIComponent(metadata.default_branch)}?recursive=1`),
      github(`${path}/languages`),
    ]);
    const summary = summarize(tree.tree);
    let dependencies = [];

    if (summary.files.includes('package.json')) {
      const manifest = await github(`${path}/contents/package.json`);
      if (typeof manifest.content !== 'string' || manifest.encoding !== 'base64') {
        throw Object.assign(new Error('GitHub did not return a readable root package.json'), { status: 502 });
      }
      let packageJson;
      try {
        packageJson = JSON.parse(Buffer.from(manifest.content, 'base64').toString('utf8'));
      } catch {
        throw Object.assign(new Error('Root package.json contains invalid JSON'), { status: 422 });
      }
      if (!packageJson || typeof packageJson !== 'object' || Array.isArray(packageJson)) {
        throw Object.assign(new Error('Root package.json must contain a JSON object'), { status: 422 });
      }
      for (const field of ['dependencies', 'devDependencies']) {
        const value = packageJson[field];
        if (value !== undefined && (!value || typeof value !== 'object' || Array.isArray(value))) {
          throw Object.assign(new Error(`Root package.json has invalid ${field}`), { status: 422 });
        }
      }
      dependencies = Object.keys({
        ...(packageJson.dependencies || {}),
        ...(packageJson.devDependencies || {}),
      });
    }

    const data = {
      name: `${owner}/${repository}`,
      url: metadata.html_url,
      ...summary,
      languages,
      truncated: Boolean(tree.truncated),
      dependencies,
    };
    const saved = await Repo.findOneAndUpdate({ name: data.name }, data, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    return res.json(saved);
  }),
);

app.get(
  '/api/repos/:id/issues',
  wrap(async (req, res) => {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid repository ID' });
    if (!(await Repo.exists({ _id: req.params.id }))) {
      return res.status(404).json({ error: 'Repository not found' });
    }
    return res.json(await Issue.find({ repo: req.params.id }).sort({ createdAt: -1 }));
  }),
);

app.post(
  '/api/repos/:id/issues',
  wrap(async (req, res) => {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid repository ID' });
    if (!isObjectBody(req.body) || typeof req.body.title !== 'string' || !req.body.title.trim()) {
      return res.status(400).json({ error: 'Issue title is required' });
    }
    if (req.body.title.trim().length > 200) {
      return res.status(400).json({ error: 'Issue title must be 200 characters or fewer' });
    }
    if (req.body.severity !== undefined && !['Low', 'Medium', 'High'].includes(req.body.severity)) {
      return res.status(400).json({ error: 'Severity must be Low, Medium, or High' });
    }
    if (!(await Repo.exists({ _id: req.params.id }))) {
      return res.status(404).json({ error: 'Repository not found' });
    }
    return res.status(201).json(
      await Issue.create({
        repo: req.params.id,
        title: req.body.title,
        severity: req.body.severity,
      }),
    );
  }),
);

app.patch(
  '/api/issues/:id',
  wrap(async (req, res) => {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid issue ID' });
    if (!isObjectBody(req.body)) return res.status(400).json({ error: 'An update object is required' });

    const allowed = ['title', 'severity', 'status'];
    const keys = Object.keys(req.body);
    if (!keys.length || keys.some(key => !allowed.includes(key))) {
      return res.status(400).json({ error: 'Provide only title, severity, or status to update' });
    }
    if (
      ('title' in req.body &&
        (typeof req.body.title !== 'string' || !req.body.title.trim() || req.body.title.trim().length > 200)) ||
      ('severity' in req.body && !['Low', 'Medium', 'High'].includes(req.body.severity)) ||
      ('status' in req.body && !['Open', 'In Progress', 'Resolved'].includes(req.body.status))
    ) {
      return res.status(400).json({ error: 'Issue update contains an invalid title, severity, or status' });
    }

    const issue = await Issue.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });
    return issue ? res.json(issue) : res.status(404).json({ error: 'Issue not found' });
  }),
);

app.delete(
  '/api/issues/:id',
  wrap(async (req, res) => {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid issue ID' });
    const issue = await Issue.findByIdAndDelete(req.params.id);
    return issue ? res.json({ ok: true }) : res.status(404).json({ error: 'Issue not found' });
  }),
);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ error: 'Repository is already saved' });
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ error: 'Request contains invalid data' });
  }
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large' });
  if (error.status && error.status < 500) return res.status(error.status).json({ error: error.message });
  console.error('Request failed:', error.message);
  return res.status(500).json({ error: 'Server request failed' });
});

export default app;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/repolens');
    const port = process.env.PORT || 4000;
    const host = process.env.HOST || '127.0.0.1';
    app.listen(port, host, () => {
      console.log(`RepoLens API listening on ${host}:${port}`);
    });
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exitCode = 1;
  }
}
