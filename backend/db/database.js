import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(__dirname, '..', 'data');
export const DB_PATH = path.join(DATA_DIR, 'bookmyshow.sqlite');
export const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for high concurrency + safe online hot backups + strict FK enforcement
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA synchronous = NORMAL;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      avatar_filename TEXT DEFAULT NULL,
      mfa_enabled INTEGER NOT NULL DEFAULT 0,
      mfa_secret TEXT DEFAULT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS movies (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      tagline TEXT NOT NULL,
      cert TEXT NOT NULL,
      duration TEXT NOT NULL,
      release_date TEXT NOT NULL,
      rating REAL NOT NULL,
      votes TEXT NOT NULL,
      languages_json TEXT NOT NULL,
      genres_json TEXT NOT NULL,
      formats_json TEXT NOT NULL,
      art_variant TEXT NOT NULL,
      badge TEXT,
      premiere INTEGER NOT NULL DEFAULT 0,
      rent_price INTEGER,
      price_from INTEGER,
      venue_name TEXT,
      synopsis TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      movie_id TEXT NOT NULL,
      user_id TEXT,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 10),
      tag TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      movie_id TEXT NOT NULL,
      movie_title TEXT NOT NULL,
      art_variant TEXT NOT NULL,
      venue_name TEXT NOT NULL,
      date_label TEXT NOT NULL,
      format TEXT NOT NULL,
      language TEXT NOT NULL,
      seat_summary TEXT NOT NULL,
      seats_json TEXT NOT NULL,
      ticket_count INTEGER NOT NULL,
      snacks_json TEXT NOT NULL,
      base_total INTEGER NOT NULL,
      fnb_total INTEGER NOT NULL,
      convenience_fee INTEGER NOT NULL,
      smile_amount INTEGER NOT NULL,
      discount INTEGER NOT NULL,
      promo_code TEXT,
      total_paid INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'paid' CHECK(payment_status IN ('pending', 'paid', 'refunded')),
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'cancelled')),
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ads (
      id TEXT PRIMARY KEY,
      sponsor TEXT NOT NULL,
      headline TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      cta TEXT NOT NULL,
      promo_code TEXT,
      accent TEXT NOT NULL,
      placement TEXT NOT NULL,
      impressions INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS webhook_events (
      event_id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      signature_valid INTEGER NOT NULL,
      received_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id TEXT,
      action TEXT NOT NULL,
      resource TEXT NOT NULL,
      status TEXT NOT NULL,
      ip TEXT,
      meta_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_movie ON reviews(movie_id);
    CREATE INDEX IF NOT EXISTS idx_refresh_user ON refresh_tokens(user_id);
  `);
}

export function seedData() {
  // Seed movies/events if empty
  const movieCount = db.prepare('SELECT COUNT(*) AS count FROM movies').get().count;
  if (movieCount === 0) {
    const insertMovie = db.prepare(`
      INSERT INTO movies (
        id, category, title, tagline, cert, duration, release_date, rating, votes,
        languages_json, genres_json, formats_json, art_variant, badge, premiere,
        rent_price, price_from, venue_name, synopsis
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedMovies = [
      ['eclipse-horizon', 'movies', 'Eclipse Horizon', 'Beyond the ring of shadow lies home.', 'UA13+', '2h 44m', '18 Dec, 2026', 9.2, '186.4K', ['English', 'Hindi', 'Tamil', 'Telugu'], ['Sci-Fi', 'Adventure', 'Drama'], ['2D', 'IMAX 2D', 'IMAX 3D', '4DX'], 'eclipse', 'RECOMMENDED', 0, null, null, null, 'When a rogue gravitational anomaly fractures communication with the outer orbital stations, commander Aria Sen leads a salvage crew toward a golden ringed moon.'],
      ['rakshak-midnight', 'movies', 'Rakshak: Midnight Protocol', 'One city. Six hours. Zero witnesses.', 'UA16+', '2h 28m', '11 Dec, 2026', 8.8, '142.1K', ['Hindi', 'Telugu', 'Tamil'], ['Action', 'Thriller', 'Crime'], ['2D', 'IMAX 2D', 'ICE'], 'rakshak', 'TRENDING', 0, null, null, null, 'During the heaviest monsoon blackout Mumbai has seen in twenty years, an estranged counter-intel officer races against dawn to expose a mole.'],
      ['monsoon-marine-drive', 'movies', 'Monsoon in Marine Drive', 'Some conversations wait for the tide to turn.', 'UA7+', '2h 12m', '25 Dec, 2026', 8.6, '68.9K', ['Hindi', 'Marathi', 'English'], ['Romance', 'Drama', 'Musical'], ['2D'], 'monsoon', 'NEW', 0, null, null, null, 'An architect restoring a century-old Irani cafe and a radio host collide every Friday at sunset along Marine Drive.'],
      ['glass-harbor', 'movies', 'The Glass Harbor', 'Every lighthouse keeps a secret below the tide.', 'UA16+', '2h 19m', '04 Dec, 2026', 8.9, '91.2K', ['Malayalam', 'English', 'Hindi'], ['Mystery', 'Thriller', 'Drama'], ['2D', 'Dolby Atmos'], 'harbor', 'CRITICS PICK', 0, null, null, null, 'Three locked brass compasses left on a foggy Fort Kochi jetty lead a journalist to a forgotten 1978 shipwreck.'],
      ['vayu-sky-chronicles', 'movies', 'Vayu: Chronicles of the Sky', 'Rise above the clouds to reclaim the dawn.', 'U', '1h 58m', '18 Dec, 2026', 9.0, '74.5K', ['Hindi', 'English', 'Tamil', 'Telugu'], ['Animation', 'Fantasy', 'Family'], ['2D', '3D', 'IMAX 3D'], 'vayu', 'FAMILY FAV', 0, null, null, null, 'A young mapmaker apprentice awakens an ancient wind spirit to reunite five drifting temple islands.'],
      ['haveli-1984', 'movies', 'Haveli 1984', 'Some doors are sealed from the inside.', 'A', '2h 06m', '11 Dec, 2026', 8.1, '54.3K', ['Hindi', 'Rajasthani'], ['Horror', 'Mystery', 'Thriller'], ['2D', 'Dolby Atmos'], 'haveli', 'A RATED', 0, null, null, null, 'A restoration architect in Jaisalmer discovers every courtyard mirror reflects a different decade.'],
      ['apex-zero-margin', 'movies', 'Apex: Zero Margin', 'At 340 km/h, hesitation is history.', 'UA13+', '2h 22m', '25 Dec, 2026', 8.7, '103.8K', ['English', 'Hindi'], ['Action', 'Drama', 'Sports'], ['2D', 'IMAX 2D', '4DX'], 'apex', '4DX PICK', 0, null, null, null, 'A veteran engineer and rookie driver risk their final season on a hybrid prototype across night circuits.'],
      ['prem-nordic-echo', 'stream', 'Echoes of Reykjavik', 'Rent or buy in 4K HDR Dolby Vision.', 'UA16+', '1h 52m', 'Premiere Friday', 8.4, '19.8K', ['English', 'Icelandic'], ['Drama', 'Mystery'], ['4K UHD', 'STREAM'], 'nordic', 'PREMIERE', 1, 149, null, null, 'An acoustic ecologist uncovers a mysterious broadcast repeating from an abandoned weather buoy.'],
      ['prem-velvet-note', 'stream', 'The Midnight Saxophone', 'A jazz detective story drenched in indigo.', 'UA13+', '2h 04m', 'Premiere Friday', 8.7, '24.3K', ['English', 'Hindi'], ['Musical', 'Crime', 'Drama'], ['4K UHD', 'STREAM'], 'jazz', 'PREMIERE', 1, 179, null, null, 'Inside a 1968 Kolkata basement jazz lounge, a saxophonist moonlights as a courier until a reel vanishes.'],
      ['evt-echo-arena', 'events', 'Prateek & The Neon Orchestra', 'Live in Concert • Open Air Arena', 'All Ages', '3h 00m', 'Sat, 09 Jan 2027', 9.4, '28.7K', ['Hindi', 'English'], ['Music', 'Indie', 'Live'], ['Live Arena'], 'concert', 'SELLING FAST', 0, null, 1499, 'Mahalaxmi Racecourse Lawns', 'Open air stadium showcase featuring a 24-piece live string orchestra and laser production.'],
      ['evt-comedy-nights', 'events', 'No Filter Live: Stand-Up Special', '90 minutes of observational comedy.', '18+', '1h 30m', 'Sun, 03 Jan 2027', 9.1, '16.4K', ['English', 'Hindi'], ['Comedy', 'Stand Up'], ['Live Club'], 'comedy', 'POPULAR', 0, null, 599, 'The Habitat Comedy Club', 'Fresh crowd work, corporate survival stories, and chaotic family chronicles taped live.'],
      ['spt-t20-showdown', 'sports', 'Premier T20 Night Clash: Finals', 'Floodlights • Fireworks • Live Anthem', 'All Ages', '4h 00m', 'Fri, 15 Jan 2027', 9.5, '64.2K', ['English', 'Hindi'], ['Cricket', 'Sports', 'Live'], ['Stadium'], 'cricket', 'HOT', 0, null, 999, 'Wankhede Stadium', 'Championship thriller under blazing floodlights with live DJ innings breaks and fireworks.'],
    ];

    for (const m of seedMovies) {
      insertMovie.run(
        m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8],
        JSON.stringify(m[9]), JSON.stringify(m[10]), JSON.stringify(m[11]),
        m[12], m[13], m[14], m[15], m[16], m[17], m[18]
      );
    }
  }

  // Seed sponsored native ads (server-controlled, no third-party tracker scripts)
  const adCount = db.prepare('SELECT COUNT(*) AS count FROM ads').get().count;
  if (adCount === 0) {
    const insertAd = db.prepare(`
      INSERT INTO ads (id, sponsor, headline, subtitle, cta, promo_code, accent, placement, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertAd.run(
      'ad-hdfc-bogo',
      'Apex Bank Credit',
      'Flat ₹150 Off on Weekend IMAX & 4DX Tickets',
      'Pay with Apex Rewards Card every Fri–Sun. Zero convenience surcharge on combos.',
      'Apply SAVE150',
      'SAVE150',
      '#1e3a8a',
      'home-feed'
    );
    insertAd.run(
      'ad-popcorn-pass',
      'CineBites Kitchen',
      'Pre-book Large Cheese Tub + 2 Cold Drinks @ 20% Off',
      'Skip the intermission rush — fresh snacks delivered straight to your seat row.',
      'Use POPCORN',
      'POPCORN',
      '#c2410c',
      'checkout-banner'
    );
    insertAd.run(
      'ad-sound-dolby',
      'Atmos Cinema Partner',
      'Upgrade Your Friday Night to Dolby Atmos & Recliners',
      'Experience 360° spatial sound with complimentary first-booking savings.',
      'Use BMSFIRST',
      'BMSFIRST',
      '#be185d',
      'mobile-feed'
    );
  }

  // Seed admin demo account with strong salted bcrypt slow hash (cost 12)
  const existingAdmin = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(env.demoAdminEmail.toLowerCase());

  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(env.bcryptRounds);
    const hash = bcrypt.hashSync(env.demoAdminPassword, salt);
    db.prepare(`
      INSERT INTO users (id, name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, 'admin', ?)
    `).run(
      'usr-admin-001',
      'BMS Security Admin',
      env.demoAdminEmail.toLowerCase(),
      '+91 90000 00001',
      hash,
      new Date().toISOString()
    );
  }
}

export function logAudit({ actorId = null, action, resource, status, ip = '', meta = null }) {
  try {
    db.prepare(`
      INSERT INTO audit_logs (actor_id, action, resource, status, ip, meta_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(actorId, action, resource, status, ip, meta ? JSON.stringify(meta) : null, new Date().toISOString());
  } catch {
    // Non-fatal
  }
}

initSchema();
seedData();
