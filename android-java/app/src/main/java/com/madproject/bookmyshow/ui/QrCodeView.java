package com.madproject.bookmyshow.ui;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.util.AttributeSet;
import android.view.View;

/**
 * Deterministic crisp Canvas QR matrix view for confirmed e-tickets.
 */
public class QrCodeView extends View {
    private String value = "BMS1234567";
    private final Paint paint = new Paint();

    public QrCodeView(Context context) {
        super(context);
    }

    public QrCodeView(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    public void setValue(String value) {
        this.value = value == null ? "BMS000000" : value;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas c) {
        super.onDraw(c);
        int size = Math.min(getWidth(), getHeight());
        int cells = 21;
        float cell = size / (float) cells;

        paint.setColor(Color.WHITE);
        c.drawRect(0, 0, size, size, paint);
        paint.setColor(Color.parseColor("#111827"));

        drawFinder(c, 0, 0, cell);
        drawFinder(c, cells - 7, 0, cell);
        drawFinder(c, 0, cells - 7, cell);

        int hash = 5381;
        for (int i = 0; i < value.length(); i++) {
            hash = ((hash << 5) + hash) + value.charAt(i);
        }

        for (int r = 0; r < cells; r++) {
            for (int col = 0; col < cells; col++) {
                boolean finder = (r < 7 && col < 7) || (r < 7 && col >= cells - 7) || (r >= cells - 7 && col < 7);
                if (finder) continue;
                int bit = Math.abs((hash ^ (r * 37 + col * 17)) * 0x9E3779B1) % 100;
                if (bit > 46) {
                    c.drawRect(col * cell, r * cell, (col + 1) * cell + 0.5f, (r + 1) * cell + 0.5f, paint);
                }
            }
        }
    }

    private void drawFinder(Canvas c, int ox, int oy, float cell) {
        paint.setColor(Color.parseColor("#111827"));
        c.drawRect(ox * cell, oy * cell, (ox + 7) * cell, (oy + 7) * cell, paint);
        paint.setColor(Color.WHITE);
        c.drawRect((ox + 1) * cell, (oy + 1) * cell, (ox + 6) * cell, (oy + 6) * cell, paint);
        paint.setColor(Color.parseColor("#111827"));
        c.drawRect((ox + 2) * cell, (oy + 2) * cell, (ox + 5) * cell, (oy + 5) * cell, paint);
    }
}
