# BookMyShow MAD Microproject — Security, Redis, Backup & APK Guide

This project is a full-stack, mobile-friendly BookMyShow clone built for your **MAD (Mobile Application Development) microproject**:

- **`/` (Web Frontend)** — React + Vite (hardened, no source maps, no auth tokens in `localStorage`, native sponsored ads, dev proxy to `/api`)
- **`backend/` (Hardened API Server)** — Express 5 + SQLite (WAL mode) + Redis 7 (`ioredis` with graceful in-memory TTL fallback) + Automated SHA-256 verified hot backups
- **`mobile/` (Expo Go Mobile App)** — React Native (Expo SDK 52) with native BookMyShow UI, `react-native-svg` posters & QR tickets, `expo-secure-store`, `expo-image-picker`, and `eas.json` ready for APK export

---

## 21-Point Security & Feature Checklist Mapping

| # | Requirement | Implementation | File |
|---|---|---|---|
| 1 | **SQL Injection** | Parameterized `node:sqlite` prepared statements (`?` placeholders) everywhere | `backend/db/database.js`, `backend/routes/*.js` |
| 2 | **Block XSS** | Helmet Content-Security-Policy + server-side HTML escaping (`sanitizeText`) on reviews/inputs | `backend/middleware/security.js`, `backend/routes/catalog.js` |
| 3 | **CSRF Protection** | Double-submit CSRF cookie (`bms_csrf`) + `X-CSRF-Token` header verification on state-changing browser routes | `backend/middleware/security.js`, `backend/routes/auth.js` |
| 4 | **Input Validation** | Strict `zod` schemas on auth, reviews, seat locks, and bookings | `backend/routes/*.js` |
| 5 | **Secure File Uploads** | `multer` memory storage, 2 MB cap, MIME allowlist + **real binary magic-byte check** (PNG/JPEG/WebP), UUID filenames, `X-Content-Type-Options: nosniff` | `backend/routes/uploads.js` |
| 6 | **Fix BOLA** | Ownership check (`booking.user_id === req.user.sub`) enforced on `GET /api/bookings/:id` and `DELETE /api/bookings/:id` | `backend/routes/bookings.js` |
| 7 | **Rate Limiting** | Tiered `express-rate-limit` (global 300/15m, auth/OTP brute-force 25/15m, booking 40/10m) | `backend/middleware/rateLimit.js` |
| 8 | **JWT Secrets Secured** | 256-bit CSPRNG runtime/env secrets, 15m access JWT + rotated 7d refresh token (stored SHA-256 hashed in DB) | `backend/config/env.js`, `backend/middleware/auth.js` |
| 9 | **Keep API Secrets Server-Side** | All signing/ad/JWT keys live strictly in `backend/config/env.js` (`.env`), never bundled into web/mobile apps | `backend/config/env.js`, `backend/.env.example` |
| 10 | **Hash Passwords Securely** | Per-user salted password hashing via `bcryptjs` | `backend/routes/auth.js` |
| 11 | **Multi-Factor Auth (MFA)** | Real TOTP RFC-6238 authenticator setup with QR code (`otplib` + `qrcode`) and 2-step login OTP verification | `backend/routes/auth.js`, `mobile/src/screens/ProfileScreen.js` |
| 12 | **Tighten CORS Settings** | Explicit origin allowlist (no wildcard `*` with credentials) | `backend/middleware/security.js` |
| 13 | **No Auth Token in LocalStorage** | Web uses `HttpOnly; SameSite=Strict` cookies (in-memory user only); Mobile uses OS hardware-backed `expo-secure-store` | `src/utils/storage.js`, `mobile/src/api/client.js` |
| 14 | **Enforce Permissions Server-Side** | `requireAuth` + `requireRole('admin')` middleware gate `/api/admin/*` and booking actions | `backend/middleware/auth.js`, `backend/routes/admin.js` |
| 15 | **Prevent Exposed Source Maps** | `vite.config.js` sets `build.sourcemap: false`; Express returns `404` on any `*.map` request | `vite.config.js`, `backend/server.js` |
| 16 | **Webhook Signatures** | HMAC-SHA256 signature verification (`crypto.timingSafeEqual`) + 5-min timestamp replay window + event deduplication | `backend/routes/webhooks.js` |
| 17 | **Sensitive Data Out of Logs** | Recursive `redact()` strips passwords, tokens, JWTs, OTPs, cookies, secrets + `X-Request-Id` tracing | `backend/middleware/security.js` |
| 18 | **Update Vulnerable Dependencies** | Upgraded `zod` to `^4.x` (`npm audit --omit=dev` -> **0 vulnerabilities**) | `backend/package.json` |
| 19 | **Salt Slow Hash (bcrypt)** | `bcrypt.genSalt(12)` + `bcrypt.hash()` (configurable via `BCRYPT_ROUNDS>=10`) | `backend/routes/auth.js`, `backend/db/database.js` |
| 20 | **Ad Integration** | Native server-served Sponsored Ad cards (`/api/catalog/ads/list`) with impression & click tracking (zero unsafe 3rd-party scripts) | `src/components/AdBanner.jsx`, `mobile/src/components/AdBanner.js` |
| 21 | **APK Conversion** | Complete `mobile/app.json` + `mobile/eas.json` configured to emit a standalone installable Android `.apk` | `mobile/eas.json`, `mobile/app.json` |

