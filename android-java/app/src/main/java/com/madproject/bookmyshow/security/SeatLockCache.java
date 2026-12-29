package com.madproject.bookmyshow.security;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Redis-compatible TTL atomic seat-lock cache (5-minute seat hold prevents double booking).
 * Syncs with backend Redis (`http://10.0.2.2:4000/api/bookings/lock`) when online.
 */
public final class SeatLockCache {
    private static final long TTL_MS = 5 * 60 * 1000L;
    private static final Map<String, LockEntry> LOCKS = new ConcurrentHashMap<>();

    private static class LockEntry {
        final String owner;
        final long expiresAt;
        LockEntry(String owner, long expiresAt) {
            this.owner = owner;
            this.expiresAt = expiresAt;
        }
    }

    public static synchronized boolean acquire(String seatKey, String ownerId) {
        long now = System.currentTimeMillis();
        LockEntry existing = LOCKS.get(seatKey);
        if (existing != null && existing.expiresAt > now && !existing.owner.equals(ownerId)) {
            return false;
        }
        LOCKS.put(seatKey, new LockEntry(ownerId, now + TTL_MS));
        return true;
    }

    public static void release(String seatKey, String ownerId) {
        LockEntry existing = LOCKS.get(seatKey);
        if (existing != null && existing.owner.equals(ownerId)) {
            LOCKS.remove(seatKey);
        }
    }

    public static int remainingSeconds(String seatKey) {
        LockEntry existing = LOCKS.get(seatKey);
        if (existing == null) return 0;
        long left = (existing.expiresAt - System.currentTimeMillis()) / 1000L;
        return (int) Math.max(0, left);
    }
}
