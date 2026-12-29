import express from 'express';
import { db, logAudit } from '../db/database.js';
import { cache } from '../cache/redis.js';
import { createDatabaseBackup, listBackups, verifyBackupFile } from '../db/backup.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Server-side RBAC enforcement: ONLY admin users can access system ops & backups
router.use(requireAuth, requireRole('admin'));

router.get('/status', (_req, res) => {
  const counts = {
    users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
    movies: db.prepare('SELECT COUNT(*) AS c FROM movies').get().c,
    bookings: db.prepare('SELECT COUNT(*) AS c FROM bookings').get().c,
    auditEvents: db.prepare('SELECT COUNT(*) AS c FROM audit_logs').get().c,
  };
  const ads = db.prepare('SELECT id, sponsor, impressions, clicks FROM ads').all();
  res.json({
    database: 'SQLite (WAL mode + parameterized prepared statements)',
    cache: cache.getInfo(),
    counts,
    backupsCount: listBackups().length,
    ads,
    securityChecklist: [
      'Parameterized SQL queries (SQLi blocked)',
      'Helmet CSP + XSS escaping middleware',
      'Double-submit CSRF protection',
      'Zod strict request validation',
      'Magic-byte verified image uploads (2MB cap)',
      'BOLA ownership enforcement on bookings',
      'Tiered rate limiting (global/auth/booking)',
      'CSPRNG JWT secrets + refresh rotation',
      'Server-side secret isolation',
      'bcrypt cost-12 salted slow password hashing',
      'TOTP RFC-6238 Multi-Factor Authentication',
      'Strict CORS origin allowlist',
      'HttpOnly cookies (Web) & SecureStore (Mobile)',
      'Server-side RBAC permission enforcement',
      'Source maps disabled in production build',
      'HMAC-SHA256 webhook signature verification',
      'Redacted request/audit logging',
      'Server-served native sponsored ads',
      'Automated hot DB backups with SHA-256 checksums',
    ],
  });
});

router.get('/backups', (_req, res) => {
  res.json({ backups: listBackups() });
});

router.post('/backups', async (req, res) => {
  try {
    const entry = await createDatabaseBackup('manual-admin');
    logAudit({ actorId: req.user.sub, action: 'DB_BACKUP_CREATED', resource: entry.filename, status: 'ok', ip: req.ip });
    res.status(201).json({ backup: entry });
  } catch (err) {
    res.status(500).json({ error: `Backup failed: ${err.message}` });
  }
});

router.post('/backups/verify', (req, res) => {
  const result = verifyBackupFile(String(req.body?.filename || ''));
  if (!result.ok) return res.status(400).json(result);
  return res.json({ verified: true, entry: result.entry });
});

router.get('/audit-logs', (_req, res) => {
  const logs = db
    .prepare('SELECT id, actor_id, action, resource, status, ip, created_at FROM audit_logs ORDER BY id DESC LIMIT 50')
    .all();
  res.json({ logs });
});

export default router;
