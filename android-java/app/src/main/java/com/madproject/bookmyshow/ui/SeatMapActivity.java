package com.madproject.bookmyshow.ui;

import android.content.Intent;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.model.MovieItem;
import com.madproject.bookmyshow.security.SeatLockCache;

import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public class SeatMapActivity extends AppCompatActivity {
    private final Map<String, Integer> selected = new LinkedHashMap<>();
    private final Map<String, TextView> seatViews = new LinkedHashMap<>();
    private final Set<String> sold = new HashSet<>(Arrays.asList("B3", "B4", "C6", "D2", "E5"));
    private Button btnPay;
    private CountDownTimer timer;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_seat_map);

        MovieItem movie = (MovieItem) getIntent().getSerializableExtra("movie");
        String venue = getIntent().getStringExtra("venue");
        String dateLabel = getIntent().getStringExtra("dateLabel");
        if (movie == null) {
            finish();
            return;
        }

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        ((TextView) findViewById(R.id.tvSeatMovie)).setText(movie.title);
        ((TextView) findViewById(R.id.tvSeatVenue)).setText(venue + " • " + dateLabel);

        btnPay = findViewById(R.id.btnPaySeats);
        TextView tvTimer = findViewById(R.id.tvLockTimer);

        // Live 5-minute Redis-style atomic seat hold countdown
        timer = new CountDownTimer(5 * 60 * 1000L, 1000L) {
            @Override
            public void onTick(long ms) {
                long sec = ms / 1000L;
                tvTimer.setText(String.format(Locale.US, "🔒 %02d:%02d", sec / 60, sec % 60));
            }
            @Override
            public void onFinish() {
                tvTimer.setText("🔒 00:00");
                selected.clear();
                updatePayBtn();
            }
        }.start();

        LinearLayout grid = findViewById(R.id.llSeatGrid);
        String[] rows = {"A", "B", "C", "D", "E"};
        int[] prices = {520, 320, 320, 210, 210};
        String[] labels = {"RECLINER", "PRIME", "PRIME", "CLASSIC", "CLASSIC"};

        for (int r = 0; r < rows.length; r++) {
            TextView tier = new TextView(this);
            tier.setText("Row " + rows[r] + " — " + labels[r] + " • ₹" + prices[r]);
            tier.setTextSize(11f);
            tier.setTextColor(getColor(R.color.bms_text_secondary));
            tier.setPadding(0, 18, 0, 8);
            grid.addView(tier);

            LinearLayout rowLayout = new LinearLayout(this);
            rowLayout.setOrientation(LinearLayout.HORIZONTAL);
            rowLayout.setGravity(Gravity.CENTER);

            int price = prices[r];
            for (int c = 1; c <= 7; c++) {
                String seatId = rows[r] + c;
                boolean isSold = sold.contains(seatId);
                TextView seat = new TextView(this);
                seat.setText(String.valueOf(c));
                seat.setGravity(Gravity.CENTER);
                seat.setTextSize(11f);
                seat.setBackgroundResource(isSold ? R.drawable.bg_seat_sold : R.drawable.bg_seat_available);
                seat.setTextColor(getColor(isSold ? R.color.bms_muted : R.color.bms_green));

                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(82, 82);
                lp.setMargins(7, 4, 7, 4);
                seat.setLayoutParams(lp);
                seatViews.put(seatId, seat);

                if (!isSold) {
                    seat.setOnClickListener(v -> {
                        if (selected.containsKey(seatId)) {
                            selected.remove(seatId);
                            SeatLockCache.release(venue + ":" + seatId, "current-user");
                            seat.setBackgroundResource(R.drawable.bg_seat_available);
                            seat.setTextColor(getColor(R.color.bms_green));
                        } else if (selected.size() < 6) {
                            if (!SeatLockCache.acquire(venue + ":" + seatId, "current-user")) {
                                Toast.makeText(this, "Seat locked by another user!", Toast.LENGTH_SHORT).show();
                                return;
                            }
                            selected.put(seatId, price);
                            seat.setBackgroundResource(R.drawable.bg_seat_selected);
                            seat.setTextColor(getColor(R.color.bms_white));
                        }
                        updatePayBtn();
                    });
                }
                rowLayout.addView(seat);
            }
            grid.addView(rowLayout);
        }

        // Smart Seat Recommendation: Center Sweet Spot auto-pick
        findViewById(R.id.btnSmartPick).setOnClickListener(v -> {
            for (String prev : new java.util.ArrayList<>(selected.keySet())) {
                TextView pv = seatViews.get(prev);
                if (pv != null) {
                    pv.setBackgroundResource(R.drawable.bg_seat_available);
                    pv.setTextColor(getColor(R.color.bms_green));
                }
                SeatLockCache.release(venue + ":" + prev, "current-user");
            }
            selected.clear();
            String[] smartCandidates = {"C3", "C4", "C5", "D4", "D5", "B5", "B6"};
            int picked = 0;
            for (String cand : smartCandidates) {
                if (picked >= 2) break;
                if (!sold.contains(cand) && seatViews.containsKey(cand)) {
                    int p = cand.startsWith("B") || cand.startsWith("C") ? 320 : 210;
                    SeatLockCache.acquire(venue + ":" + cand, "current-user");
                    selected.put(cand, p);
                    TextView sv = seatViews.get(cand);
                    sv.setBackgroundResource(R.drawable.bg_seat_selected);
                    sv.setTextColor(getColor(R.color.bms_white));
                    picked++;
                }
            }
            updatePayBtn();
            Toast.makeText(this, "Smart Pick: " + String.join(", ", selected.keySet()) + " (98% Sightline!)", Toast.LENGTH_SHORT).show();
        });

        btnPay.setOnClickListener(v -> {
            if (selected.isEmpty()) return;
            int total = 0;
            for (int p : selected.values()) total += p;
            Intent i = new Intent(this, CheckoutActivity.class);
            i.putExtra("movie", movie);
            i.putExtra("venue", venue);
            i.putExtra("dateLabel", dateLabel);
            i.putExtra("seats", String.join(", ", selected.keySet()));
            i.putExtra("seatCount", selected.size());
            i.putExtra("baseTotal", total);
            startActivity(i);
        });
    }

    private void updatePayBtn() {
        if (selected.isEmpty()) {
            btnPay.setText("Tap seats to select");
            return;
        }
        int total = 0;
        for (int p : selected.values()) total += p;
        btnPay.setText("Pay ₹" + total + " (" + String.join(", ", selected.keySet()) + ")");
    }

    @Override
    protected void onDestroy() {
        if (timer != null) timer.cancel();
        super.onDestroy();
    }
}
