package com.madproject.bookmyshow.ui;

import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.data.CatalogRepository;
import com.madproject.bookmyshow.model.MovieItem;

import java.util.List;
import java.util.Locale;

public class MainActivity extends AppCompatActivity {
    private int cityIdx = 0;
    private LinearLayout llMoviesRow, llPremiereRow, llEventsRow, llPickedRow, llGenrePrefs;
    private String preferredGenre = "Sci-Fi";
    private TextView tvCity;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        tvCity = findViewById(R.id.tvCity);
        llMoviesRow = findViewById(R.id.llMoviesRow);
        llPremiereRow = findViewById(R.id.llPremiereRow);
        llEventsRow = findViewById(R.id.llEventsRow);
        llPickedRow = findViewById(R.id.llPickedRow);
        llGenrePrefs = findViewById(R.id.llGenrePrefs);

        PosterArtView heroPoster = findViewById(R.id.heroPoster);
        heroPoster.setVariant("eclipse");

        tvCity.setOnClickListener(v -> showCityPicker());
        findViewById(R.id.btnProfileBadge).setOnClickListener(v ->
                startActivity(new Intent(this, ProfileActivity.class)));
        findViewById(R.id.tabProfile).setOnClickListener(v ->
                startActivity(new Intent(this, ProfileActivity.class)));
        findViewById(R.id.tabMovies).setOnClickListener(v -> openDetail(CatalogRepository.getAllItems().get(0)));
        findViewById(R.id.tabEvents).setOnClickListener(v -> openDetail(CatalogRepository.filterByCategory("events").get(0)));
        findViewById(R.id.heroBanner).setOnClickListener(v -> openDetail(CatalogRepository.getAllItems().get(0)));

        // Sponsored native ad banner click copies promo code
        findViewById(R.id.adBanner).setOnClickListener(v -> {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("promo", "SAVE150"));
            Toast.makeText(this, "Sponsored promo code SAVE150 copied!", Toast.LENGTH_SHORT).show();
        });

        setupCategories();
        setupGenrePrefs();
        populateRows("");

        EditText etSearch = findViewById(R.id.etSearch);
        etSearch.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                populateRows(s.toString());
            }
            @Override public void afterTextChanged(Editable s) {}
        });
    }

    private void setupCategories() {
        LinearLayout ll = findViewById(R.id.llCategories);
        String[] cats = {"Movies", "Stream", "Events", "Sports", "Offers"};
        for (String c : cats) {
            TextView tv = new TextView(this);
            tv.setText(c);
            tv.setTextSize(12.5f);
            tv.setTextColor(getColor(R.color.bms_red));
            tv.setBackgroundResource(R.drawable.bg_btn_outline_red);
            tv.setPadding(30, 14, 30, 14);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            lp.setMarginEnd(16);
            tv.setLayoutParams(lp);
            tv.setOnClickListener(v -> Toast.makeText(this, "Showing " + c + " in " + CatalogRepository.CITIES[cityIdx], Toast.LENGTH_SHORT).show());
            ll.addView(tv);
        }
    }

    private void setupGenrePrefs() {
        String[] prefs = {"Sci-Fi", "Action", "Thriller", "Romance", "Mystery", "Animation"};
        llGenrePrefs.removeAllViews();
        for (String g : prefs) {
            TextView tv = new TextView(this);
            boolean active = g.equals(preferredGenre);
            tv.setText((active ? "♥ " : "+ ") + g);
            tv.setTextSize(12f);
            tv.setTextColor(getColor(active ? R.color.bms_white : R.color.bms_red));
            tv.setBackgroundResource(active ? R.drawable.bg_btn_red : R.drawable.bg_btn_outline_red);
            tv.setPadding(26, 12, 26, 12);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            lp.setMarginEnd(12);
            tv.setLayoutParams(lp);
            tv.setOnClickListener(v -> {
                preferredGenre = g;
                setupGenrePrefs();
                populatePicked();
            });
            llGenrePrefs.addView(tv);
        }
        populatePicked();
    }

    private void populatePicked() {
        llPickedRow.removeAllViews();
        List<MovieItem> movies = CatalogRepository.filterByCategory("movies");
        for (MovieItem m : movies) {
            if (m.genres.toLowerCase(Locale.US).contains(preferredGenre.toLowerCase(Locale.US))) {
                addCards(llPickedRow, java.util.Collections.singletonList(m), "", false);
            }
        }
        if (llPickedRow.getChildCount() == 0) {
            addCards(llPickedRow, movies, "", false);
        }
    }

    private void populateRows(String query) {
        String q = query.trim().toLowerCase(Locale.US);
        llMoviesRow.removeAllViews();
        llPremiereRow.removeAllViews();
        llEventsRow.removeAllViews();

        addCards(llMoviesRow, CatalogRepository.filterByCategory("movies"), q, false);
        addCards(llPremiereRow, CatalogRepository.filterByCategory("premiere"), q, true);
        List<MovieItem> events = CatalogRepository.filterByCategory("events");
        addCards(llEventsRow, events, q, false);
        addCards(llEventsRow, CatalogRepository.filterByCategory("sports"), q, false);
    }

    private void addCards(LinearLayout container, List<MovieItem> items, String q, boolean darkText) {
        LayoutInflater inf = LayoutInflater.from(this);
        for (MovieItem m : items) {
            if (!q.isEmpty() && !m.title.toLowerCase(Locale.US).contains(q)
                    && !m.genres.toLowerCase(Locale.US).contains(q)) {
                continue;
            }
            View card = inf.inflate(R.layout.item_movie_card, container, false);
            PosterArtView poster = card.findViewById(R.id.posterView);
            TextView tvTitle = card.findViewById(R.id.tvTitle);
            TextView tvMeta = card.findViewById(R.id.tvMeta);
            TextView tvRating = card.findViewById(R.id.tvRatingBar);

            poster.setVariant(m.artVariant);
            tvTitle.setText(m.title);
            tvMeta.setText(m.genres);
            tvRating.setText(String.format(Locale.US, "★ %.1f/10  %s", m.rating, m.votes));

            if (darkText) {
                tvTitle.setTextColor(getColor(R.color.bms_white));
                tvMeta.setTextColor(0xFFCBD5E1);
            }

            card.setOnClickListener(v -> openDetail(m));
            container.addView(card);
        }
    }

    private void showCityPicker() {
        new AlertDialog.Builder(this)
                .setTitle("Select Your City")
                .setItems(CatalogRepository.CITIES, (d, which) -> {
                    cityIdx = which;
                    tvCity.setText(CatalogRepository.CITIES[cityIdx] + " ▾");
                })
                .show();
    }

    private void openDetail(MovieItem m) {
        Intent i = new Intent(this, DetailActivity.class);
        i.putExtra("movie", m);
        i.putExtra("city", CatalogRepository.CITIES[cityIdx]);
        startActivity(i);
    }
}
