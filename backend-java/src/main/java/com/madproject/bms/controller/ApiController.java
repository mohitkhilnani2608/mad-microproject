package com.madproject.bms.controller;

import com.madproject.bms.cache.SeatLockService;
import com.madproject.bms.db.DatabaseBackupService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final JdbcTemplate jdbc;
    private final SeatLockService seatLocks;
    private final DatabaseBackupService backups;
    private final String webhookSecret;

    public ApiController(
            JdbcTemplate jdbc,
            SeatLockService seatLocks,
            DatabaseBackupService backups,
            @Value("${app.webhook.secret:dev-secret-change-me}") String webhookSecret) {
        this.jdbc = jdbc;
        this.seatLocks = seatLocks;
        this.backups = backups;
        this.webhookSecret = webhookSecret.isBlank() ? UUID.randomUUID().toString() : webhookSecret;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "ok",
                "service", "SHOWFLEX Java Spring Boot API",
                "database", "sqlite-wal",
                "cacheMode", seatLocks.getMode()
        );
    }

    // Parameterized SQLi-safe discovery: search by title/genre + filter by minRating
    @GetMapping("/catalog")
    public List<Map<String, Object>> catalog(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Double minRating) {
        double min = minRating == null ? 0.0 : minRating;
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim() + "%";
            return jdbc.queryForList(
                    "SELECT * FROM movies WHERE (title LIKE ? OR genres LIKE ? OR languages LIKE ?) AND rating >= ? ORDER BY rating DESC",
                    like, like, like, min);
        }
        return jdbc.queryForList("SELECT * FROM movies WHERE rating >= ? ORDER BY rating DESC", min);
    }

    // Genre-based Movie Recommendation Engine
    @GetMapping("/recommendations")
    public List<Map<String, Object>> recommendations(@RequestParam(defaultValue = "Sci-Fi,Action") String genres) {
        Set<String> liked = new HashSet<>();
        for (String g : genres.split(",")) {
            if (!g.isBlank()) liked.add(g.trim().toLowerCase());
        }
        List<Map<String, Object>> all = jdbc.queryForList("SELECT * FROM movies WHERE category = 'movies'");
        List<Map<String, Object>> scored = new ArrayList<>();
        for (Map<String, Object> m : all) {
            String mg = String.valueOf(m.get("genres")).toLowerCase();
            int matches = 0;
            for (String g : liked) {
                if (mg.contains(g)) matches++;
            }
            double rating = ((Number) m.get("rating")).doubleValue();
            int matchPct = matches > 0 ? Math.min(99, (int) Math.round(60 + matches * 18 + rating)) : 0;
            Map<String, Object> copy = new LinkedHashMap<>(m);
            copy.put("matchScore", matchPct);
            copy.put("genreMatches", matches);
            scored.add(copy);
        }
        scored.sort((a, b) -> Integer.compare((int) b.get("matchScore"), (int) a.get("matchScore")));
        return scored;
    }

    // Smart Seat Recommendation API (Center Sweet Spot / Best Value / VIP)
    @GetMapping("/seats/recommend")
    public Map<String, Object> recommendSeats(
            @RequestParam(defaultValue = "2") int count,
            @RequestParam(defaultValue = "sweetspot") String mode) {
        int qty = Math.max(1, Math.min(6, count));
        String row = "vip".equalsIgnoreCase(mode) ? "A" : "value".equalsIgnoreCase(mode) ? "D" : "C";
        int startCol = 4 - (qty / 2);
        List<String> seats = new ArrayList<>();
        for (int i = 0; i < qty; i++) seats.add(row + (startCol + i));
        return Map.of(
                "mode", mode,
                "recommendedSeats", seats,
                "sightlineScore", "vip".equalsIgnoreCase(mode) ? 96 : 98,
                "reason", "Optimal center viewing angle with Dolby acoustic sweet spot"
        );
    }

    // Atomic Redis seat locking (5-min TTL)
    @PostMapping("/bookings/lock")
    public ResponseEntity<?> lockSeat(@RequestBody Map<String, String> body, Authentication auth) {
        String key = "seatlock:" + body.getOrDefault("movieId", "") + ":" + body.getOrDefault("seatId", "");
        boolean ok = seatLocks.lockSeat(key, auth.getName(), 300);
        if (!ok) {
            return ResponseEntity.status(409).body(Map.of("error", "Seat already locked by another user"));
        }
        return ResponseEntity.ok(Map.of("locked", true, "cacheMode", seatLocks.getMode(), "expiresInSeconds", 300));
    }

    // BOLA-protected booking creation & retrieval
    @GetMapping("/bookings")
    public List<Map<String, Object>> myBookings(Authentication auth) {
        return jdbc.queryForList("SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC", auth.getName());
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> req, Authentication auth) {
        String id = "BMS" + Integer.toHexString(new SecureRandom().nextInt(0xFFFFFF)).toUpperCase();
        String userId = auth.getName();
        int totalPaid = Math.max(100, ((Number) req.getOrDefault("baseTotal", 240)).intValue());
        jdbc.update("INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)",
                id, userId, String.valueOf(req.getOrDefault("movieId", "eclipse-horizon")),
                String.valueOf(req.getOrDefault("title", "Eclipse Horizon")),
                String.valueOf(req.getOrDefault("venueName", "PVR ICON")),
                String.valueOf(req.getOrDefault("dateLabel", "Today, 07:45 PM")),
                String.valueOf(req.getOrDefault("seats", "E5, E6")),
                totalPaid, Instant.now().toString());
        return ResponseEntity.status(201).body(Map.of("bookingId", id, "totalPaid", totalPaid, "status", "confirmed"));
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<?> cancelBooking(@PathVariable String id, Authentication auth) {
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT user_id FROM bookings WHERE id = ?", id);
        if (rows.isEmpty()) return ResponseEntity.notFound().build();
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!auth.getName().equals(rows.get(0).get("user_id")) && !isAdmin) {
            jdbc.update("INSERT INTO audit_logs (actor_id, action, status, created_at) VALUES (?, 'BOLA_BLOCKED', 'denied', ?)",
                    auth.getName(), Instant.now().toString());
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden: not your booking"));
        }
        jdbc.update("UPDATE bookings SET status = 'cancelled' WHERE id = ?", id);
        return ResponseEntity.ok(Map.of("ok", true, "bookingId", id));
    }

    // Native Sponsored Ad integration
    @GetMapping("/ads/list")
    public List<Map<String, Object>> ads() {
        jdbc.update("UPDATE ads SET impressions = impressions + 1");
        return jdbc.queryForList("SELECT id, sponsor, headline, promo_code, impressions, clicks FROM ads");
    }

    // Magic-byte verified image upload
    @PostMapping("/uploads/avatar")
    public ResponseEntity<?> uploadAvatar(@RequestParam("avatar") MultipartFile file) throws Exception {
        if (file.isEmpty() || file.getSize() > 2 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(Map.of("error", "Image must be under 2 MB"));
        }
        byte[] b = file.getBytes();
        boolean png = b.length > 8 && (b[0] & 0xFF) == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47;
        boolean jpg = b.length > 4 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF;
        if (!png && !jpg) {
            return ResponseEntity.badRequest().body(Map.of("error", "Binary magic-byte image verification failed"));
        }
        return ResponseEntity.status(201).body(Map.of("verified", true, "filename", UUID.randomUUID() + (png ? ".png" : ".jpg")));
    }

    // HMAC-SHA256 webhook signature verification
    @PostMapping("/webhooks/payment")
    public ResponseEntity<?> webhook(@RequestHeader(value = "X-BMS-Signature", required = false) String sig,
                                     @RequestBody String rawBody) throws Exception {
        if (sig == null) return ResponseEntity.status(401).body(Map.of("error", "Missing signature"));
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] digest = mac.doFinal(rawBody.getBytes(StandardCharsets.UTF_8));
        StringBuilder hex = new StringBuilder();
        for (byte x : digest) hex.append(String.format("%02x", x));
        boolean ok = MessageDigest.isEqual(hex.toString().getBytes(StandardCharsets.UTF_8), sig.toLowerCase().getBytes(StandardCharsets.UTF_8));
        if (!ok) return ResponseEntity.status(401).body(Map.of("error", "Invalid HMAC signature"));
        return ResponseEntity.ok(Map.of("verified", true));
    }

    // Server-side RBAC Admin endpoints (ROLE_ADMIN required in SecurityConfig)
    @PostMapping("/admin/backups")
    public ResponseEntity<?> triggerBackup() throws Exception {
        return ResponseEntity.status(201).body(backups.createBackup("admin-manual"));
    }

    @GetMapping("/admin/backups")
    public List<Map<String, Object>> listBackups() throws Exception {
        return backups.listBackups();
    }

    @GetMapping("/admin/audit-logs")
    public List<Map<String, Object>> auditLogs() {
        return jdbc.queryForList("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50");
    }
}
