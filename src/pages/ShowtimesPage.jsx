import React, { useMemo, useState } from 'react';
import { ArrowLeft, Heart, Smartphone, UtensilsCrossed, Info } from 'lucide-react';
import { generateDates, getVenuesForCity, getShowtimesForVenue } from '../data/venues';
import { formatCurrency } from '../utils/storage';

export default function ShowtimesPage({
  movie,
  cityId,
  cityName,
  favorites,
  onToggleFavorite,
  onBack,
  onPickShowtime,
}) {
  const dates = useMemo(() => generateDates(7), []);
  const [selectedDateKey, setSelectedDateKey] = useState(dates[0].key);
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [slotFilter, setSlotFilter] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState(9999);

  const selectedDate = dates.find((d) => d.key === selectedDateKey) || dates[0];
  const venues = useMemo(() => getVenuesForCity(cityId), [cityId]);

  const venueRows = useMemo(() => {
    return venues
      .map((venue) => {
        const shows = getShowtimesForVenue(movie, venue, selectedDateKey).filter((s) => {
          if (formatFilter !== 'ALL' && s.format !== formatFilter) return false;
          if (slotFilter !== 'ALL' && s.slot !== slotFilter) return false;
          if (s.tiers.classic > maxPrice) return false;
          return true;
        });
        return { venue, shows };
      })
      .filter((row) => row.shows.length > 0);
  }, [venues, movie, selectedDateKey, formatFilter, slotFilter, maxPrice]);

  return (
    <main>
      <section className="showtimes-top">
        <div className="container">
          <button
            type="button"
            onClick={onBack}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#cbd5e1', fontSize: 13, marginBottom: 10 }}
          >
            <ArrowLeft size={15} /> Back to movie
          </button>

          <div className="showtimes-title-row">
            <h1>
              {movie.title} — {movie.languages[0]}
            </h1>
          </div>

          <div className="showtimes-sub-pills">
            <span className="cert-pill">{movie.cert}</span>
            {movie.genres.map((g) => (
              <span key={g} className="genre-outline-pill">
                {g}
              </span>
            ))}
            <span style={{ color: '#cbd5e1', fontSize: 12.5, marginLeft: 4 }}>
              • {cityName}
            </span>
          </div>
        </div>
      </section>

      <div className="date-filter-bar">
        <div className="container">
          <div className="date-filter-inner">
            <div className="date-strip hide-scrollbar">
              {dates.map((d) => (
                <button
                  type="button"
                  key={d.key}
                  className={`date-chip ${d.key === selectedDateKey ? 'active' : ''}`}
                  onClick={() => setSelectedDateKey(d.key)}
                >
                  <span>{d.day}</span>
                  <strong>{d.date}</strong>
                  <span>{d.month}</span>
                </button>
              ))}
            </div>

            <div className="showtime-filters">
              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                aria-label="Filter by format"
              >
                <option value="ALL">All Formats</option>
                {movie.formats.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>

              <select
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value)}
                aria-label="Filter by show timing"
              >
                <option value="ALL">All Timings</option>
                <option value="Morning">Morning (before 12 PM)</option>
                <option value="Afternoon">Afternoon (12 – 5 PM)</option>
                <option value="Evening">Evening (5 – 8 PM)</option>
                <option value="Night">Night (after 8 PM)</option>
              </select>

              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Filter by price range"
              >
                <option value={9999}>All Prices</option>
                <option value={200}>Classic up to ₹200</option>
                <option value={300}>Classic up to ₹300</option>
                <option value={400}>Classic up to ₹400</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <section className="venues-wrap">
        <div className="container">
          <div className="venue-legend">
            <span>
              <i className="legend-dot" style={{ background: '#1ea83c' }} />
              Available
            </span>
            <span>
              <i className="legend-dot" style={{ background: '#ff6b00' }} />
              Fast Filling
            </span>
            <span>SUB: Subtitles</span>
          </div>

          {venueRows.length > 0 ? (
            venueRows.map(({ venue, shows }) => {
              const isFav = favorites.includes(venue.id);
              return (
                <article key={venue.id} className="venue-card">
                  <div>
                    <div className="venue-header">
                      <button
                        type="button"
                        className={`venue-fav-btn ${isFav ? 'active' : ''}`}
                        onClick={() => onToggleFavorite(venue.id)}
                        aria-label="Favorite cinema"
                      >
                        <Heart size={16} fill={isFav ? '#f84464' : 'none'} />
                      </button>
                      <div>
                        <div className="venue-name">{venue.name}</div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{venue.area}</div>
                      </div>
                    </div>

                    <div className="venue-amenities">
                      <span className="amenity-mticket">
                        <Smartphone size={14} /> M-Ticket
                      </span>
                      <span className="amenity-fnb">
                        <UtensilsCrossed size={14} /> Food &amp; Beverage
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="showtime-grid">
                      {shows.map((st) => (
                        <button
                          type="button"
                          key={st.id}
                          className={`showtime-pill ${st.status === 'filling' ? 'filling' : ''}`}
                          onClick={() => onPickShowtime({ venue, showtime: st, date: selectedDate })}
                        >
                          <div className="showtime-tooltip">
                            <span>Classic <b>{formatCurrency(st.tiers.classic)}</b></span>
                            <span>Prime <b>{formatCurrency(st.tiers.prime)}</b></span>
                            <span>Recliner <b>{formatCurrency(st.tiers.recliner)}</b></span>
                          </div>
                          <strong>{st.time}</strong>
                          <small>{st.format}{st.sub ? ' • SUB' : ''}</small>
                        </button>
                      ))}
                    </div>

                    <div className="venue-cancel-note">
                      <Info size={13} />
                      {venue.cancelable
                        ? 'Cancellation available up to 20 mins before showtime'
                        : 'Non-cancellable show at this cinema'}
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="empty-state" style={{ borderRadius: '0 0 6px 6px' }}>
              <h3>No matching showtimes</h3>
              <p>Try adjusting the format, show timing, or price range filter.</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setFormatFilter('ALL');
                  setSlotFilter('ALL');
                  setMaxPrice(9999);
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
