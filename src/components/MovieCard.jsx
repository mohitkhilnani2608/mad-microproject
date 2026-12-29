import React from 'react';
import { Star } from 'lucide-react';
import { PosterArt } from './Artwork';
import { formatCurrency } from '../utils/storage';

export default function MovieCard({ item, onSelect, dark = false }) {
  return (
    <button
      type="button"
      className={`movie-card ${dark ? 'dark' : ''}`}
      onClick={() => onSelect(item.id)}
    >
      <div className="movie-poster-frame">
        <PosterArt variant={item.artVariant} title={item.title} />

        {item.badge && (
          <span
            className={`movie-poster-badge badge ${
              item.premiere ? 'badge-premiere' : 'badge-new'
            }`}
          >
            {item.badge}
          </span>
        )}

        <div className="movie-rating-bar">
          <Star size={14} fill="#f59e0b" color="#f59e0b" />
          <span>IMDb {item.rating.toFixed(1)}/10</span>
          <span className="votes">{item.status === 'upcoming' ? `${item.interested} Interested` : item.votes}</span>
        </div>
      </div>

      <div className="movie-card-body">
        <div className="movie-card-title">{item.title}</div>
        <div className="movie-card-meta">
          {item.status === 'upcoming'
            ? `Releases ${item.releaseDate}`
            : item.category === 'movies'
            ? item.genres.join('/')
            : item.venueName || item.languages.join(', ')}
        </div>
        {item.matchScore > 0 && (
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1ea83c', marginTop: 3 }}>
            {item.matchScore}% Genre Match
          </div>
        )}
        {item.priceFrom && (
          <div className="movie-card-price">{formatCurrency(item.priceFrom)} onwards</div>
        )}
        {item.rentPrice && (
          <div className="movie-card-price" style={{ color: '#fbbf24' }}>
            Rent {formatCurrency(item.rentPrice)}
          </div>
        )}
      </div>
    </button>
  );
}
