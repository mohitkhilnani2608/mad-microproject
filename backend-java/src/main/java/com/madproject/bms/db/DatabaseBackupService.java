package com.madproject.bms.db;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;

@Service
public class DatabaseBackupService {
    private final JdbcTemplate jdbc;
    private final Path backupDir;
    private final int retention;

    public DatabaseBackupService(
            JdbcTemplate jdbc,
            @Value("${app.backup.dir:./backups}") String dir,
            @Value("${app.backup.retention:14}") int retention) throws IOException {
        this.jdbc = jdbc;
        this.backupDir = Paths.get(dir).toAbsolutePath().normalize();
        this.retention = Math.max(3, retention);
        Files.createDirectories(this.backupDir);
    }

    // Automated backup every 30 minutes
    @Scheduled(fixedDelay = 30 * 60 * 1000L, initialDelay = 15_000L)
    public Map<String, Object> scheduledBackup() {
        try {
            return createBackup("scheduled");
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }

    public synchronized Map<String, Object> createBackup(String reason) throws Exception {
        String stamp = Instant.now().toString().replace(":", "-").replace(".", "-");
        Path dest = backupDir.resolve("bms-java-backup-" + stamp + ".db");
        // SQLite hot VACUUM INTO creates a consistent atomic backup even while serving traffic
        jdbc.execute("VACUUM INTO '" + dest.toString().replace("'", "''") + "'");

        byte[] bytes = Files.readAllBytes(dest);
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] digest = md.digest(bytes);
        StringBuilder hex = new StringBuilder();
        for (byte b : digest) hex.append(String.format("%02x", b));

        pruneOldBackups();

        Map<String, Object> info = new LinkedHashMap<>();
        info.put("filename", dest.getFileName().toString());
        info.put("reason", reason);
        info.put("bytes", bytes.length);
        info.put("sha256", hex.toString());
        info.put("createdAt", Instant.now().toString());
        return info;
    }

    public List<Map<String, Object>> listBackups() throws IOException {
        List<Map<String, Object>> out = new ArrayList<>();
        try (var stream = Files.list(backupDir)) {
            stream.filter(p -> p.toString().endsWith(".db"))
                    .sorted(Comparator.comparing(Path::toString).reversed())
                    .forEach(p -> {
                        try {
                            out.add(Map.of("filename", p.getFileName().toString(), "bytes", Files.size(p)));
                        } catch (IOException ignored) {}
                    });
        }
        return out;
    }

    private void pruneOldBackups() throws IOException {
        try (var stream = Files.list(backupDir)) {
            List<Path> files = stream.filter(p -> p.toString().endsWith(".db"))
                    .sorted(Comparator.comparing(Path::toString).reversed())
                    .toList();
            for (int i = retention; i < files.size(); i++) {
                Files.deleteIfExists(files.get(i));
            }
        }
    }
}
