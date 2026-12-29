import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Play,
  Mic,
  Music,
  Theater,
  Trophy,
  Palette,
  Film,
  Sparkles,
  Flame,
  CalendarClock,
} from 'lucide-react';
import { CATALOG, LIVE_EVENT_TILES } from '../data/catalog';
import { storage } from '../utils/storage';
import HeroCarousel from '../components/HeroCarousel';
import CarouselRow from '../components/CarouselRow';
import MovieCard from '../components/MovieCard';
import AdBanner from '../components/AdBanner';

const TILE_ICONS = {
  MIC: Mic,
  MUSIC: Music,
  MASK: Theater,
  TROPHY: Trophy,
  ART: Palette,
  PLAY: Film,
};

const ALL_GENRES = [
  'Sci-Fi',
  'Action',
  'Thriller',
  'Drama',
  'Romance',
  'Comedy',
  'Mystery',
  'Animation',
  'Horror',
  'Sports',
];

export default function HomePage({ cityName, onSelectItem, onNavigate, onNotify }) {
  const [likedGenres, setLikedGenres] = useState(() => storage.getLikedGenres());

  const toggleGenre = (genre) => {
    const next = likedGenres.includes(genre)
      ? likedGenres.filter((g) => g !== genre)
      : [...likedGenres, genre];
    setLikedGenres(next);
    storage.saveLikedGenres(next);
  };

  const nowShowing = useMemo(
    () => CATALOG.filter((i) => i.category === 'movies' && i.status !== 'upcoming'),
    []
  );
  const upcomingMovies = useMemo(
    () => CATALOG.filter((i) => i.category === 'movies' && i.status === 'upcoming'),
    []
  );
  const premieres = useMemo(() => CATALOG.filter((i) => i.premiere), []);
  const eventsAndMore = useMemo(
    () => CATALOG.filter((i) => ['events', 'plays', 'sports', 'activities'].includes(i.category)),
    []
  );

  // Personalized Genre Recommendation Engine (ranks by genre overlap + IMDb rating)
  const recommendedForYou = useMemo(() => {
    return CATALOG.filter((i) => i.category === 'movies')
      .map((item) => {
        const matches = likedGenres.length
          ? item.genres.filter((g) => likedGenres.includes(g)).length
          : 0;
        const ratio = likedGenres.length ? matches / Math.max(1, item.genres.length) : 0;
        const matchScore =
          matches > 0 ? Math.min(99, Math.round(58 + ratio * 30 + item.rating * 1.2)) : 0;
        return { ...item, matchScore, _matches: matches };
      })
      .sort((a, b) => b._matches - a._matches || b.rating - a.rating)
      .slice(0, 6);
  }, [likedGenres]);

  return (
    <main>
      <HeroCarousel onSelectBanner={onSelectItem} />

      {/* Personalized Genre-Based Recommendations */}
      <section className="home-section">
        <div className="container">
          <div className="section-header" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h2 className="section-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={21} color="#f84464" />
                Picked For You — SHOWFLEX AI Taste Match
              </h2>
              <p className="section-subtitle">
                Choose the genres you love to personalize your movie recommendations live
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
            {ALL_GENRES.map((genre) => {
              const active = likedGenres.includes(genre);
              return (
                <button
                  type="button"
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={`filter-pill ${active ? 'active' : ''}`}
                  style={{ borderRadius: 999, padding: '6px 14px', fontWeight: 600 }}
                >
                  {active ? '♥ ' : '+ '}
                  {genre}
                </button>
              );
            })}
          </div>

          <CarouselRow>
            {recommendedForYou.map((item) => (
              <MovieCard key={`rec-${item.id}`} item={item} onSelect={onSelectItem} />
            ))}
          </CarouselRow>
        </div>
      </section>

      {/* Trending Movies */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Flame size={21} color="#f84464" />
                Trending Now in {cityName}
              </h2>
              <p className="section-subtitle">Top IMDb-rated movies currently playing in cinemas</p>
            </div>
            <button
              type="button"
              className="section-see-all"
              onClick={() => onNavigate('movies')}
            >
              See All <ChevronRight size={16} />
            </button>
          </div>

          <CarouselRow>
            {nowShowing.map((item) => (
              <MovieCard key={item.id} item={item} onSelect={onSelectItem} />
            ))}
          </CarouselRow>
        </div>
      </section>

      {/* Upcoming Movies */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <CalendarClock size={21} color="#2563eb" />
                Upcoming Releases
              </h2>
              <p className="section-subtitle">Watch trailers, check cast &amp; mark interested</p>
            </div>
            <button
              type="button"
              className="section-see-all"
              onClick={() => onNavigate('movies')}
            >
              Explore All <ChevronRight size={16} />
            </button>
          </div>

          <CarouselRow>
            {upcomingMovies.map((item) => (
              <MovieCard key={item.id} item={item} onSelect={onSelectItem} />
            ))}
          </CarouselRow>
        </div>
      </section>

      {/* Sponsored Native Ad Integration */}
      <AdBanner placement="home-feed" onNotify={onNotify} />

      {/* Stream Promo Banner */}
      <div className="container">
        <div className="stream-promo">
          <div className="stream-promo-left">
            <div className="stream-badge-icon">
              <Play size={22} fill="#fff" color="#fff" />
            </div>
            <div>
              <h3>SHOWFLEX STREAM</h3>
              <p>Endless Entertainment Anytime. Anywhere! Rent 4K HDR premieres instantly.</p>
            </div>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ background: '#fff', color: '#1f2533' }}
            onClick={() => onNavigate('stream')}
          >
            Explore Stream
          </button>
        </div>
      </div>

      {/* Best of Live Events */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">The Best Of Live Events</h2>
          </div>

          <div className="live-tiles-grid">
            {LIVE_EVENT_TILES.map((tile) => {
              const Icon = TILE_ICONS[tile.emoji] || Music;
              return (
                <button
                  type="button"
                  key={tile.id}
                  className="live-tile"
                  style={{ background: tile.bg }}
                  onClick={() => onNavigate(tile.category)}
                >
                  <div className="live-tile-icon">
                    <Icon size={22} />
                  </div>
                  <div>
                    <strong>{tile.label}</strong>
                    <span>{tile.count}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* PREMIERE dark navy band */}
      <section className="premiere-band">
        <div className="container">
          <div className="premiere-header">
            <div className="premiere-brand">
              <div className="premiere-play-circle">
                <Play size={22} fill="#fff" color="#fff" style={{ marginLeft: 2 }} />
              </div>
              <div>
                <h2>PREMIERE</h2>
                <p>Brand new releases every Friday — watch on SHOWFLEX Stream</p>
              </div>
            </div>
            <button
              type="button"
              className="section-see-all"
              style={{ color: '#fda4af' }}
              onClick={() => onNavigate('stream')}
            >
              See All <ChevronRight size={16} />
            </button>
          </div>

          <CarouselRow>
            {premieres.map((item) => (
              <MovieCard key={item.id} item={item} onSelect={onSelectItem} dark />
            ))}
          </CarouselRow>
        </div>
      </section>

      {/* Live Events, Plays & Sports */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Events, Plays &amp; Sports Near You</h2>
              <p className="section-subtitle">Curated concerts, stand-up specials, theatre &amp; matches in {cityName}</p>
            </div>
            <button
              type="button"
              className="section-see-all"
              onClick={() => onNavigate('events')}
            >
              See All <ChevronRight size={16} />
            </button>
          </div>

          <CarouselRow>
            {eventsAndMore.map((item) => (
              <MovieCard key={item.id} item={item} onSelect={onSelectItem} />
            ))}
          </CarouselRow>
        </div>
      </section>
    </main>
  );
}
