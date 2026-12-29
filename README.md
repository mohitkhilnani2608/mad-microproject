# SHOWFLEX — Full-Stack Movie Discovery & Smart Ticket Booking Platform

A professional **MAD (Mobile Application Development) microproject** modeled after BookMyShow, rebranded as **SHOWFLEX** with a custom logo, `#D7193F` design palette, **23–28 default movies & shows**, **genre-based movie recommendations**, **smart seat recommendation**, **Redis caching & atomic seat locks**, **automated SHA-256 database backups**, **native sponsored ads**, and a **21-point OWASP security suite**.

## Project Structure

| Folder | Stack | Highlights |
|---|---|---|
| `/` (`src/`) | **React + Vite** | Full SHOWFLEX web UI, custom SVG logo & posters, live actor/genre/name search, IMDb rating filter, Upcoming & Trending rails, genre recommendation chips, Smart Seat picker, F&B checkout, QR e-ticket, Sponsored Ad banner (`sourcemap: false`, no `localStorage` auth token) |
| `android-java/` | **Native Android (Java + XML + Gradle 9.6)** | Complete Android Studio app (`MainActivity`, `DetailActivity`, `ShowtimesActivity`, `SeatMapActivity`, `CheckoutActivity`, `TicketActivity`, `AuthActivity`, `ProfileActivity`), Canvas posters & QR, 5-min atomic seat lock timer, Smart Seat auto-pick, SQLite DB + SHA-256 backup, PBKDF2 hashing, AES-256-GCM Keystore vault, TOTP MFA, R8 release obfuscation |
| `backend-java/` | **Java Spring Boot 3.4 + SQLite WAL + Redis** | Spring Security CSP/XSS/strict CORS, BCrypt cost-12, stateless JWT (`HttpOnly` cookie / Bearer), TOTP MFA, Redis `SET NX EX` seat locks with memory fallback, `/api/recommendations`, `/api/seats/recommend`, magic-byte avatar upload, HMAC-SHA256 webhooks, RBAC `/api/admin/**`, scheduled `VACUUM INTO` SHA-256 backups |
| `backend/` | **Node.js + Express 5 + SQLite + Redis** | Companion hardened Node API with **18-test automated security suite** (`npm run test:security`) & **0 npm audit vulnerabilities** |
| `mobile/` | **React Native (Expo SDK 58 / Expo Go)** | Cross-platform Expo Go app with `expo-secure-store`, `eas.json` APK export config, 23 default movies/shows, and live API URL switcher |

## Design Palette

| Token | HEX |
|---|---|
| Primary | `#D7193F` |
| Primary hover | `#B91435` |
| Secondary | `#F0445E` |
| Main / Card background | `#FFFFFF` |
| Secondary background | `#F7F7F8` |
| Primary text | `#171717` |
| Secondary text | `#66666F` |
| Border | `#E8E8EC` |
| Soft accent | `#FFF0F2` |

## Quick Start

### 1. Web App (React + Vite)
```powershell
npm install
npm run dev -- --port 5174
```

### 2. Java Spring Boot Backend (Port `4000`)
```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
cd backend-java
gradle bootRun
```
Demo admin: `admin@bookmyshow.local` / `Admin@BMS2027!` *(change via env in production!)*

### 3. Native Android Java App (Android Studio / APK)
Open `android-java/` in **Android Studio**, sync Gradle, and run **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### 4. Expo Go Mobile App (SDK 58)
```powershell
cd mobile
npm install
npx expo start --lan
```
For standalone APK:
```powershell
eas build -p android --profile preview
```

### 5. Node Security Companion & Test Suite
```powershell
cd backend
npm install
npm run test:security
```

See [SECURITY_AND_APK_GUIDE.md](./SECURITY_AND_APK_GUIDE.md) for the complete 21-point OWASP security mapping, Redis Docker setup, backup verification, and APK guide.
