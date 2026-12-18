import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import mongoose from 'mongoose';

const scrypt = promisify(scryptCallback);
const SESSION_COOKIE = 'repolens_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const DEVELOPMENT_SESSION_SECRET = randomBytes(32).toString('base64url');

export const User = mongoose.models.User || mongoose.model(
  'User',
  new mongoose.Schema(
    {
      email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
      passwordHash: { type: String, required: true },
      passwordSalt: { type: String, required: true },
    },
    { timestamps: true },
  ),
);

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET || (process.env.NODE_ENV === 'production' ? '' : DEVELOPMENT_SESSION_SECRET);
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 bytes');
  }
  return secret;
}

export function getAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173,http://127.0.0.1:5173');
  return raw.split(',').map(origin => origin.trim()).filter(Boolean);
}

export function validateProductionConfig() {
  if (process.env.NODE_ENV !== 'production') return;
  getSessionSecret();
  const origins = getAllowedOrigins();
  if (!origins.length || origins.some(origin => {
    try {
      const parsed = new URL(origin);
      return parsed.protocol !== 'https:' || parsed.origin !== origin;
    } catch {
      return true;
    }
  })) {
    throw new Error('CLIENT_ORIGIN must contain exact HTTPS origins in production');
  }
  if (!process.env.MONGODB_URI || !process.env.MONGODB_URI.startsWith('mongodb')) {
    throw new Error('MONGODB_URI must be configured in production');
  }
}

export async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const derived = await scrypt(password, salt, 64);
  return { salt, hash: derived.toString('hex') };
}

export async function verifyPassword(password, salt, expectedHash) {
  if (typeof salt !== 'string' || typeof expectedHash !== 'string') return false;
  const { hash } = await hashPassword(password, salt);
  const actual = Buffer.from(hash, 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', getSessionSecret()).update(body).digest('base64url');
  return `${body}.${signature}`;
}

export function createSession(userId, now = Date.now()) {
  const csrf = randomBytes(32).toString('base64url');
  const token = sign({
    sub: String(userId),
    csrf,
    exp: Math.floor(now / 1000) + SESSION_SECONDS,
  });
  return { token, csrf };
}

export function verifySession(token, now = Date.now()) {
  if (typeof token !== 'string') return null;
  const [body, signature, extra] = token.split('.');
  if (!body || !signature || extra !== undefined) return null;
  try {
    const expected = createHmac('sha256', getSessionSecret()).update(body).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (typeof payload.sub !== 'string' || typeof payload.csrf !== 'string' || payload.exp <= Math.floor(now / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookie(token, clear = false) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${clear ? '' : encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secure}; Max-Age=${clear ? 0 : SESSION_SECONDS}`;
}

function cookieValue(request, name) {
  const cookies = request.headers.cookie || '';
  for (const part of cookies.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function sessionMiddleware(req, res, next) {
  let token;
  try {
    token = cookieValue(req, SESSION_COOKIE);
    req.session = verifySession(token);
  } catch {
    req.session = null;
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.session) return res.status(401).json({ error: 'Authentication required' });
  req.userId = req.session.sub;
  next();
}

export function requireTrustedOrigin(req, res, next) {
  const origin = req.get('origin');
  const allowed = getAllowedOrigins();
  if (origin && allowed.includes(origin)) return next();
  if (!origin && process.env.NODE_ENV !== 'production') return next();
  return res.status(403).json({ error: 'Request origin is not allowed' });
}

export function requireCsrf(req, res, next) {
  const provided = req.get('x-csrf-token');
  const expected = req.session?.csrf;
  if (typeof provided !== 'string' || typeof expected !== 'string') {
    return res.status(403).json({ error: 'CSRF token is required' });
  }
  const actual = Buffer.from(provided);
  const target = Buffer.from(expected);
  if (actual.length !== target.length || !timingSafeEqual(actual, target)) {
    return res.status(403).json({ error: 'CSRF token is invalid' });
  }
  return next();
}

export function sessionCookieName() {
  return SESSION_COOKIE;
}

