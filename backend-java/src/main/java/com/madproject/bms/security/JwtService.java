package com.madproject.bms.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {
    private final SecretKey key;

    public JwtService(@Value("${app.jwt.secret:}") String configuredSecret) {
        byte[] raw;
        if (configuredSecret != null && configuredSecret.length() >= 32) {
            raw = configuredSecret.getBytes(StandardCharsets.UTF_8);
        } else {
            // Auto-generate strong 256-bit runtime secret if env var is omitted in dev
            raw = new byte[48];
            new SecureRandom().nextBytes(raw);
        }
        this.key = Keys.hmacShaKeyFor(raw);
    }

    public String issueAccessToken(String userId, String email, String name, String role) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(userId)
                .claim("email", email)
                .claim("name", name)
                .claim("role", role)
                .issuer("bookmyshow-java-api")
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(900))) // 15-min short-lived access JWT
                .signWith(key)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .requireIssuer("bookmyshow-java-api")
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
