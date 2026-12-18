import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { isPublicRepository, parseRepo, summarize } from './analyze.js';
import {
  User,
  createSession,
  getAllowedOrigins,
  hashPassword,
  requireAuth,
  requireCsrf,
  requireTrustedOrigin,
  sessionCookie,
  sessionMiddleware,
  validateProductionConfig,
  verifyPassword,
} from './auth.js';

const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
const configuredOrigins = getAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin)) return callback(null, true);
      return callback(Object.assign(new Error('Origin is not allowed'), { status: 403 }));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '32kb' }));
app.use('/api', sessionMiddleware);
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'API rate limit reached; try again later' },
}));
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Authentication rate limit reached; try again later' },
});
const importRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Repository import rate limit reached; try again later' },
});

const Repo = mongoose.model(
  'Repo',
  new mongoose.Schema(
    {
      owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      name: { type: String, required: true },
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
Repo.schema.index({ owner: 1, name: 1 }, { unique: true });
const Issue = mongoose.model(
  'Issue',
  new mongoose.Schema(
    {
      owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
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

function currentUser(req, res) {
  let allowed = false;
  requireAuth(req, res, () => {
    req.userId = req.session.sub;
    allowed = true;
  });
  return allowed ? req.userId : null;
}

function authorizeWrite(req, res) {
  if (!currentUser(req, res)) return false;
  let allowed = false;
  requireTrustedOrigin(req, res, () => {
    requireCsrf(req, res, () => {
      allowed = true;
    });
  });
  return allowed;
}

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

app.post('/api/auth/register', authRateLimit, requireTrustedOrigin, wrap(async (req, res) => {
  if (!isObjectBody(req.body) || typeof req.body.email !== 'string' || typeof req.body.password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const email = req.body.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  if (req.body.password.length < 12 || req.body.password.length > 128) {
    return res.status(400).json({ error: 'Password must be 12 to 128 characters' });
  }
  const credentials = await hashPassword(req.body.password);
  let user;
  try {
    user = await User.create({ email, passwordHash: credentials.hash, passwordSalt: credentials.salt });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'An account with that email already exists' });
    throw error;
  }
  const session = createSession(user._id);
  res.setHeader('Set-Cookie', sessionCookie(session.token));
  return res.status(201).json({ user: { id: String(user._id), email: user.email }, csrfToken: session.csrf });
}));

app.post('/api/auth/login', authRateLimit, requireTrustedOrigin, wrap(async (req, res) => {
  if (!isObjectBody(req.body) || typeof req.body.email !== 'string' || typeof req.body.password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email });
  const valid = user
    ? await verifyPassword(req.body.password, user.passwordSalt, user.passwordHash)
    : false;
  if (!valid) return res.status(401).json({ error: 'Email or password is incorrect' });
  const session = createSession(user._id);
  res.setHeader('Set-Cookie', sessionCookie(session.token));
  return res.json({ user: { id: String(user._id), email: user.email }, csrfToken: session.csrf });
}));

app.get('/api/auth/me', wrap(async (req, res) => {
  const userId = currentUser(req, res);
  if (!userId) return;
  const user = await User.findById(userId).select('email').lean();
  if (!user) return res.status(401).json({ error: 'Authentication required' });
  return res.json({ user: { id: String(user._id), email: user.email }, csrfToken: req.session.csrf });
}));

app.post('/api/auth/logout', requireTrustedOrigin, wrap(async (req, res) => {
  if (!authorizeWrite(req, res)) return;
  res.setHeader('Set-Cookie', sessionCookie('', true));
  return res.json({ ok: true });
}));

app.get(
  '/api/repos',
  wrap(async (req, res) => {
    const userId = currentUser(req, res);
    if (!userId) return;
    res.json(await Repo.find({ owner: userId }).sort({ updatedAt: -1 }));
  }),
);

app.post(
  '/api/repos',
  importRateLimit,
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
    if (!authorizeWrite(req, res)) return;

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
      owner: req.userId,
      name: `${owner}/${repository}`,
      url: metadata.html_url,
      ...summary,
      languages,
      truncated: Boolean(tree.truncated),
      dependencies,
    };
    const saved = await Repo.findOneAndUpdate({ owner: req.userId, name: data.name }, data, {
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
    const userId = currentUser(req, res);
    if (!userId) return;
    if (!(await Repo.exists({ _id: req.params.id, owner: userId }))) {
      return res.status(404).json({ error: 'Repository not found' });
    }
    return res.json(await Issue.find({ repo: req.params.id, owner: userId }).sort({ createdAt: -1 }));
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
    if (!authorizeWrite(req, res)) return;
    if (!(await Repo.exists({ _id: req.params.id, owner: req.userId }))) {
      return res.status(404).json({ error: 'Repository not found' });
    }
    return res.status(201).json(
      await Issue.create({
        owner: req.userId,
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
    if (!authorizeWrite(req, res)) return;

    const issue = await Issue.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, req.body, {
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
    if (!authorizeWrite(req, res)) return;
    const issue = await Issue.findOneAndDelete({ _id: req.params.id, owner: req.userId });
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

export async function prepareDatabaseIndexes() {
  const indexes = await Repo.collection.indexes();
  const legacyUniqueName = indexes.find(index => index.name === 'name_1' && index.unique);
  if (legacyUniqueName) await Repo.collection.dropIndex('name_1');
  await Repo.collection.createIndex({ owner: 1, name: 1 }, { unique: true });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    validateProductionConfig();
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/repolens');
    await prepareDatabaseIndexes();
    const port = process.env.PORT || 4000;
    const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
    app.listen(port, host, () => {
      console.log(`RepoLens API listening on ${host}:${port}`);
    });
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exitCode = 1;
  }
}
