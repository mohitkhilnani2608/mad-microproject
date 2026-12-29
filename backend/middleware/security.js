import crypto from 'node:crypto';
import helmet from 'helmet';
import cors from 'cors';
import { env } from '../config/env.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'password_hash',
  'token',
  'accesstoken',
  'refreshtoken',
  'jwt',
  'secret',
  'mfasecret',
  'mfa_secret',
  'authorization',
  'cookie',
  'set-cookie',
  'otp',
  'code',
  'cardnumber',
  'cvv',
  'x-bms-signature',
]);

/**
 * Recursively redacts secrets/PII so sensitive data never leaks into logs.
 */
export function redact(value, depth = 0) {
  if (depth > 4 || value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.length > 200) return `${value.slice(0, 120)}...[truncated]`;
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : redact(v, depth + 1);
    }
    return out;
  }
  return value;
}

/**
 * Escapes HTML special characters to block stored & reflected XSS payloads.
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeText(str, maxLen = 600) {
  if (typeof str !== 'string') return '';
  return escapeHtml(str.trim().slice(0, maxLen));
}

export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'", ...env.allowedOrigins],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: env.isProd ? [] : null,
    },
  },
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});

/**
 * Tightened CORS allowlist — never allows wildcard '*' with credentials.
 */
export const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow same-origin / curl / native mobile apps (no Origin header)
    if (!origin) return callback(null, true);
    if (env.allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Client-Type'],
  exposedHeaders: ['X-Cache', 'X-Request-Id'],
  maxAge: 600,
});

/**
 * Double-Submit CSRF protection for browser cookie-based sessions.
 * Mobile apps authenticating with Authorization: Bearer (not cookies) skip CSRF.
 */
export const CSRF_COOKIE = 'bms_csrf';

export function issueCsrfToken(res) {
  const token = crypto.randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false, // Must be readable by same-origin JS to echo in X-CSRF-Token header
    sameSite: 'strict',
    secure: env.isProd,
    path: '/',
  });
  return token;
}

export function csrfProtection(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  // Payment webhooks authenticate via HMAC signature instead of browser CSRF
  if (req.path.startsWith('/api/webhooks')) return next();
  // Mobile apps using hardware SecureStore Bearer tokens (no cookie session) are immune to CSRF
  if (req.headers['x-client-type'] === 'mobile' && req.headers.authorization?.startsWith('Bearer ')) {
    return next();
  }
  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token' });
  }
  return next();
}

/**
 * Safe request logger that attaches X-Request-Id and redacts sensitive fields.
 */
export function safeLogger(req, res, next) {
  const reqId = crypto.randomUUID().slice(0, 8);
  res.setHeader('X-Request-Id', reqId);
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(
      `[${reqId}] ${req.method} ${req.originalUrl.split('?')[0]} -> ${res.statusCode} (${ms}ms)`
    );
  });
  next();
}
