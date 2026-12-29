package com.madproject.bookmyshow.security;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory brute-force Rate Limiter (protects Login & OTP endpoints).
 */
public final class RateLimiter {
    private static final int MAX_ATTEMPTS = 5;
    private static final long WINDOW_MS = 60_000L;
    private static final Map<String, long[]> buckets = new ConcurrentHashMap<>();

    public static synchronized boolean allow(String key) {
        long now = System.currentTimeMillis();
        long[] entry = buckets.get(key);
        if (entry == null || now - entry[1] > WINDOW_MS) {
            buckets.put(key, new long[]{1, now});
            return true;
        }
        if (entry[0] >= MAX_ATTEMPTS) return false;
        entry[0] += 1;
        return true;
    }
}
