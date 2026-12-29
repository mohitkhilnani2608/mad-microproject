package com.madproject.bookmyshow.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.data.CatalogRepository;
import com.madproject.bookmyshow.model.MovieItem;

public class ShowtimesActivity extends AppCompatActivity {
    private String selectedDay = "TODAY";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_showtimes);

        MovieItem movie = (MovieItem) getIntent().getSerializableExtra("movie");
        String city = getIntent().getStringExtra("city");
        if (movie == null) {
            finish();
            return;
        }

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        ((TextView) findViewById(R.id.tvShowTitle)).setText(movie.title);
        ((TextView) findViewById(R.id.tvShowSub)).setText(movie.cert + " • " + movie.languages + " • " + city);

        LinearLayout llDates = findViewById(R.id.llDates);
        String[] days = {"TODAY", "TOM", "WED", "THU", "FRI"};
        for (int i = 0; i < days.length; i++) {
            String day = days[i];
            TextView tv = new TextView(this);
            tv.setText(day);
            tv.setTextSize(12f);
            tv.setPadding(28, 16, 28, 16);
            tv.setTextColor(getColor(i == 0 ? R.color.bms_white : R.color.bms_navy_dark));
            tv.setBackgroundResource(i == 0 ? R.drawable.bg_btn_red : R.drawable.bg_card);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            lp.setMarginEnd(14);
            tv.setLayoutParams(lp);
            tv.setOnClickListener(v -> {
                selectedDay = day;
                for (int j = 0; j < llDates.getChildCount(); j++) {
                    TextView child = (TextView) llDates.getChildAt(j);
                    boolean active = child == tv;
                    child.setTextColor(getColor(active ? R.color.bms_white : R.color.bms_navy_dark));
                    child.setBackgroundResource(active ? R.drawable.bg_btn_red : R.drawable.bg_card);
                }
            });
            llDates.addView(tv);
        }

        LinearLayout llVenues = findViewById(R.id.llVenues);
        for (String venue : CatalogRepository.VENUES) {
            LinearLayout card = new LinearLayout(this);
            card.setOrientation(LinearLayout.VERTICAL);
            card.setBackgroundResource(R.drawable.bg_card);
            card.setPadding(32, 28, 32, 28);
            LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            clp.bottomMargin = 24;
            card.setLayoutParams(clp);

            TextView tvVenue = new TextView(this);
            tvVenue.setText(venue);
            tvVenue.setTextColor(getColor(R.color.bms_navy_dark));
            tvVenue.setTextSize(14.5f);
            tvVenue.setTypeface(null, android.graphics.Typeface.BOLD);
            card.addView(tvVenue);

            LinearLayout timesRow = new LinearLayout(this);
            timesRow.setOrientation(LinearLayout.HORIZONTAL);
            timesRow.setPadding(0, 20, 0, 0);

            for (int k = 0; k < 3; k++) {
                String time = CatalogRepository.SHOWTIMES[k];
                TextView pill = new TextView(this);
                pill.setText(time);
                pill.setTextSize(12f);
                pill.setTextColor(getColor(k == 1 ? R.color.bms_orange : R.color.bms_green));
                pill.setBackgroundResource(R.drawable.bg_seat_available);
                pill.setPadding(24, 16, 24, 16);
                LinearLayout.LayoutParams plp = new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
                plp.setMarginEnd(16);
                pill.setLayoutParams(plp);
                pill.setOnClickListener(v -> {
                    Intent i = new Intent(this, SeatMapActivity.class);
                    i.putExtra("movie", movie);
                    i.putExtra("venue", venue);
                    i.putExtra("dateLabel", selectedDay + ", " + time);
                    startActivity(i);
                });
                timesRow.addView(pill);
            }
            card.addView(timesRow);
            llVenues.addView(card);
        }
    }
}
