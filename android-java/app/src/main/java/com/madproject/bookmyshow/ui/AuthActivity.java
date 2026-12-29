package com.madproject.bookmyshow.ui;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.data.DatabaseHelper;
import com.madproject.bookmyshow.security.RateLimiter;
import com.madproject.bookmyshow.security.SessionStore;
import com.madproject.bookmyshow.security.TotpHelper;

import java.util.UUID;

public class AuthActivity extends AppCompatActivity {
    private boolean registerMode = false;
    private String pendingUserId, pendingName, pendingEmail, pendingRole, pendingMfaSecret;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_auth);

        DatabaseHelper db = new DatabaseHelper(this);
        TextView tvTitle = findViewById(R.id.tvAuthTitle);
        TextView tvToggle = findViewById(R.id.tvToggleMode);
        EditText etName = findViewById(R.id.etName);
        EditText etEmail = findViewById(R.id.etEmail);
        EditText etPass = findViewById(R.id.etPassword);
        EditText etOtp = findViewById(R.id.etOtp);
        Button btnSubmit = findViewById(R.id.btnSubmitAuth);

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());

        tvToggle.setOnClickListener(v -> {
            registerMode = !registerMode;
            etName.setVisibility(registerMode ? View.VISIBLE : View.GONE);
            tvTitle.setText(registerMode ? "Create Secure Account" : "Sign In Securely");
            btnSubmit.setText(registerMode ? "Register" : "Sign In");
            tvToggle.setText(registerMode ? "Already have an account? Sign In" : "New here? Create Account");
        });

        btnSubmit.setOnClickListener(v -> {
            // MFA step 2 check
            if (pendingMfaSecret != null) {
                String otp = etOtp.getText().toString().trim();
                if (TotpHelper.verifyOtp(pendingMfaSecret, otp)) {
                    SessionStore.saveSession(this, pendingUserId, pendingName, pendingEmail, pendingRole);
                    Toast.makeText(this, "MFA Verified! Signed in securely.", Toast.LENGTH_SHORT).show();
                    finish();
                } else {
                    Toast.makeText(this, "Invalid 6-digit OTP code", Toast.LENGTH_SHORT).show();
                }
                return;
            }

            String email = etEmail.getText().toString().trim();
            String pass = etPass.getText().toString();

            if (!RateLimiter.allow("auth:" + email)) {
                Toast.makeText(this, "Too many attempts! Rate limited for 60s.", Toast.LENGTH_LONG).show();
                return;
            }

            if (registerMode) {
                String name = etName.getText().toString().trim();
                if (name.length() < 2 || !email.contains("@") || pass.length() < 8) {
                    Toast.makeText(this, "Enter valid name, email & 8+ char password", Toast.LENGTH_SHORT).show();
                    return;
                }
                String uid = "usr-" + UUID.randomUUID().toString().substring(0, 8);
                if (db.registerUser(uid, name, email, pass)) {
                    SessionStore.saveSession(this, uid, name, email, "user");
                    Toast.makeText(this, "Account created with PBKDF2 salted hash!", Toast.LENGTH_SHORT).show();
                    finish();
                } else {
                    Toast.makeText(this, "Email already registered", Toast.LENGTH_SHORT).show();
                }
            } else {
                String[] user = db.authenticateUser(email, pass);
                if (user == null) {
                    Toast.makeText(this, "Invalid credentials", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (user[4] != null && !user[4].isEmpty()) {
                    pendingUserId = user[0];
                    pendingName = user[1];
                    pendingEmail = user[2];
                    pendingRole = user[3];
                    pendingMfaSecret = user[4];
                    etOtp.setVisibility(View.VISIBLE);
                    btnSubmit.setText("Verify 6-Digit MFA OTP");
                    Toast.makeText(this, "Demo TOTP OTP: " + TotpHelper.currentOtp(pendingMfaSecret), Toast.LENGTH_LONG).show();
                } else {
                    SessionStore.saveSession(this, user[0], user[1], user[2], user[3]);
                    Toast.makeText(this, "Signed in via AES-GCM Keystore vault!", Toast.LENGTH_SHORT).show();
                    finish();
                }
            }
        });
    }
}
