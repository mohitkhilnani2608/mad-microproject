package com.madproject.bms.db;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.Instant;

@Component
public class SchemaInitializer {
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final String adminEmail;
    private final String adminPassword;

    public SchemaInitializer(
            JdbcTemplate jdbc,
            PasswordEncoder encoder,
            @Value("${app.admin.email}") String adminEmail,
            @Value("${app.admin.password}") String adminPassword) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.adminEmail = adminEmail.toLowerCase();
        this.adminPassword = adminPassword;
    }

    @PostConstruct
    public void init() throws Exception {
        Files.createDirectories(Paths.get("./data"));
        jdbc.execute("PRAGMA journal_mode = WAL;");
        jdbc.execute("PRAGMA foreign_keys = ON;");

        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS users (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              email TEXT UNIQUE NOT NULL,
              password_hash TEXT NOT NULL,
              role TEXT NOT NULL DEFAULT 'user',
              mfa_enabled INTEGER NOT NULL DEFAULT 0,
              mfa_secret TEXT,
              created_at TEXT NOT NULL
            )
        """);

        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS movies (
              id TEXT PRIMARY KEY,
              category TEXT NOT NULL,
              title TEXT NOT NULL,
              cert TEXT NOT NULL,
              duration TEXT NOT NULL,
              rating REAL NOT NULL,
              genres TEXT NOT NULL,
              languages TEXT NOT NULL,
              art_variant TEXT NOT NULL,
              price_from INTEGER NOT NULL
            )
        """);

        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS bookings (
              id TEXT PRIMARY KEY,
              user_id TEXT NOT NULL,
              movie_id TEXT NOT NULL,
              title TEXT NOT NULL,
              venue_name TEXT NOT NULL,
              date_label TEXT NOT NULL,
              seats TEXT NOT NULL,
              total_paid INTEGER NOT NULL,
              status TEXT NOT NULL,
              created_at TEXT NOT NULL
            )
        """);

        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS ads (
              id TEXT PRIMARY KEY,
              sponsor TEXT NOT NULL,
              headline TEXT NOT NULL,
              promo_code TEXT NOT NULL,
              impressions INTEGER NOT NULL DEFAULT 0,
              clicks INTEGER NOT NULL DEFAULT 0
            )
        """);

        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              actor_id TEXT,
              action TEXT NOT NULL,
              status TEXT NOT NULL,
              created_at TEXT NOT NULL
            )
        """);

        // Always ensure at least 24 default movies & shows exist (idempotent INSERT OR IGNORE)
        Object[][] defaults = {
                {"eclipse-horizon", "movies", "Eclipse Horizon", "UA13+", "2h 44m", 9.2, "Sci-Fi, Adventure, Drama", "English, Hindi, Tamil", "eclipse", 240},
                {"rakshak-midnight", "movies", "Rakshak: Midnight Protocol", "UA16+", "2h 28m", 8.8, "Action, Thriller, Crime", "Hindi, Telugu, Tamil", "rakshak", 210},
                {"monsoon-marine", "movies", "Monsoon in Marine Drive", "UA7+", "2h 12m", 8.6, "Romance, Drama, Musical", "Hindi, Marathi, English", "monsoon", 180},
                {"glass-harbor", "movies", "The Glass Harbor", "UA16+", "2h 19m", 8.9, "Mystery, Thriller, Drama", "Malayalam, English, Hindi", "harbor", 200},
                {"vayu-sky", "movies", "Vayu: Chronicles of the Sky", "U", "1h 58m", 9.0, "Animation, Fantasy, Family", "Hindi, English, Tamil", "vayu", 190},
                {"haveli-1984", "movies", "Haveli 1984", "A", "2h 06m", 8.1, "Horror, Mystery, Thriller", "Hindi, Rajasthani", "haveli", 190},
                {"apex-zero", "movies", "Apex: Zero Margin", "UA13+", "2h 22m", 8.7, "Action, Sports, Drama", "English, Hindi", "eclipse", 260},
                {"punjabi-chaos", "movies", "Big Fat Punjabi Chaos", "UA7+", "2h 09m", 7.9, "Comedy, Romance, Family", "Hindi, Punjabi", "monsoon", 170},
                {"neon-ronin", "movies", "Neon Ronin", "UA16+", "2h 16m", 8.7, "Action, Sci-Fi, Thriller", "English, Hindi, Japanese", "rakshak", 230},
                {"crimson-octave", "movies", "Crimson Octave", "UA13+", "2h 08m", 8.4, "Musical, Drama, Mystery", "Hindi, English", "jazz", 200},
                {"desert-mirage", "movies", "Mirage of Jaisalmer", "UA13+", "2h 34m", 8.3, "Adventure, Action, Mystery", "Hindi, Telugu, Tamil", "haveli", 210},
                {"dadar-train", "movies", "Last Train from Dadar", "UA7+", "1h 54m", 8.5, "Drama, Comedy, Romance", "Hindi, Marathi", "monsoon", 160},
                {"chronos-drift", "movies", "Chronos Drift", "UA13+", "2h 31m", 8.9, "Sci-Fi, Thriller, Action", "English, Hindi, Tamil", "eclipse", 250},
                {"shadow-dynasty", "movies", "Shadow Dynasty", "UA16+", "2h 48m", 9.1, "Action, Drama, Adventure", "Hindi, Telugu, Tamil", "haveli", 240},
                {"starlight-2099", "movies", "Starlight Express 2099", "U", "2h 02m", 8.5, "Animation, Fantasy, Family", "English, Hindi", "vayu", 180},
                {"prem-nordic", "stream", "Echoes of Reykjavik", "UA16+", "1h 52m", 8.4, "Drama, Mystery", "English", "nordic", 149},
                {"prem-jazz", "stream", "The Midnight Saxophone", "UA13+", "2h 04m", 8.7, "Musical, Crime, Drama", "English, Hindi", "jazz", 179},
                {"prem-kyoto", "stream", "Kyoto Paper Lanterns", "U", "1h 46m", 9.1, "Animation, Drama", "Japanese, English", "vayu", 119},
                {"prem-protocol", "stream", "Protocol Zero: The Leak", "UA16+", "2h 11m", 8.3, "Thriller, Sci-Fi", "English, Hindi", "harbor", 199},
                {"evt-concert", "events", "Neon Orchestra Live Tour", "All Ages", "3h 00m", 9.4, "Music, Live", "Hindi, English", "concert", 1499},
                {"evt-comedy", "events", "No Filter Live: Stand-Up", "18+", "1h 30m", 9.1, "Comedy, Stand-Up", "English, Hindi", "comedy", 599},
                {"evt-symphony", "events", "Bollywood Unplugged Symphony", "All Ages", "2h 45m", 9.2, "Music, Live", "Hindi, English", "concert", 1299},
                {"spt-t20", "sports", "Premier T20 Night Clash", "All Ages", "4h 00m", 9.5, "Cricket, Sports", "English, Hindi", "cricket", 999},
                {"spt-derby", "sports", "Super League Football Derby", "All Ages", "2h 15m", 9.0, "Football, Sports", "English, Hindi", "cricket", 499}
        };
        for (Object[] m : defaults) {
            jdbc.update("INSERT OR IGNORE INTO movies VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", m);
        }

        Integer adCount = jdbc.queryForObject("SELECT COUNT(*) FROM ads", Integer.class);
        if (adCount == null || adCount == 0) {
            jdbc.update("INSERT INTO ads VALUES (?, ?, ?, ?, 0, 0)",
                    "ad-save150", "Apex Bank Credit", "Flat ₹150 Off Weekend IMAX & 4DX", "SAVE150");
        }

        Integer adminExists = jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE email = ?", Integer.class, adminEmail);
        if (adminExists == null || adminExists == 0) {
            jdbc.update("INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'admin', ?)",
                    "usr-admin-001", "BMS Security Admin", adminEmail, encoder.encode(adminPassword), Instant.now().toString());
        }
    }
}
