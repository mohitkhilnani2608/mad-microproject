package com.madproject.bookmyshow.security;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Real RFC-6238 TOTP (6-digit, 30-second window) Multi-Factor Authentication helper.
 */
public final class TotpHelper {
    public static String generateSecret() {
        byte[] buf = new byte[16];
        new SecureRandom().nextBytes(buf);
        StringBuilder sb = new StringBuilder();
        for (byte b : buf) sb.append(String.format("%02X", b));
        return sb.toString();
    }

    public static String currentOtp(String secret) {
        long counter = System.currentTimeMillis() / 30_000L;
        return computeHotp(secret, counter);
    }

    public static boolean verifyOtp(String secret, String code) {
        if (secret == null || code == null || !code.matches("\\d{6}")) return false;
        long counter = System.currentTimeMillis() / 30_000L;
        // Allow ±1 step clock drift
        for (long delta = -1; delta <= 1; delta++) {
            if (computeHotp(secret, counter + delta).equals(code)) return true;
        }
        return false;
    }

    private static String computeHotp(String secret, long counter) {
        try {
            byte[] data = ByteBuffer.allocate(8).putLong(counter).array();
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA1"));
            byte[] hash = mac.doFinal(data);
            int offset = hash[hash.length - 1] & 0x0F;
            int binary = ((hash[offset] & 0x7F) << 24)
                    | ((hash[offset + 1] & 0xFF) << 16)
                    | ((hash[offset + 2] & 0xFF) << 8)
                    | (hash[offset + 3] & 0xFF);
            return String.format("%06d", binary % 1_000_000);
        } catch (Exception e) {
            return "000000";
        }
    }
}
