package com.madproject.bookmyshow.ui;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.util.AttributeSet;
import android.view.View;

/**
 * Custom Canvas cinematic poster renderer (works 100% offline with zero broken image URLs).
 */
public class PosterArtView extends View {
    private String variant = "eclipse";
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);

    public PosterArtView(Context context) {
        super(context);
    }

    public PosterArtView(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    public void setVariant(String variant) {
        this.variant = variant == null ? "eclipse" : variant;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas c) {
        super.onDraw(c);
        float w = getWidth();
        float h = getHeight();
        if (w <= 0 || h <= 0) return;

        int c1 = Color.parseColor("#070B1A");
        int c2 = Color.parseColor("#1E293B");
        String label = "MOVIE";

        switch (variant) {
            case "eclipse":
                c1 = Color.parseColor("#070B1A");
                c2 = Color.parseColor("#26132C");
                label = "ECLIPSE";
                break;
            case "rakshak":
                c1 = Color.parseColor("#0F172A");
                c2 = Color.parseColor("#7F1D1D");
                label = "RAKSHAK";
                break;
            case "monsoon":
                c1 = Color.parseColor("#BE185D");
                c2 = Color.parseColor("#FB923C");
                label = "MONSOON";
                break;
            case "harbor":
                c1 = Color.parseColor("#082F49");
                c2 = Color.parseColor("#020617");
                label = "HARBOR";
                break;
            case "vayu":
                c1 = Color.parseColor("#0284C7");
                c2 = Color.parseColor("#065F46");
                label = "VAYU";
                break;
            case "concert":
                c1 = Color.parseColor("#4C1D95");
                c2 = Color.parseColor("#BE185D");
                label = "LIVE";
                break;
            case "comedy":
                c1 = Color.parseColor("#7C2D12");
                c2 = Color.parseColor("#EA580C");
                label = "STAND-UP";
                break;
            case "cricket":
                c1 = Color.parseColor("#1E3A8A");
                c2 = Color.parseColor("#065F46");
                label = "T20 CLASH";
                break;
            case "jazz":
                c1 = Color.parseColor("#1E1B4B");
                c2 = Color.parseColor("#581C87");
                label = "JAZZ NOIR";
                break;
            default:
                c1 = Color.parseColor("#0E7490");
                c2 = Color.parseColor("#0F172A");
                label = "PREMIERE";
                break;
        }

        paint.setShader(new LinearGradient(0, 0, w, h, c1, c2, Shader.TileMode.CLAMP));
        c.drawRect(0, 0, w, h, paint);
        paint.setShader(null);

        // Atmospheric glowing orb / eclipse ring
        paint.setColor(Color.argb(75, 253, 230, 138));
        c.drawCircle(w * 0.52f, h * 0.36f, Math.min(w, h) * 0.34f, paint);

        if ("eclipse".equals(variant)) {
            paint.setColor(Color.parseColor("#090D1A"));
            c.drawCircle(w * 0.52f, h * 0.36f, Math.min(w, h) * 0.19f, paint);
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(6f);
            paint.setColor(Color.parseColor("#FBBF24"));
            c.drawOval(new RectF(w * 0.12f, h * 0.31f, w * 0.92f, h * 0.42f), paint);
            paint.setStyle(Paint.Style.FILL);
        } else if ("rakshak".equals(variant)) {
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(6f);
            paint.setColor(Color.parseColor("#F84464"));
            Path arc = new Path();
            arc.moveTo(0, h * 0.65f);
            arc.quadTo(w * 0.5f, h * 0.4f, w, h * 0.65f);
            c.drawPath(arc, paint);
            paint.setStyle(Paint.Style.FILL);
        } else {
            paint.setColor(Color.argb(40, 255, 255, 255));
            c.drawCircle(w * 0.25f, h * 0.22f, Math.min(w, h) * 0.14f, paint);
        }

        // Mountain/horizon silhouette
        paint.setColor(Color.argb(140, 9, 13, 22));
        Path p = new Path();
        p.moveTo(0, h * 0.72f);
        p.lineTo(w * 0.32f, h * 0.58f);
        p.lineTo(w * 0.66f, h * 0.68f);
        p.lineTo(w, h * 0.56f);
        p.lineTo(w, h);
        p.lineTo(0, h);
        p.close();
        c.drawPath(p, paint);

        // Clean title watermark
        paint.setColor(Color.argb(220, 255, 255, 255));
        paint.setTextAlign(Paint.Align.CENTER);
        paint.setFakeBoldText(true);
        paint.setTextSize(Math.max(18f, w * 0.11f));
        c.drawText(label, w * 0.5f, h * 0.76f, paint);
    }
}
