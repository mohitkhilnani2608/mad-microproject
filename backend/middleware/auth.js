import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const ACCESS_COOKIE = 'bms_access';
export const REFRESH_COOKIE = 'bms_refresh';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      typ: 'access',
    },
    env.jwtAccessSecret,
    { expiresIn: '15m', issuer: 'bookmyshow-clone', audience: 'bms-clients' }
  );
}

export function signRefreshToken(user, jti) {
  return jwt.sign(
    {
      sub: user.id,
      jti,
      typ: 'refresh',
    },
    env.jwtRefreshSecret,
    { expiresIn: '7d', issuer: 'bookmyshow-clone', audience: 'bms-clients' }
  );
}

export function signMfaPendingToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      typ: 'mfa_pending',
    },
    env.jwtAccessSecret,
    { expiresIn: '5m', issuer: 'bookmyshow-clone', audience: 'bms-mfa' }
  );
}

function extractToken(req) {
  // 1) Web prefers HttpOnly cookie (never stored in localStorage!)
  if (req.cookies?.[ACCESS_COOKIE]) return req.cookies[ACCESS_COOKIE];
  // 2) Mobile (Expo SecureStore) sends Authorization: Bearer <jwt>
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return null;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, env.jwtAccessSecret, {
      issuer: 'bookmyshow-clone',
      audience: 'bms-clients',
    });
    if (payload.typ !== 'access') {
      return res.status(401).json({ error: 'Invalid token type' });
    }
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid token' });
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, env.jwtAccessSecret, {
        issuer: 'bookmyshow-clone',
        audience: 'bms-clients',
      });
      if (payload.typ === 'access') req.user = payload;
    } catch {
      // Ignore invalid optional token
    }
  }
  next();
}

/**
 * Server-side Role-Based Access Control (RBAC).
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient server-side permissions' });
    }
    return next();
  };
}
