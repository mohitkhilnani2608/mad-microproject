import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { db, logAudit } from '../db/database.js';
import { cache } from '../cache/redis.js';
import { requireAuth } from '../middleware/auth.js';
import { bookingLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const lockSchema = z.object({
  movieId: z.string().trim().min(1).max(80),
  venueId: z.string().trim().min(1).max(80),
  dateKey: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  showtime: z.string().trim().min(1).max(30),
  seats: z.array(z.string().regex(/^[A-J]\d{1,2}$/)).min(1).max(10),
});

const createBookingSchema = z.object({
  movieId: z.string().trim().min(1).max(80),
  venueName: z.string().trim().min(2).max(160),
  venueId: z.string().trim().min(1).max(80).optional().default('venue-gen'),
  dateKey: z.string().trim().optional().default('2026-12-29'),
  dateLabel: z.string().trim().min(2).max(80),
  showtime: z.string().trim().optional().default('07:45 PM'),
  format: z.string().trim().min(1).max(40),
  language: z.string().trim().min(1).max(40),
  seats: z.array(z.object({ id: z.string(), price: z.number().int().positive().max(25000) })).min(1).max(10),
  snacks: z
    .array(z.object({ id: z.string(), name: z.string(), price: z.number().int().nonnegative(), qty: z.number().int().min(1).max(20) }))
    .optional()
    .default([]),
  promoCode: z.string().trim().max(20).nullable().optional(),
  donateSmile: z.boolean().optional().default(true),
  paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING', 'WALLET']).default('UPI'),
});

const SERVER_PROMOS = {
  BMSFIRST: { type: 'flat', value: 100, minAmount: 300 },
  SAVE150: { type: 'flat', value: 150, minAmount: 750 },
  POPCORN: { type: 'percent', value: 20, maxDiscount: 120, minAmount: 400 },
  STREAM50: { type: 'percent', value: 50, maxDiscount: 100, minAmount: 100 },
};

function makeLockPrefix(movieId, venueId, dateKey, showtime) {
  return `seatlock:${movieId}:${venueId}:${dateKey}:${showtime.replace(/\s+/g, '')}:`;
}

// GET /api/bookings/locks — View active Redis seat locks for a showtime
router.get('/locks', async (req, res) => {
  const { movieId = '', venueId = '', dateKey = '', showtime = '' } = req.query;
  const prefix = makeLockPrefix(String(movieId), String(venueId), String(dateKey), String(showtime));
  const locks = await cache.getLocksByPrefix(prefix);
  res.json({ locks, cacheMode: cache.mode });
});

// POST /api/bookings/lock — Atomically hold seats for 5 min in Redis
router.post('/lock', requireAuth, bookingLimiter, async (req, res) => {
  const parsed = lockSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const { movieId, venueId, dateKey, showtime, seats } = parsed.data;
  const prefix = makeLockPrefix(movieId, venueId, dateKey, showtime);
  const acquired = [];

  for (const seatId of seats) {
    const result = await cache.lockSeat(`${prefix}${seatId}`, req.user.sub, 300);
    if (!result.locked) {
      // Release partial holds atomically on conflict
      for (const prevSeat of acquired) {
        await cache.unlockSeat(`${prefix}${prevSeat}`, req.user.sub);
      }
      return res.status(409).json({
        error: `Seat ${seatId} is currently held by another user. Pick a different seat.`,
        conflictSeat: seatId,
      });
    }
    acquired.push(seatId);
  }

  return res.json({
    lockedSeats: acquired,
    expiresInSeconds: 300,
    cacheMode: cache.mode,
  });
});

// GET /api/bookings — Only returns bookings belonging to the authenticated user (prevents BOLA)
router.get('/', requireAuth, (req, res) => {
  const rows =
    req.user.role === 'admin' && req.query.all === 'true'
      ? db.prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 100').all()
      : db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC').all(req.user.sub);

  res.json({
    bookings: rows.map((r) => ({
      bookingId: r.id,
      userId: r.user_id,
      title: r.movie_title,
      artVariant: r.art_variant,
      venueName: r.venue_name,
      dateLabel: r.date_label,
      format: r.format,
      language: r.language,
      seatSummary: r.seat_summary,
      ticketCount: r.ticket_count,
      snacks: JSON.parse(r.snacks_json),
      baseTicketTotal: r.base_total,
      fnbTotal: r.fnb_total,
      convenienceFee: r.convenience_fee,
      smileAmount: r.smile_amount,
      discount: r.discount,
      promoCode: r.promo_code,
      totalPaid: r.total_paid,
      paymentMethod: r.payment_method,
      paymentStatus: r.payment_status,
      status: r.status,
      createdAt: r.created_at,
    })),
  });
});

// GET /api/bookings/:id — Strict Object-Level Authorization (BOLA protection)
router.get('/:id', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(String(req.params.id));
  if (!row) return res.status(404).json({ error: 'Booking not found' });
  if (row.user_id !== req.user.sub && req.user.role !== 'admin') {
    logAudit({
      actorId: req.user.sub,
      action: 'BOLA_BLOCKED',
      resource: `booking:${row.id}`,
      status: 'denied',
      ip: req.ip,
    });
    return res.status(403).json({ error: 'Forbidden: you do not own this booking' });
  }
  return res.json({ booking: row });
});

