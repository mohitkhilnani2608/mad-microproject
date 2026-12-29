package com.madproject.bms.cache;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Dual-mode Atomic Seat Lock & Cache:
 * - Uses Redis (`SET key owner NX EX 300`) when Redis 7 is reachable.
 * - Falls back gracefully to an in-memory TTL ConcurrentHashMap when Redis is offline locally.
 */
@Service
public class SeatLockService {
    private final StringRedisTemplate redis;
    private final Map<String, Object[]> memLocks = new ConcurrentHashMap<>();
    private volatile String activeMode = "memory";

    public SeatLockService(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public boolean lockSeat(String lockKey, String ownerId, long ttlSeconds) {
        try {
            Boolean ok = redis.opsForValue().setIfAbsent(lockKey, ownerId, Duration.ofSeconds(ttlSeconds));
            activeMode = "redis";
            if (Boolean.TRUE.equals(ok)) return true;
            String current = redis.opsForValue().get(lockKey);
            return ownerId.equals(current);
        } catch (Exception ignored) {
            activeMode = "memory";
            long now = System.currentTimeMillis();
            Object[] cur = memLocks.get(lockKey);
            if (cur == null || (long) cur[1] < now || ownerId.equals(cur[0])) {
                memLocks.put(lockKey, new Object[]{ownerId, now + ttlSeconds * 1000L});
                return true;
            }
            return false;
        }
    }

    public void unlockSeat(String lockKey, String ownerId) {
        try {
            String cur = redis.opsForValue().get(lockKey);
            if (ownerId.equals(cur)) redis.delete(lockKey);
        } catch (Exception ignored) {
            Object[] cur = memLocks.get(lockKey);
            if (cur != null && ownerId.equals(cur[0])) memLocks.remove(lockKey);
        }
    }

    public String getMode() {
        return activeMode;
    }
}
