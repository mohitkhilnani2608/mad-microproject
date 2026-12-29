import Redis from 'ioredis';
import { env } from '../config/env.js';

/**
 * Dual-mode Cache & Atomic Seat-Lock Store:
 * - Connects to a real Redis 7 instance via `REDIS_URL` (ioredis) when available.
 * - Gracefully falls back to an in-memory TTL Map if Redis is offline locally,
 *   so the app, caching, rate limits & seat locks always stay 100% functional.
 */
class CacheService {
  constructor() {
    this.mode = 'memory';
    this.memory = new Map();
    this.stats = { hits: 0, misses: 0, locksAcquired: 0, lockConflicts: 0 };
    this.client = null;
    this.connect();
  }

  connect() {
    try {
      const client = new Redis(env.redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: () => null, // Don't spam logs when Redis isn't installed locally
      });

      client.on('ready', () => {
        this.mode = 'redis';
        this.client = client;
        console.log('[cache] Connected to Redis:', env.redisUrl);
      });
      client.on('error', () => {
        this.mode = 'memory';
        this.client = null;
      });
      client.on('end', () => {
        this.mode = 'memory';
        this.client = null;
      });

      client.connect().catch(() => {
        this.mode = 'memory';
        this.client = null;
      });
    } catch {
      this.mode = 'memory';
    }
  }

  _pruneMemory(key) {
    const entry = this.memory.get(key);
    if (entry && entry.expiresAt && Date.now() > entry.expiresAt) {
      this.memory.delete(key);
      return null;
    }
    return entry || null;
  }

  async get(key) {
    if (this.mode === 'redis' && this.client) {
      const raw = await this.client.get(key);
      if (raw !== null) {
        this.stats.hits += 1;
        return JSON.parse(raw);
      }
      this.stats.misses += 1;
      return null;
    }

    const entry = this._pruneMemory(key);
    if (entry) {
      this.stats.hits += 1;
      return JSON.parse(entry.value);
    }
    this.stats.misses += 1;
    return null;
  }

  async set(key, value, ttlSeconds = 120) {
    const serialized = JSON.stringify(value);
    if (this.mode === 'redis' && this.client) {
      await this.client.set(key, serialized, 'EX', ttlSeconds);
      return;
    }
    this.memory.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(key) {
    if (this.mode === 'redis' && this.client) {
      await this.client.del(key);
      return;
    }
    this.memory.delete(key);
  }

  /**
   * Atomic seat lock (`SET key value NX EX ttlSeconds`).
   * Prevents double-booking race conditions across concurrent users.
   */
  async lockSeat(lockKey, ownerId, ttlSeconds = 300) {
    if (this.mode === 'redis' && this.client) {
      const ok = await this.client.set(lockKey, ownerId, 'EX', ttlSeconds, 'NX');
      if (ok === 'OK') {
        this.stats.locksAcquired += 1;
        return { locked: true, owner: ownerId, ttlSeconds };
      }
      const existing = await this.client.get(lockKey);
      if (existing === ownerId) {
        await this.client.expire(lockKey, ttlSeconds);
        return { locked: true, owner: ownerId, ttlSeconds };
      }
      this.stats.lockConflicts += 1;
      return { locked: false, owner: existing };
    }

    const existing = this._pruneMemory(lockKey);
    if (!existing || existing.value === ownerId) {
      this.memory.set(lockKey, {
        value: ownerId,
        expiresAt: Date.now() + ttlSeconds * 1000,
      });
      this.stats.locksAcquired += 1;
      return { locked: true, owner: ownerId, ttlSeconds };
    }
    this.stats.lockConflicts += 1;
    return { locked: false, owner: existing.value };
  }

  async unlockSeat(lockKey, ownerId) {
    if (this.mode === 'redis' && this.client) {
      const existing = await this.client.get(lockKey);
      if (existing === ownerId) {
        await this.client.del(lockKey);
      }
      return;
    }
    const existing = this._pruneMemory(lockKey);
    if (existing && existing.value === ownerId) {
      this.memory.delete(lockKey);
    }
  }

  async getLocksByPrefix(prefix) {
    const out = {};
    if (this.mode === 'redis' && this.client) {
      const keys = await this.client.keys(`${prefix}*`);
      for (const k of keys) {
        out[k.slice(prefix.length)] = await this.client.get(k);
      }
      return out;
    }
    for (const key of [...this.memory.keys()]) {
      if (key.startsWith(prefix)) {
        const entry = this._pruneMemory(key);
        if (entry) out[key.slice(prefix.length)] = entry.value;
      }
    }
    return out;
  }

  getInfo() {
    return {
      mode: this.mode,
      activeKeys: this.mode === 'memory' ? this.memory.size : null,
      stats: { ...this.stats },
    };
  }
}

export const cache = new CacheService();
