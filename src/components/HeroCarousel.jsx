import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { HERO_BANNERS } from '../data/catalog';
import { BannerArt } from './Artwork';

export default function HeroCarousel({ onSelectBanner }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () => setIndex((i) => (i - 1 + HERO_BANNERS.length) % HERO_BANNERS.length);
  const next = () => setIndex((i) => (i + 1) % HERO_BANNERS.length);

  return (
    <section className="hero-band" aria-label="Featured Promotions">
      <div className="container">
        <div
          className="hero-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="hero-track" style={{ transform: `translateX(-${index * 100}%)` }}>
            {HERO_BANNERS.map((banner) => (
              <div className="hero-slide" key={banner.id}>
                <div className="hero-slide-art">
                  <BannerArt variant={banner.artVariant} />
                </div>
                <div className="hero-slide-scrim" />
                <div className="hero-slide-content">
                  <span className="hero-kicker">
                    <Sparkles size={12} />
                    {banner.kicker}
                  </span>
                  <h1>{banner.title}</h1>
                  <p>{banner.subtitle}</p>
                  <div>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => onSelectBanner(banner.targetId)}
                    >
                      {banner.cta}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button type="button" className="hero-nav-btn" onClick={prev} aria-label="Previous slide">
            <ChevronLeft size={22} />
          </button>
          <button type="button" className="hero-nav-btn next" onClick={next} aria-label="Next slide">
            <ChevronRight size={22} />
          </button>

          <div className="hero-dots" role="tablist" aria-label="Slide selector">
            {HERO_BANNERS.map((b, i) => (
              <button
                type="button"
                key={b.id}
                className={`hero-dot ${i === index ? 'active' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
