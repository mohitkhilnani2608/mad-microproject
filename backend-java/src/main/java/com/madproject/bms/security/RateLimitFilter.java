package com.madproject.bms.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private final Map<String, long[]> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        // Block any .map source map requests
        if (req.getRequestURI().endsWith(".map")) {
            res.setStatus(404);
            return;
        }

        boolean isAuth = req.getRequestURI().startsWith("/api/auth/");
        int max = isAuth ? 25 : 240;
        String key = (isAuth ? "auth:" : "gen:") + req.getRemoteAddr();
        long now = System.currentTimeMillis();
        long windowMs = 60_000L * 5;

        long[] entry = buckets.compute(key, (k, v) -> {
            if (v == null || now - v[1] > windowMs) return new long[]{1, now};
            v[0] += 1;
            return v;
        });

        if (entry[0] > max) {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write("{\"error\":\"Rate limit exceeded. Try again later.\"}");
            return;
        }
        chain.doFilter(req, res);
    }
}