// POST /api/bookings — Server-side price recomputation (never trusts client total!)
router.post('/', requireAuth, bookingLimiter, async (req, res) => {
  const parsed = createBookingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const d = parsed.data;
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(d.movieId);
  if (!movie) return res.status(404).json({ error: 'Movie or event not found' });

  const baseTotal = d.seats.reduce((sum, s) => sum + s.price, 0);
  const fnbTotal = d.snacks.reduce((sum, s) => sum + s.price * s.qty, 0);
  const convenienceFee = movie.category === 'stream' ? 0 : Math.round(baseTotal * 0.118);
  const smileAmount = d.donateSmile ? d.seats.length : 0;

  let discount = 0;
  let appliedPromo = null;
  if (d.promoCode) {
    const code = d.promoCode.toUpperCase();
    const rule = SERVER_PROMOS[code];
    if (rule && baseTotal + fnbTotal >= rule.minAmount) {
      discount =
        rule.type === 'flat'
          ? rule.value
          : Math.min(Math.round(((baseTotal + fnbTotal) * rule.value) / 100), rule.maxDiscount);
      appliedPromo = code;
    }
  }

  const totalPaid = Math.max(0, baseTotal + fnbTotal + convenienceFee + smileAmount - discount);
  const bookingId = `BMS${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const seatSummary = d.seats.map((s) => s.id).join(', ');
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO bookings (
      id, user_id, movie_id, movie_title, art_variant, venue_name, date_label,
      format, language, seat_summary, seats_json, ticket_count, snacks_json,
      base_total, fnb_total, convenience_fee, smile_amount, discount, promo_code,
      total_paid, payment_method, payment_status, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', 'confirmed', ?)
  `).run(
    bookingId, req.user.sub, movie.id, movie.title, movie.art_variant, d.venueName,
    d.dateLabel, d.format, d.language, seatSummary, JSON.stringify(d.seats),
    d.seats.length, JSON.stringify(d.snacks), baseTotal, fnbTotal, convenienceFee,
    smileAmount, discount, appliedPromo, totalPaid, d.paymentMethod, now
  );

  // Release temporary Redis seat locks now that booking is persisted
  const prefix = makeLockPrefix(movie.id, d.venueId, d.dateKey, d.showtime);
  for (const s of d.seats) {
    await cache.unlockSeat(`${prefix}${s.id}`, req.user.sub);
  }

  logAudit({ actorId: req.user.sub, action: 'BOOKING_CREATED', resource: `booking:${bookingId}`, status: 'ok', ip: req.ip });

  res.status(201).json({
    booking: {
      bookingId,
      title: movie.title,
      artVariant: movie.art_variant,
      venueName: d.venueName,
      dateLabel: d.dateLabel,
      format: d.format,
      language: d.language,
      seatSummary,
      ticketCount: d.seats.length,
      snacks: d.snacks,
      baseTicketTotal: baseTotal,
      fnbTotal,
      convenienceFee,
      smileAmount,
      discount,
      promoCode: appliedPromo,
      totalPaid,
      paymentMethod: d.paymentMethod,
      status: 'confirmed',
      createdAt: now,
    },
  });
});

// DELETE /api/bookings/:id — BOLA-protected cancellation
router.delete('/:id', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(String(req.params.id));
  if (!row) return res.status(404).json({ error: 'Booking not found' });
  if (row.user_id !== req.user.sub && req.user.role !== 'admin') {
    logAudit({
      actorId: req.user.sub,
      action: 'BOLA_CANCEL_BLOCKED',
      resource: `booking:${row.id}`,
      status: 'denied',
      ip: req.ip,
    });
    return res.status(403).json({ error: 'Forbidden: cannot cancel another user booking' });
  }
  db.prepare("UPDATE bookings SET status = 'cancelled', payment_status = 'refunded' WHERE id = ?").run(row.id);
  logAudit({ actorId: req.user.sub, action: 'BOOKING_CANCELLED', resource: `booking:${row.id}`, status: 'ok', ip: req.ip });
  res.json({ ok: true, bookingId: row.id, status: 'cancelled' });
});

export default router;
