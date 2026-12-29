import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { z } from 'zod';
import { db, logAudit } from '../db/database.js';
import { env } from '../config/env.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { issueCsrfToken } from '../middleware/security.js';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  requireAuth,
  signAccessToken,
  signRefreshToken,
  signMfaPendingToken,
} from '../middleware/auth.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().max(20).optional().default(''),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one digit'),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
});

const mfaVerifySchema = z.object({
  token: z.string().trim().regex(/^\d{6}$/, 'Enter a 6-digit OTP code'),
  mfaTicket: z.string().min(10).optional(),
});

function sha256(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    role: u.role,
    avatarUrl: u.avatar_filename ? `/api/uploads/avatars/${u.avatar_filename}` : null,
    mfaEnabled: Boolean(u.mfa_enabled),
    createdAt: u.created_at,
  };
}

function issueSession(req, res, user) {
  const accessToken = signAccessToken(user);
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken(user, jti);
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();

  // Store only SHA-256 hash of refresh token in SQLite for rotation & revocation
  db.prepare(`
    INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at)
    VALUES (?, ?, ?, ?, 0, ?)
  `).run(jti, user.id, sha256(refreshToken), expiresAt, new Date().toISOString());

  // Set HttpOnly cookies for Web (immune to XSS token theft from localStorage)
  res.cookie(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: env.isProd,
    maxAge: 15 * 60 * 1000,
    path: '/',
  });
  res.cookie(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: env.isProd,
    maxAge: 7 * 24 * 3600 * 1000,
    path: '/api/auth',
  });

  const isMobile = req.headers['x-client-type'] === 'mobile';
  return {
    user: publicUser(user),
    // Mobile Expo app stores these ONLY in hardware-backed SecureStore (never AsyncStorage)
    ...(isMobile ? { accessToken, refreshToken } : {}),
  };
}

router.get('/csrf', (_req, res) => {
  const csrfToken = issueCsrfToken(res);
  res.json({ csrfToken });
});

router.post('/register', authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  // Salted slow bcrypt hashing (cost factor >= 12)
  const salt = await bcrypt.genSalt(env.bcryptRounds);
  const passwordHash = await bcrypt.hash(parsed.data.password, salt);
  const id = `usr-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  // Server strictly enforces 'user' role (blocks privilege escalation via client payload)
  db.prepare(`
    INSERT INTO users (id, name, email, phone, password_hash, role, mfa_enabled, created_at)
    VALUES (?, ?, ?, ?, ?, 'user', 0, ?)
  `).run(id, parsed.data.name, email, parsed.data.phone, passwordHash, now);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  logAudit({ actorId: id, action: 'REGISTER', resource: `user:${id}`, status: 'ok', ip: req.ip });
  issueCsrfToken(res);
  return res.status(201).json(issueSession(req, res, user));
});

router.post('/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Enter a valid email and password' });
  }

  const email = parsed.data.email.toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const valid = user ? await bcrypt.compare(parsed.data.password, user.password_hash) : false;

  if (!user || !valid) {
    logAudit({ action: 'LOGIN_FAILED', resource: `email:${email}`, status: 'denied', ip: req.ip });
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Step 2: If MFA is enabled, require TOTP 6-digit verification before issuing session JWT
  if (user.mfa_enabled && user.mfa_secret) {
    const mfaTicket = signMfaPendingToken(user);
    logAudit({ actorId: user.id, action: 'LOGIN_MFA_REQUIRED', resource: `user:${user.id}`, status: 'pending', ip: req.ip });
    return res.json({ mfaRequired: true, mfaTicket, email: user.email });
  }

  logAudit({ actorId: user.id, action: 'LOGIN_SUCCESS', resource: `user:${user.id}`, status: 'ok', ip: req.ip });
  issueCsrfToken(res);
  return res.json(issueSession(req, res, user));
});

router.post('/mfa/login-verify', authLimiter, (req, res) => {
  const parsed = mfaVerifySchema.safeParse(req.body);
  if (!parsed.success || !parsed.data.mfaTicket) {
    return res.status(400).json({ error: 'Valid 6-digit OTP and MFA ticket required' });
  }
  try {
    const payload = jwt.verify(parsed.data.mfaTicket, env.jwtAccessSecret, {
      issuer: 'bookmyshow-clone',
      audience: 'bms-mfa',
    });
    if (payload.typ !== 'mfa_pending') throw new Error('Invalid ticket');

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user || !user.mfa_secret) {
      return res.status(401).json({ error: 'MFA setup not found' });
    }
    const ok = authenticator.verify({ token: parsed.data.token, secret: user.mfa_secret });
    if (!ok) {
      logAudit({ actorId: user.id, action: 'MFA_FAILED', resource: `user:${user.id}`, status: 'denied', ip: req.ip });
      return res.status(401).json({ error: 'Incorrect 6-digit authenticator code' });
    }

    logAudit({ actorId: user.id, action: 'MFA_LOGIN_SUCCESS', resource: `user:${user.id}`, status: 'ok', ip: req.ip });
    issueCsrfToken(res);
    return res.json(issueSession(req, res, user));
  } catch {
    return res.status(401).json({ error: 'MFA verification expired. Please sign in again.' });
  }
});

router.post('/mfa/setup', requireAuth, async (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const secret = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(user.email, 'BookMyShowClone', secret);
  const qrDataUrl = await QRCode.toDataURL(otpauthUrl);

  // Save secret pending verification (mfa_enabled remains 0 until user proves OTP)
  db.prepare('UPDATE users SET mfa_secret = ? WHERE id = ?').run(secret, user.id);
  logAudit({ actorId: user.id, action: 'MFA_SETUP_STARTED', resource: `user:${user.id}`, status: 'ok', ip: req.ip });

  res.json({
    otpauthUrl,
    qrDataUrl,
    manualKey: secret, // Returned once during enrollment only
  });
});

router.post('/mfa/enable', requireAuth, (req, res) => {
  const parsed = mfaVerifySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!user || !user.mfa_secret) {
    return res.status(400).json({ error: 'Start MFA setup first' });
  }

  const ok = authenticator.verify({ token: parsed.data.token, secret: user.mfa_secret });
  if (!ok) return res.status(400).json({ error: 'Invalid OTP code — check your authenticator app' });

  db.prepare('UPDATE users SET mfa_enabled = 1 WHERE id = ?').run(user.id);
  logAudit({ actorId: user.id, action: 'MFA_ENABLED', resource: `user:${user.id}`, status: 'ok', ip: req.ip });
  res.json({ enabled: true, message: 'Multi-Factor Authentication enabled!' });
});

router.post('/refresh', (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE] || req.body?.refreshToken;
  if (!rawToken) return res.status(401).json({ error: 'Missing refresh token' });

  try {
    const payload = jwt.verify(rawToken, env.jwtRefreshSecret, {
      issuer: 'bookmyshow-clone',
      audience: 'bms-clients',
    });
    const stored = db
      .prepare('SELECT * FROM refresh_tokens WHERE id = ? AND token_hash = ? AND revoked = 0')
      .get(payload.jti, sha256(rawToken));

    if (!stored || new Date(stored.expires_at) < new Date()) {
      return res.status(401).json({ error: 'Refresh token revoked or expired' });
    }

    // Rotate refresh token (one-time use)
    db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE id = ?').run(stored.id);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });

    return res.json(issueSession(req, res, user));
  } catch {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/logout', (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE] || req.body?.refreshToken;
  if (rawToken) {
    db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?').run(sha256(rawToken));
  }
  res.clearCookie(ACCESS_COOKIE, { path: '/' });
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: publicUser(user) });
});

export default router;
