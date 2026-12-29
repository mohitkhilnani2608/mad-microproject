package com.madproject.bookmyshow.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.model.Booking;

public class TicketActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ticket);

        Booking b = (Booking) getIntent().getSerializableExtra("booking");
        if (b == null) {
            finish();
            return;
        }

        ((TextView) findViewById(R.id.tvTicketTitle)).setText(b.title);
        ((TextView) findViewById(R.id.tvTicketDetails)).setText(
                b.venueName + "\n" + b.dateLabel + "\nSeats: " + b.seats);
        ((QrCodeView) findViewById(R.id.qrView)).setValue(b.bookingId);
        ((TextView) findViewById(R.id.tvTicketId)).setText("BOOKING ID: " + b.bookingId);
        ((TextView) findViewById(R.id.tvTicketPaid)).setText("PAID ₹" + b.totalPaid + " • CONFIRMED");

        findViewById(R.id.btnShareTicket).setOnClickListener(v -> {
            Intent share = new Intent(Intent.ACTION_SEND);
            share.setType("text/plain");
            share.putExtra(Intent.EXTRA_TEXT,
                    "BookMyShow E-Ticket\n" + b.title + "\n" + b.venueName
                            + "\n" + b.dateLabel + "\nSeats: " + b.seats + "\nID: " + b.bookingId);
            startActivity(Intent.createChooser(share, "Share E-Ticket"));
        });

        findViewById(R.id.btnHomeDone).setOnClickListener(v -> {
            Intent home = new Intent(this, MainActivity.class);
            home.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(home);
            finish();
        });
    }
}