---

## Database, Redis & Automated Backups

### SQLite Database (WAL Mode)
Located at `backend/data/bookmyshow.sqlite` (auto-created & seeded on startup with movies, events, sponsored ads, and demo admin account).
Tables: `users`, `refresh_tokens`, `movies`, `reviews`, `bookings`, `ads`, `webhook_events`, `audit_logs`.

### Redis Caching & Atomic Seat Locking
- Uses `ioredis` against `REDIS_URL` (`redis://127.0.0.1:6379`).
- Start a real local Redis 7 + Postgres companion stack anytime via Docker:
  ```powershell
  cd backend
  docker compose up -d
  ```
- When Redis isn't running locally, `backend/cache/redis.js` automatically falls back to a built-in TTL memory cache so catalog caching (`X-Cache: HIT/MISS`) and 5-minute atomic seat locks (`409 Conflict` on double-booking) still work flawlessly during your demo.

### Automated Hot Backups (SHA-256 Verified)
- Uses Node 24's built-in online SQLite `backup()` API so live traffic is never corrupted.
- Runs automatically on startup and every `BACKUP_INTERVAL_MINUTES` (default 30 min), keeping the last 14 snapshots inside `backend/backups/` with a `manifest.json` containing SHA-256 checksums.
- Manual trigger:
  ```powershell
  cd backend
  npm run backup
  ```
- Or trigger via Admin API / Profile screen (**Trigger Hot SQLite Backup**) when logged in as `admin@bookmyshow.local` (`Admin@BMS2027!` — demo dev default, change via `.env`).

---

## Run All 3 Parts

### 1. Hardened Backend API (Port `4000`)
```powershell
cd backend
npm start
# Run the 18-point automated security test suite:
npm run test:security
```

### 2. Web Frontend (Port `5174`)
```powershell
npm run dev -- --port 5174
```

### 3. Expo Go Mobile App (`mobile/`)
```powershell
cd mobile
npm install
npx expo start
```
- Install **Expo Go** on your Android/iOS phone from the Play Store / App Store.
- Scan the QR code shown in your terminal.
- To connect the phone app to your local backend API, open the **Profile** tab in the app and set **Backend API URL** to your PC's Wi-Fi IP (e.g. `http://192.168.1.10:4000`).

---

## Build an Installable Android `.apk`

`mobile/eas.json` is already configured with `"buildType": "apk"` under the `preview` profile:

```powershell
cd mobile
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

EAS will return a direct download link to your installable `.apk` file!
