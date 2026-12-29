import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import { cache } from '../cache/redis.js';
import { sanitizeText } from '../middleware/security.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

function formatMovieRow(row) {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    tagline: row.tagline,
    cert: row.cert,
    duration: row.duration,
    releaseDate: row.release_date,
    rating: row.rating,
    votes: row.votes,
    languages: JSON.parse(row.languages_json),
    genres: JSON.parse(row.genres_json),
    formats: JSON.parse(row.formats_json),
    artVariant: row.art_variant,
    badge: row.badge,
    premiere: Boolean(row.premiere),
    rentPrice: row.rent_price,
    priceFrom: row.price_from,
    venueName: row.venue_name,
    synopsis: row.synopsis,
  };
}

// GET /api/catalog — Redis-cached parameterized SQLite query
router.get('/', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
  const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  const cacheKey = `catalog:${category || 'all'}:${search.toLowerCase() || 'none'}`;

  const cached = await cache.get(cacheKey);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.json({ items: cached, cacheMode: cache.mode });
  }

  let rows;
  if (category && search) {
    const pattern = `%${search}%`;
    rows = db
      .prepare('SELECT * FROM movies WHERE category = ? AND (title LIKE ? OR genres_json LIKE ? OR languages_json LIKE ?)')
      .all(category, pattern, pattern, pattern);
  } else if (category) {
    rows = db.prepare('SELECT * FROM movies WHERE category = ?').all(category);
  } else if (search) {
    const pattern = `%${search}%`;
    rows = db
      .prepare('SELECT * FROM movies WHERE title LIKE ? OR genres_json LIKE ? OR languages_json LIKE ?')
      .all(pattern, pattern, pattern);
  } else {
    rows = db.prepare('SELECT * FROM movies').all();
  }

  const items = rows.map(formatMovieRow);
  await cache.set(cacheKey, items, 90);
  res.setHeader('X-Cache', 'MISS');
  return res.json({ items, cacheMode: cache.mode });
});

router.get('/:id', (req, res) => {
  const id = String(req.params.id).slice(0, 80);
  const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Title not found' });

  const reviews = db
    .prepare('SELECT id, author, rating, tag, body, created_at FROM reviews WHERE movie_id = ? ORDER BY created_at DESC')
    .all(id);

  return res.json({ item: formatMovieRow(row), reviews });
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(10),
  body: z.string().trim().min(4).max(500),
});

router.post('/:id/reviews', requireAuth, async (req, res) => {
  const movieId = String(req.params.id).slice(0, 80);
  const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(movieId);
  if (!movie) return res.status(404).json({ error: 'Title not found' });

  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  // Block stored XSS by escaping HTML tags & attributes server-side
  const safeBody = sanitizeText(parsed.data.body, 500);
  const safeAuthor = sanitizeText(req.user.name, 60);
  const tag = parsed.data.rating >= 8 ? '#MustWatch' : '#WorthAWatch';
  const id = `rev-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO reviews (id, movie_id, user_id, author, rating, tag, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, movieId, req.user.sub, safeAuthor, parsed.data.rating, tag, safeBody, now);

  await cache.del(`catalog:all:none`);
  res.status(201).json({
    review: { id, author: safeAuthor, rating: parsed.data.rating, tag, body: safeBody, created_at: now },
  });
});

// Sponsored Native Ad Integration (served from backend; no unsafe 3rd-party scripts)
router.get('/ads/list', optionalAuth, (req, res) => {
  const placement = typeof req.query.placement === 'string' ? req.query.placement : '';
  const rows = placement
    ? db.prepare('SELECT id, sponsor, headline, subtitle, cta, promo_code, accent, placement FROM ads WHERE active = 1 AND placement = ?').all(placement)
    : db.prepare('SELECT id, sponsor, headline, subtitle, cta, promo_code, accent, placement FROM ads WHERE active = 1').all();

  for (const row of rows) {
    db.prepare('UPDATE ads SET impressions = impressions + 1 WHERE id = ?').run(row.id);
  }
  res.json({ ads: rows });
});

router.post('/ads/:id/click', (req, res) => {
  const id = String(req.params.id).slice(0, 60);
  db.prepare('UPDATE ads SET clicks = clicks + 1 WHERE id = ?').run(id);
  res.json({ ok: true });
});

export default router;
