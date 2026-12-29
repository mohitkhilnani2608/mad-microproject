import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import { db, UPLOADS_DIR, logAudit } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const AVATARS_DIR = path.join(UPLOADS_DIR, 'avatars');
fs.mkdirSync(AVATARS_DIR, { recursive: true });

// Keep uploads in memory first so we can verify REAL magic bytes before saving to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB max
  fileFilter(_req, file, cb) {
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Only PNG, JPEG, and WebP images are permitted'));
    }
    return cb(null, true);
  },
});

function detectImageExtension(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // WebP: RIFF....WEBP
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'webp';
  }
  return null;
}

router.post('/avatar', requireAuth, (req, res) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload rejected' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const ext = detectImageExtension(req.file.buffer);
    if (!ext) {
      logAudit({ actorId: req.user.sub, action: 'MALICIOUS_UPLOAD_BLOCKED', resource: 'avatar', status: 'denied', ip: req.ip });
      return res.status(400).json({ error: 'File content failed binary image signature verification' });
    }

    // Randomized UUID filename prevents path traversal and executable extensions
    const safeFilename = `${crypto.randomUUID()}.${ext}`;
    fs.writeFileSync(path.join(AVATARS_DIR, safeFilename), req.file.buffer);

    db.prepare('UPDATE users SET avatar_filename = ? WHERE id = ?').run(safeFilename, req.user.sub);
    logAudit({ actorId: req.user.sub, action: 'AVATAR_UPLOADED', resource: `user:${req.user.sub}`, status: 'ok', ip: req.ip });

    return res.status(201).json({
      avatarUrl: `/api/uploads/avatars/${safeFilename}`,
      mimeVerified: ext,
    });
  });
});

// Safe static serving with nosniff header & strict basename sanitization
router.get('/avatars/:name', (req, res) => {
  const safeName = path.basename(req.params.name);
  if (!/^[a-f0-9-]+\.(png|jpg|webp)$/i.test(safeName)) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const filePath = path.join(AVATARS_DIR, safeName);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found' });
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'");
  return res.sendFile(filePath);
});

export default router;
