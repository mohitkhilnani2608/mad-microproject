package com.madproject.bms.controller;

import com.madproject.bms.security.JwtAuthFilter;
import com.madproject.bms.security.JwtService;
import com.madproject.bms.security.TotpUtil;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(JdbcTemplate jdbc, PasswordEncoder encoder, JwtService jwt) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public record RegisterReq(@NotBlank @Size(min = 2, max = 80) String name,
                              @Email String email,
                              @NotBlank @Size(min = 8, max = 128) String password) {}

    public record LoginReq(@Email String email, @NotBlank String password, String otp) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterReq req, HttpServletRequest http, HttpServletResponse res) {
        String email = req.email().trim().toLowerCase();
        Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE email = ?", Integer.class, email);
        if (exists != null && exists > 0) {
            return ResponseEntity.status(409).body(Map.of("error", "Email already exists"));
        }
        String id = "usr-" + UUID.randomUUID().toString().substring(0, 10);
        // Server enforces lowest-privilege 'user' role & slow salted BCrypt cost-12 hash
        jdbc.update("INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'user', ?)",
                id, req.name().trim(), email, encoder.encode(req.password()), Instant.now().toString());
        jdbc.update("INSERT INTO audit_logs (actor_id, action, status, created_at) VALUES (?, 'REGISTER', 'ok', ?)",
                id, Instant.now().toString());

        String token = jwt.issueAccessToken(id, email, req.name().trim(), "user");
        setHttpOnlyCookie(res, token);
        boolean mobile = "mobile".equalsIgnoreCase(http.getHeader("X-Client-Type"));
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("user", Map.of("id", id, "name", req.name().trim(), "email", email, "role", "user"));
        if (mobile) body.put("accessToken", token);
        return ResponseEntity.status(201).body(body);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginReq req, HttpServletRequest http, HttpServletResponse res) {
        String email = req.email().trim().toLowerCase();
        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT id, name, email, password_hash, role, mfa_enabled, mfa_secret FROM users WHERE email = ?", email);
        if (rows.isEmpty() || !encoder.matches(req.password(), String.valueOf(rows.get(0).get("password_hash")))) {
            jdbc.update("INSERT INTO audit_logs (actor_id, action, status, created_at) VALUES (?, 'LOGIN_FAILED', 'denied', ?)",
                    email, Instant.now().toString());
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
        }

        Map<String, Object> u = rows.get(0);
        if (((Number) u.get("mfa_enabled")).intValue() == 1) {
            if (!TotpUtil.verify((String) u.get("mfa_secret"), req.otp())) {
                return ResponseEntity.status(200).body(Map.of("mfaRequired", true, "email", email));
            }
        }

        String id = String.valueOf(u.get("id"));
        String name = String.valueOf(u.get("name"));
        String role = String.valueOf(u.get("role"));
        String token = jwt.issueAccessToken(id, email, name, role);
        setHttpOnlyCookie(res, token);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("user", Map.of("id", id, "name", name, "email", email, "role", role));
        if ("mobile".equalsIgnoreCase(http.getHeader("X-Client-Type"))) body.put("accessToken", token);
        return ResponseEntity.ok(body);
    }

    @PostMapping("/mfa/setup")
    public ResponseEntity<?> setupMfa(Authentication auth) {
        String secret = TotpUtil.generateSecret();
        jdbc.update("UPDATE users SET mfa_secret = ?, mfa_enabled = 1 WHERE id = ?", secret, auth.getName());
        return ResponseEntity.ok(Map.of("secret", secret, "sampleOtp", TotpUtil.currentOtp(secret)));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse res) {
        Cookie c = new Cookie(JwtAuthFilter.ACCESS_COOKIE, "");
        c.setHttpOnly(true);
        c.setPath("/");
        c.setMaxAge(0);
        res.addCookie(c);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    private void setHttpOnlyCookie(HttpServletResponse res, String token) {
        Cookie c = new Cookie(JwtAuthFilter.ACCESS_COOKIE, token);
        c.setHttpOnly(true);
        c.setPath("/");
        c.setMaxAge(900);
        c.setAttribute("SameSite", "Strict");
        res.addCookie(c);
    }
}
