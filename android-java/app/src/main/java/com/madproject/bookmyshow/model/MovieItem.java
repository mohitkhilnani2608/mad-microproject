package com.madproject.bookmyshow.model;

import java.io.Serializable;

public class MovieItem implements Serializable {
    public final String id;
    public final String category;
    public final String title;
    public final String cert;
    public final String duration;
    public final double rating;
    public final String votes;
    public final String languages;
    public final String genres;
    public final String formats;
    public final String artVariant;
    public final boolean premiere;
    public final int priceFrom;
    public final String synopsis;

    public MovieItem(String id, String category, String title, String cert, String duration,
                     double rating, String votes, String languages, String genres, String formats,
                     String artVariant, boolean premiere, int priceFrom, String synopsis) {
        this.id = id;
        this.category = category;
        this.title = title;
        this.cert = cert;
        this.duration = duration;
        this.rating = rating;
        this.votes = votes;
        this.languages = languages;
        this.genres = genres;
        this.formats = formats;
        this.artVariant = artVariant;
        this.premiere = premiere;
        this.priceFrom = priceFrom;
        this.synopsis = synopsis;
    }
}
