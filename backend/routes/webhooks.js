import crypto from 'node:crypto';
import express from 'express';
import { env } from '../config/env.js';
import { db, logAudit } from '../db/database.js';

const router = express.Router();

/**
 * Payment Webhook with HMAC-SHA256 signature verification, constant-time compare,
 * 5-minute timestamp replay protection, and event deduplication.
 */
router.post('/payment', (req, res) => {
  const signature = req.headers['x-bms-signature'];
  const timestamp = req.headers['x-bms-timestamp'];

  if (!signature || !timestamp) {
    return res.status(401).json({ error: 'Missing webhook signature or timestamp headers' });
  }

  // Replay protection: reject requests older than 5 minutes
  const tsMs = Number(timestamp);
  if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
    return res.status(401).json({ error: 'Webhook timestamp outside 5-minute tolerance window' });
  }

  const rawBody = req.rawBody || JSON.stringify(req.body || {});
  const expected = crypto
    .createHmac('sha256', env.webhookSigningSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(signature), 'hex');
  const expBuf = Buffer.from(expected, 'hex');

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    logAudit({ action: 'WEBHOOK_INVALID_SIG', resource: 'webhook:payment', status: 'denied', ip: req.ip });
    return res.status(401).json({ error: 'Invalid webhook HMAC signature' });
  }

  const eventId = String(req.body?.eventId || crypto.randomUUID());
  const eventType = String(req.body?.type || 'payment.captured');

  const seen = db.prepare('SELECT event_id FROM webhook_events WHERE event_id = ?').get(eventId);
  if (seen) {
    return res.json({ received: true, duplicate: true });
  }

  db.prepare(`
    INSERT INTO webhook_events (event_id, event_type, signature_valid, received_at)
    VALUES (?, ?, 1, ?)
  `).run(eventId, eventType, new Date().toISOString());

  if (eventType === 'payment.captured' && req.body?.bookingId) {
    db.prepare("UPDATE bookings SET payment_status = 'paid' WHERE id = ?").run(String(req.body.bookingId));
  }

  logAudit({ action: 'WEBHOOK_VERIFIED', resource: `event:${eventId}`, status: 'ok', ip: req.ip });
  return res.json({ received: true, eventId, verified: true });
});

export default router;
