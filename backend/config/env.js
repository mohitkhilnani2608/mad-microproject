import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

// Auto-generate strong 256-bit runtime secrets in local dev when env vars are blank
// In production, always supply persistent secrets via environment manager / .env.
const runtimeSecret = () => crypto.randomBytes(48).toString('hex');

const isProd = process.env.NODE_ENV === 'production';

function loadSecret(name, fallbackAllowed = true) {
  const value = process.env[name];
  if (value && value.length >= 24) return value;
  if (isProd && !fallbackAllowed) {
    throw new Error(`Missing required strong secret env var: ${name}`);
  }
  return runtimeSecret();
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 4000),
  allowedOrigins: (
    process.env.ALLOWED_ORIGINS ||
    'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5174'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  // Keep all secrets strictly server-side (never exposed via API responses)
  jwtAccessSecret: loadSecret('JWT_ACCESS_SECRET', true),
  jwtRefreshSecret: loadSecret('JWT_REFRESH_SECRET', true),
  webhookSigningSecret: loadSecret('WEBHOOK_SIGNING_SECRET', true),
  adNetworkServerKey: loadSecret('AD_NETWORK_SERVER_KEY', true),
  bcryptRounds: Math.max(10, Number(process.env.BCRYPT_ROUNDS || 12)),
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  backupIntervalMinutes: Math.max(5, Number(process.env.BACKUP_INTERVAL_MINUTES || 30)),
  backupRetentionCount: Math.max(3, Number(process.env.BACKUP_RETENTION_COUNT || 14)),
  demoAdminEmail: process.env.DEMO_ADMIN_EMAIL || 'admin@bookmyshow.local',
  demoAdminPassword: process.env.DEMO_ADMIN_PASSWORD || 'Admin@BMS2027!',
};
