package com.madproject.bookmyshow.model;

public class SnackItem {
    public final String id;
    public final String name;
    public final String desc;
    public final int price;
    public int qty = 0;

    public SnackItem(String id, String name, String desc, int price) {
        this.id = id;
        this.name = name;
        this.desc = desc;
        this.price = price;
    }
}
