package com.madproject.bookmyshow.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.madproject.bookmyshow.R;
import com.madproject.bookmyshow.model.MovieItem;

import java.util.Locale;

public class DetailActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_detail);

        MovieItem movie = (MovieItem) getIntent().getSerializableExtra("movie");
        String city = getIntent().getStringExtra("city");
        if (movie == null) {
            finish();
            return;
        }

        PosterArtView poster = findViewById(R.id.detailPoster);
        poster.setVariant(movie.artVariant);

        ((TextView) findViewById(R.id.tvDetailTitle)).setText(movie.title);
        ((TextView) findViewById(R.id.tvDetailRating)).setText(
                String.format(Locale.US, "★ %.1f/10 (%s Votes)", movie.rating, movie.votes));
        ((TextView) findViewById(R.id.tvDetailTags)).setText(
                movie.formats + "  •  " + movie.languages + "  •  " + movie.duration + "  •  " + movie.cert);
        ((TextView) findViewById(R.id.tvDetailSynopsis)).setText(movie.synopsis);

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        Button btnBook = findViewById(R.id.btnBookTickets);
        btnBook.setText(movie.premiere ? "Rent for ₹" + movie.priceFrom : "Book Tickets");
        btnBook.setOnClickListener(v -> {
            Intent i = new Intent(this, ShowtimesActivity.class);
            i.putExtra("movie", movie);
            i.putExtra("city", city == null ? "Mumbai" : city);
            startActivity(i);
        });
    }
}
