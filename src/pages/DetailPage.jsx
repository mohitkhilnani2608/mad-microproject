import React, { useState } from 'react';
import {
  Star,
  Play,
  Share2,
  ArrowLeft,
  Calendar,
  MapPin,
  ThumbsUp,
  Ticket,
} from 'lucide-react';
import { CATALOG } from '../data/catalog';
import { PosterArt } from '../components/Artwork';
import TrailerModal from '../components/TrailerModal';
import MovieCard from '../components/MovieCard';
import { formatCurrency } from '../utils/storage';

export default function DetailPage({
  item,
  cityName,
  user,
  userRating,
  userReviews = [],
  onRate,
  onAddReview,
  onBack,
  onSelectItem,
  onBookMovie,
  onBookEventTier,
  onRentStream,
  onNotify,
}) {
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [ratingModal, setRatingModal] = useState(false);
  const [hoverStar, setHoverStar] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewStars, setReviewStars] = useState(userRating || 8);
  const [selectedTier, setSelectedTier] = useState(item.tiers?.[0]?.id || null);
  const [tierQty, setTierQty] = useState(2);

  const isMovie = item.category === 'movies';
  const isStream = item.category === 'stream';
  const isTicketedEvent = ['events', 'plays', 'sports', 'activities'].includes(item.category);

  const allReviews = [...userReviews, ...(item.reviews || [])];
  const related = CATALOG.filter((i) => i.id !== item.id && i.category === item.category).slice(0, 4);

  const handlePrimaryBook = () => {
    if (isMovie) {
      onBookMovie(item);
    } else if (isStream) {
      onRentStream(item);
    } else if (isTicketedEvent) {
      const tier = item.tiers.find((t) => t.id === selectedTier) || item.tiers[0];
      onBookEventTier(item, tier, tierQty);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onNotify(`Link for "${item.title}" copied to clipboard!`);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    onAddReview(item.id, {
      id: `ur-${Date.now()}`,
      author: user?.name || 'Guest Cinephile',
      rating: reviewStars,
      tag: reviewStars >= 8 ? '#MustWatch' : '#WorthAWatch',
      text: reviewText.trim(),
      date: 'Just now',
      likes: 1,
    });
    setReviewText('');
    onNotify('Thanks! Your review is now live.');
  };

  return (
    <main>
      {/* Hero Banner */}
      <section className="detail-hero">
        <div className="detail-hero-bg">
          <PosterArt variant={item.artVariant} title={item.title} />
        </div>
        <div className="detail-hero-scrim" />

        <div className="container">
          <button
            type="button"
            onClick={onBack}
            style={{
              position: 'relative',
              zIndex: 3,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#cbd5e1',
              fontSize: 13,
              marginBottom: 18,
            }}
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div className="detail-hero-inner">
            <div className="detail-poster-card">
              <div className="detail-poster-art">
                <PosterArt variant={item.artVariant} title={item.title} />
                {(isMovie || isStream) && (
                  <button
                    type="button"
                    className="detail-trailer-overlay"
                    onClick={() => setTrailerOpen(true)}
                  >
                    <Play size={14} fill="#fff" /> Trailers
                  </button>
                )}
              </div>
              <div className="detail-poster-footer">
                {isMovie
                  ? 'In cinemas'
                  : isStream
                  ? 'Streaming in 4K UHD'
                  : `Live in ${cityName}`}
              </div>
            </div>

            <div className="detail-info">
              <h1>{item.title}</h1>
              <p className="detail-tagline">{item.tagline}</p>

              <div className="detail-rating-box">
                <div className="detail-rating-left">
                  <Star size={24} fill="#f59e0b" color="#f59e0b" />
                  <span className="detail-rating-score">IMDb {item.rating.toFixed(1)}/10</span>
                  <span className="detail-rating-votes">({item.votes} {item.status === 'upcoming' ? 'Interested' : 'Votes'})</span>
                </div>
                <button
                  type="button"
                  className="rate-now-btn"
                  onClick={() => setRatingModal(true)}
                >
                  {userRating ? `Rated ${userRating}/10` : 'Rate now'}
                </button>
              </div>

              <div className="detail-tags-row">
                {item.formats.map((f) => (
                  <span key={f} className="detail-tag">
                    {f}
                  </span>
                ))}
                {item.languages.map((l) => (
                  <span key={l} className="detail-tag">
                    {l}
                  </span>
                ))}
              </div>

              <div className="detail-meta-line">
                {item.duration} • {item.genres.join(', ')} • {item.cert} • {item.releaseDate}
              </div>

              <div className="detail-cta-row">
                <button
                  type="button"
                  className="btn-primary detail-book-btn"
                  onClick={handlePrimaryBook}
                >
                  <Ticket size={18} />
                  {isMovie
                    ? 'Book tickets'
                    : isStream
                    ? `Rent for ${formatCurrency(item.rentPrice)}`
                    : `Book Passes (${formatCurrency(
                        (item.tiers.find((t) => t.id === selectedTier)?.price || item.priceFrom) * tierQty
                      )})`}
                </button>

                <button type="button" className="detail-share-btn" onClick={handleShare}>
                  <Share2 size={16} /> Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body Content */}
      <div className="detail-body">
        <div className="container">
          {/* Event Pass Picker (for non-movie ticketed events) */}
          {isTicketedEvent && item.tiers && (
            <div className="detail-block">
              <h2>Select Ticket Tier</h2>
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14, color: '#4b5563', fontSize: 13.5 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={15} color="#f84464" /> {item.releaseDate}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} color="#f84464" /> {item.venueName}, {cityName}
                </span>
              </div>

              <div className="event-tiers-grid">
                {item.tiers.map((tier) => (
                  <button
                    type="button"
                    key={tier.id}
                    className={`tier-card ${selectedTier === tier.id ? 'selected' : ''}`}
                    onClick={() => setSelectedTier(tier.id)}
                  >
                    <strong>{tier.name}</strong>
                    <p>{tier.desc}</p>
                    <span className="tier-price">{formatCurrency(tier.price)}</span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 18, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Quantity:</span>
                <div className="qty-stepper" style={{ padding: '3px 0' }}>
                  <button type="button" onClick={() => setTierQty((q) => Math.max(1, q - 1))}>−</button>
                  <span>{tierQty}</span>
                  <button type="button" onClick={() => setTierQty((q) => Math.min(8, q + 1))}>+</button>
                </div>
                <button type="button" className="btn-primary" onClick={handlePrimaryBook}>
                  Proceed to Checkout
                </button>
              </div>
            </div>
          )}

          {/* About */}
          <div className="detail-block">
            <h2>About the {isMovie || isStream ? 'movie' : 'experience'}</h2>
            <p className="detail-synopsis">{item.synopsis}</p>
          </div>

          {/* Cast */}
          {item.cast && item.cast.length > 0 && (
            <div className="detail-block">
              <h2>Cast &amp; Artists</h2>
              <div className="cast-row hide-scrollbar">
                {item.cast.map((person) => (
                  <div key={person.name} className="cast-item">
                    <div className="cast-avatar" style={{ background: person.color }}>
                      {person.initials}
                    </div>
                    <strong>{person.name}</strong>
                    <span>{person.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Crew */}
          {item.crew && item.crew.length > 0 && (
            <div className="detail-block">
              <h2>Crew</h2>
              <div className="cast-row hide-scrollbar">
                {item.crew.map((person) => (
                  <div key={person.name} className="cast-item">
                    <div className="cast-avatar" style={{ background: person.color }}>
                      {person.initials}
                    </div>
                    <strong>{person.name}</strong>
                    <span>{person.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="detail-block">
            <h2>Top Reviews ({allReviews.length})</h2>
            {allReviews.length > 0 && (
              <div className="reviews-grid">
                {allReviews.map((rev) => (
                  <article key={rev.id} className="review-card">
                    <div className="review-card-head">
                      <div className="review-author">
                        <span className="review-avatar">{rev.author.slice(0, 1).toUpperCase()}</span>
                        <div>
                          <strong style={{ fontSize: 13.5, display: 'block' }}>{rev.author}</strong>
                          <small style={{ color: '#9ca3af' }}>{rev.date}</small>
                        </div>
                      </div>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 14 }}>
                        <Star size={14} fill="#f84464" color="#f84464" /> {rev.rating}/10
                      </span>
                    </div>
                    <div className="review-tag">{rev.tag}</div>
                    <p className="review-text">{rev.text}</p>
                    <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#6b7280' }}>
                      <ThumbsUp size={13} /> {rev.likes} helpful
                    </div>
                  </article>
                ))}
              </div>
            )}

            <form className="review-form" onSubmit={handleReviewSubmit}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <strong style={{ fontSize: 14.5 }}>Add your review</strong>
                <div className="star-picker">
                  {[2, 4, 6, 8, 10].map((score) => (
                    <button
                      type="button"
                      key={score}
                      onClick={() => setReviewStars(score)}
                      style={{ color: score <= reviewStars ? '#f84464' : '#cbd5e1', display: 'flex' }}
                      aria-label={`Rate ${score} out of 10`}
                    >
                      <Star size={18} fill={score <= reviewStars ? '#f84464' : 'none'} />
                    </button>
                  ))}
                  <span style={{ fontSize: 12.5, fontWeight: 700, marginLeft: 6 }}>{reviewStars}/10</span>
                </div>
              </div>
              <textarea
                placeholder={`Share what you liked about ${item.title}...`}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              <button type="submit" className="btn-primary" disabled={!reviewText.trim()}>
                Post Review
              </button>
            </form>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="detail-block" style={{ maxWidth: '100%' }}>
              <h2>You might also like</h2>
              <div className="catalog-grid">
                {related.map((rel) => (
                  <MovieCard key={rel.id} item={rel} onSelect={onSelectItem} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {trailerOpen && (
        <TrailerModal
          item={item}
          onClose={() => setTrailerOpen(false)}
          onBook={handlePrimaryBook}
        />
      )}

      {ratingModal && (
        <div className="modal-backdrop" onClick={() => setRatingModal(false)}>
          <div className="modal-card" style={{ maxWidth: 380, padding: 26, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Rate {item.title}</h3>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 18 }}>Tap a score from 1 to 10</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
              {Array.from({ length: 10 }, (_, idx) => idx + 1).map((n) => (
                <button
                  type="button"
                  key={n}
                  onMouseEnter={() => setHoverStar(n)}
                  onMouseLeave={() => setHoverStar(0)}
                  onClick={() => {
                    onRate(item.id, n);
                    setReviewStars(n);
                    setRatingModal(false);
                    onNotify(`You rated ${item.title} ${n}/10!`);
                  }}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: '1px solid #e5e7eb',
                    background: n <= (hoverStar || userRating || 0) ? '#f84464' : '#fff',
                    color: n <= (hoverStar || userRating || 0) ? '#fff' : '#374151',
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button type="button" className="btn-ghost" onClick={() => setRatingModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
