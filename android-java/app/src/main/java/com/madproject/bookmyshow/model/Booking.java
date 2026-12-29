package com.madproject.bookmyshow.model;

import java.io.Serializable;

public class Booking implements Serializable {
    public final String bookingId;
    public final String userId;
    public final String title;
    public final String venueName;
    public final String dateLabel;
    public final String seats;
    public final int totalPaid;
    public final String status;
    public final String createdAt;

    public Booking(String bookingId, String userId, String title, String venueName,
                   String dateLabel, String seats, int totalPaid, String status, String createdAt) {
        this.bookingId = bookingId;
        this.userId = userId;
        this.title = title;
        this.venueName = venueName;
        this.dateLabel = dateLabel;
        this.seats = seats;
        this.totalPaid = totalPaid;
        this.status = status;
        this.createdAt = createdAt;
    }
}
