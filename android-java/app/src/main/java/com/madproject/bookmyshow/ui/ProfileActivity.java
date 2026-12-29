package com.madproject.bookmyshow.ui;

import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.data.DatabaseHelper;
import com.madproject.bookmyshow.model.Booking;
import com.madproject.bookmyshow.security.SessionStore;
import com.madproject.bookmyshow.security.TotpHelper;

import java.util.List;

public class ProfileActivity extends AppCompatActivity {
    private DatabaseHelper db;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);
        db = new DatabaseHelper(this);

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        findViewById(R.id.btnEnableMfa).setOnClickListener(v -> setupMfa());
        findViewById(R.id.btnBackupDb).setOnClickListener(v -> triggerBackup());
    }

    @Override
    protected void onResume() {
        super.onResume();
        refresh();
    }

    private void refresh() {
        TextView tvHeader = findViewById(R.id.tvUserHeader);
        TextView tvSub = findViewById(R.id.tvUserSub);
        Button btnAuth = findViewById(R.id.btnAuthAction);

        boolean loggedIn = SessionStore.isLoggedIn(this);
        if (loggedIn) {
            tvHeader.setText(SessionStore.getUserName(this));
            tvSub.setText(SessionStore.getUserEmail(this) + " • Role: " + SessionStore.getUserRole(this).toUpperCase());
            btnAuth.setText("Sign Out (Wipe Encrypted Vault)");
            btnAuth.setOnClickListener(v -> {
                SessionStore.clear(this);
                refresh();
            });
        } else {
            tvHeader.setText("Guest User");
            tvSub.setText("Sign in for encrypted vault, MFA & BOLA-protected tickets");
            btnAuth.setText("Sign In / Register");
            btnAuth.setOnClickListener(v -> startActivity(new Intent(this, AuthActivity.class)));
        }

        LinearLayout llOrders = findViewById(R.id.llOrders);
        llOrders.removeAllViews();
        String uid = loggedIn ? SessionStore.getUserId(this) : "guest";
        List<Booking> bookings = db.getBookingsForUser(uid, SessionStore.getUserRole(this));
        if (bookings.isEmpty()) {
            TextView empty = new TextView(this);
            empty.setText("No bookings saved yet.");
            empty.setTextColor(getColor(R.color.bms_text_secondary));
            llOrders.addView(empty);
        } else {
            for (Booking b : bookings) {
                TextView row = new TextView(this);
                row.setBackgroundResource(R.drawable.bg_card);
                row.setPadding(28, 22, 28, 22);
                row.setText(b.title + "\n" + b.dateLabel + " • Seats: " + b.seats + " • ₹" + b.totalPaid + " (" + b.bookingId + ")");
                row.setTextColor(getColor(R.color.bms_navy_dark));
                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
                lp.bottomMargin = 16;
                row.setLayoutParams(lp);
                row.setOnClickListener(v -> {
                    Intent i = new Intent(this, TicketActivity.class);
                    i.putExtra("booking", b);
                    startActivity(i);
                });
                llOrders.addView(row);
            }
        }

        ((TextView) findViewById(R.id.tvSecurityStatus)).setText(
                "OWASP & System Security Status (Active)\n"
                        + "✓ SQLi Defense (Parameterized SQLite queries)\n"
                        + "✓ XSS Escaping & R8 Release Obfuscation\n"
                        + "✓ PBKDF2WithHmacSHA256 Salted Hashing (120k iters)\n"
                        + "✓ Android Keystore AES-256-GCM Session Vault\n"
                        + "✓ RFC-6238 TOTP Multi-Factor Authentication\n"
                        + "✓ Brute-Force Rate Limiter & BOLA Checks\n"
                        + "✓ HMAC-SHA256 Webhook Verifier & Magic-Byte Uploads\n"
                        + "✓ 5-Min Atomic Seat Lock Cache & SHA-256 DB Backup\n"
                        + "✓ Audit Logs Recorded: " + db.countAuditLogs()
        );
    }

    private void setupMfa() {
        if (!SessionStore.isLoggedIn(this)) {
            Toast.makeText(this, "Sign in first to enable MFA", Toast.LENGTH_SHORT).show();
            return;
        }
        String secret = TotpHelper.generateSecret();
        db.setMfaSecret(SessionStore.getUserId(this), secret);
        new AlertDialog.Builder(this)
                .setTitle("TOTP MFA Enabled")
                .setMessage("Secret Key:\n" + secret + "\n\nCurrent 6-digit OTP:\n" + TotpHelper.currentOtp(secret))
                .setPositiveButton("Done", null)
                .show();
    }

    private void triggerBackup() {
        try {
            String result = db.createVerifiedBackup();
            new AlertDialog.Builder(this)
                    .setTitle("SQLite Backup Verified")
                    .setMessage("Saved securely:\n" + result)
                    .setPositiveButton("OK", null)
                    .show();
            refresh();
        } catch (Exception e) {
            Toast.makeText(this, "Backup error: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }
}
