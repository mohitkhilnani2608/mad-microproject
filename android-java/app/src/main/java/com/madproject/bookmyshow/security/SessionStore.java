package com.madproject.bookmyshow.security;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Hardware-backed Android Keystore AES-256-GCM Session Vault.
 * Auth tokens and user session metadata are encrypted at rest — never plaintext SharedPreferences!
 */
public final class SessionStore {
    private static final String PREF = "bms_secure_vault";
    private static final String KEY_ALIAS = "bms_aes_gcm_master_key";

    private static SecretKey getOrCreateKey() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(KEY_ALIAS)) {
            return (SecretKey) ks.getKey(KEY_ALIAS, null);
        }
        KeyGenerator gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        gen.init(new KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT
        ).setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return gen.generateKey();
    }

    private static String encrypt(String plaintext) {
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey());
            byte[] iv = cipher.getIV();
            byte[] ct = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));
            return Base64.encodeToString(iv, Base64.NO_WRAP) + ":" + Base64.encodeToString(ct, Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    private static String decrypt(String packed) {
        try {
            String[] parts = packed.split(":");
            byte[] iv = Base64.decode(parts[0], Base64.NO_WRAP);
            byte[] ct = Base64.decode(parts[1], Base64.NO_WRAP);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), new GCMParameterSpec(128, iv));
            return new String(cipher.doFinal(ct), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }

    public static void saveSession(Context ctx, String userId, String name, String email, String role) {
        SharedPreferences sp = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        sp.edit()
                .putString("uid", encrypt(userId))
                .putString("name", encrypt(name))
                .putString("email", encrypt(email))
                .putString("role", encrypt(role))
                .apply();
    }

    public static String getUserId(Context ctx) {
        String v = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("uid", null);
        return v == null ? null : decrypt(v);
    }

    public static String getUserName(Context ctx) {
        String v = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("name", null);
        return v == null ? "Guest" : decrypt(v);
    }

    public static String getUserEmail(Context ctx) {
        String v = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("email", null);
        return v == null ? "" : decrypt(v);
    }

    public static String getUserRole(Context ctx) {
        String v = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("role", null);
        return v == null ? "guest" : decrypt(v);
    }

    public static boolean isLoggedIn(Context ctx) {
        String id = getUserId(ctx);
        return id != null && !id.isEmpty();
    }

    public static void clear(Context ctx) {
        ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).edit().clear().apply();
    }
}
