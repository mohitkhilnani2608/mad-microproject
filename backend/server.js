import express from 'express';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { startBackupScheduler } from './db/backup.js';
import { cache } from './cache/redis.js';
import {
  helmetMiddleware,
  corsMiddleware,
  csrfProtection,
  safeLogger,
} from './middleware/security.js';
import { globalLimiter } from './middleware/rateLimit.js';

import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import bookingRoutes from './routes/bookings.js';
import uploadRoutes from './routes/uploads.js';
import webhookRoutes from './routes/webhooks.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(safeLogger);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(globalLimiter);
app.use(cookieParser());

// Preserve rawBody for HMAC-SHA256 webhook verification
app.use(
  express.json({
    limit: '512kb',
    verify(req, _res, buf) {
      if (req.originalUrl.startsWith('/api/webhooks')) {
        req.rawBody = buf.toString('utf8');
      }
    },
  })
);

// Block any attempt to request exposed .map source map files
app.use((req, res, next) => {
  if (req.path.endsWith('.map')) {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'BookMyShow Hardened API',
    database: 'sqlite-wal',
    cacheMode: cache.mode,
    env: env.nodeEnv,
  });
});

// CSRF protection applies to state-changing cookie-based routes
app.use(csrfProtection);

app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Safe global error handler (never leaks stack traces in responses!)
app.use((err, _req, res, _next) => {
  console.error('[error]', err.message);
  const status = err.message?.startsWith('CORS blocked') ? 403 : 500;
  res.status(status).json({ error: status === 403 ? err.message : 'Internal server error' });
});

startBackupScheduler();

export { app };

if (process.argv[1]?.endsWith('server.js')) {
  app.listen(env.port, () => {
    console.log(`[bms-api] Hardened API listening on http://localhost:${env.port} (cache: ${cache.mode})`);
  });
}
