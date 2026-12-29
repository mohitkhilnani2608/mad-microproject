package com.madproject.bookmyshow.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.data.CatalogRepository;
import com.madproject.bookmyshow.data.DatabaseHelper;
import com.madproject.bookmyshow.model.Booking;
import com.madproject.bookmyshow.model.MovieItem;
import com.madproject.bookmyshow.model.SnackItem;
import com.madproject.bookmyshow.security.SecurityManager;
import com.madproject.bookmyshow.security.SessionStore;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class CheckoutActivity extends AppCompatActivity {
    private List<SnackItem> snacks;
    private int baseTotal, seatCount, discount = 0;
    private String appliedPromo = "";
    private CheckBox cbSmile;
    private TextView tvSummary;
    private Button btnPay;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_checkout);

        MovieItem movie = (MovieItem) getIntent().getSerializableExtra("movie");
        String venue = getIntent().getStringExtra("venue");
        String dateLabel = getIntent().getStringExtra("dateLabel");
        String seats = getIntent().getStringExtra("seats");
        seatCount = getIntent().getIntExtra("seatCount", 1);
        baseTotal = getIntent().getIntExtra("baseTotal", 0);

        snacks = CatalogRepository.getSnacks();
        cbSmile = findViewById(R.id.cbSmile);
        tvSummary = findViewById(R.id.tvSummary);
        btnPay = findViewById(R.id.btnConfirmPay);
        EditText etPromo = findViewById(R.id.etPromo);

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());

        LinearLayout llSnacks = findViewById(R.id.llSnacks);
        TextView header = new TextView(this);
        header.setText("Add Snacks (Skip the Queue)");
        header.setTextSize(15f);
        header.setTypeface(null, android.graphics.Typeface.BOLD);
        header.setTextColor(getColor(R.color.bms_navy_dark));
        llSnacks.addView(header);

        for (SnackItem s : snacks) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setPadding(0, 20, 0, 12);

            LinearLayout left = new LinearLayout(this);
            left.setOrientation(LinearLayout.VERTICAL);
            left.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));

            TextView name = new TextView(this);
            name.setText(s.name + "  •  ₹" + s.price);
            name.setTextColor(getColor(R.color.bms_navy_dark));
            name.setTypeface(null, android.graphics.Typeface.BOLD);
            left.addView(name);

            TextView desc = new TextView(this);
            desc.setText(s.desc);
            desc.setTextSize(11.5f);
            desc.setTextColor(getColor(R.color.bms_text_secondary));
            left.addView(desc);

            TextView add = new TextView(this);
            add.setText("ADD");
            add.setTextColor(getColor(R.color.bms_red));
            add.setBackgroundResource(R.drawable.bg_btn_outline_red);
            add.setPadding(24, 12, 24, 12);
            add.setOnClickListener(v -> {
                s.qty += 1;
                add.setText("+ (" + s.qty + ")");
                refreshSummary();
            });

            row.addView(left);
            row.addView(add);
            llSnacks.addView(row);
        }

        cbSmile.setOnCheckedChangeListener((b, checked) -> refreshSummary());

        findViewById(R.id.btnApplyPromo).setOnClickListener(v -> {
            String code = etPromo.getText().toString().trim().toUpperCase(Locale.US);
            int d = CatalogRepository.calculateDiscount(code, baseTotal + fnbTotal());
            if (d <= 0) {
                Toast.makeText(this, "Invalid code or min order not met (try BMSFIRST)", Toast.LENGTH_SHORT).show();
            } else {
                discount = d;
                appliedPromo = code;
                Toast.makeText(this, "Applied " + code + " (−₹" + d + ")", Toast.LENGTH_SHORT).show();
                refreshSummary();
            }
        });

        btnPay.setOnClickListener(v -> {
            int total = computeGrandTotal();
            String bookingId = SecurityManager.randomBookingId();
            String userId = SessionStore.isLoggedIn(this) ? SessionStore.getUserId(this) : "guest";
            String created = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(new Date());

            Booking b = new Booking(bookingId, userId, movie != null ? movie.title : "Movie",
                    venue, dateLabel, seats, total, "confirmed", created);
            new DatabaseHelper(this).insertBooking(b);

            Intent i = new Intent(this, TicketActivity.class);
            i.putExtra("booking", b);
            startActivity(i);
            finish();
        });

        refreshSummary();
    }

    private int fnbTotal() {
        int sum = 0;
        for (SnackItem s : snacks) sum += s.price * s.qty;
        return sum;
    }

    private int computeGrandTotal() {
        int fee = Math.round(baseTotal * 0.118f);
        int smile = cbSmile.isChecked() ? seatCount : 0;
        return Math.max(0, baseTotal + fnbTotal() + fee + smile - discount);
    }

    private void refreshSummary() {
        int fnb = fnbTotal();
        int fee = Math.round(baseTotal * 0.118f);
        int smile = cbSmile.isChecked() ? seatCount : 0;
        int total = computeGrandTotal();

        String text = "Tickets (" + seatCount + "): ₹" + baseTotal
                + "\nFood & Beverage: ₹" + fnb
                + "\nConvenience Fee (incl. GST): ₹" + fee
                + "\nBookASmile Donation: ₹" + smile
                + (discount > 0 ? "\nPromo (" + appliedPromo + "): −₹" + discount : "")
                + "\n\nTOTAL PAYABLE: ₹" + total;
        tvSummary.setText(text);
        btnPay.setText("Pay ₹" + total + " (UPI Demo)");
    }
}
