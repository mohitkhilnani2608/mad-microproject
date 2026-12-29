import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Film, Search } from 'lucide-react';
import { CATALOG } from '../data/catalog';
import MovieCard from '../components/MovieCard';

const CATEGORY_TITLES = {
  movies: 'Discover Movies in',
  stream: 'SHOWFLEX Stream Premieres',
  events: 'Live Events in',
  plays: 'Theatre Plays in',
  sports: 'Sports Matches in',
  activities: 'Activities & Workshops in',
};

const RATING_OPTIONS = [
  { label: 'All Ratings', min: 0 },
  { label: '7.0+', min: 7 },
  { label: '8.0+', min: 8 },
  { label: '8.5+', min: 8.5 },
  { label: '9.0+', min: 9 },
];

export default function CatalogPage({ category, cityName, onSelectItem }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | trending | upcoming
  const [minRating, setMinRating] = useState(0);
  const [selectedLangs, setSelectedLangs] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedFormats, setSelectedFormats] = useState([]);
  const [sortBy, setSortBy] = useState('rating');

  const baseItems = useMemo(
    () => CATALOG.filter((i) => i.category === category),
    [category]
  );

  const allLangs = useMemo(() => [...new Set(baseItems.flatMap((i) => i.languages))], [baseItems]);
  const allGenres = useMemo(() => [...new Set(baseItems.flatMap((i) => i.genres))], [baseItems]);
  const allFormats = useMemo(() => [...new Set(baseItems.flatMap((i) => i.formats))], [baseItems]);

  const toggle = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const clearAll = () => {
    setQuery('');
    setStatusFilter('all');
    setMinRating(0);
    setSelectedLangs([]);
    setSelectedGenres([]);
    setSelectedFormats([]);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = baseItems.filter((item) => {
      if (statusFilter === 'upcoming' && item.status !== 'upcoming') return false;
      if (statusFilter === 'trending' && item.status === 'upcoming') return false;
      if (item.rating < minRating) return false;
      if (selectedLangs.length && !selectedLangs.some((l) => item.languages.includes(l))) return false;
      if (selectedGenres.length && !selectedGenres.some((g) => item.genres.includes(g))) return false;
      if (selectedFormats.length && !selectedFormats.some((f) => item.formats.includes(f))) return false;
      if (q) {
        const hitTitle = item.title.toLowerCase().includes(q);
        const hitGenre = item.genres.some((g) => g.toLowerCase().includes(q));
        const hitActor = (item.cast || []).some((c) => c.name.toLowerCase().includes(q));
        const hitLang = item.languages.some((l) => l.toLowerCase().includes(q));
        if (!hitTitle && !hitGenre && !hitActor && !hitLang) return false;
      }
      return true;
    });
    if (sortBy === 'rating') return [...out].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'title') return [...out].sort((a, b) => a.title.localeCompare(b.title));
    return out;
  }, [baseItems, query, statusFilter, minRating, selectedLangs, selectedGenres, selectedFormats, sortBy]);

  const activeCount =
    selectedLangs.length +
    selectedGenres.length +
    selectedFormats.length +
    (minRating > 0 ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (query ? 1 : 0);

  const heading =
    category === 'stream'
      ? CATEGORY_TITLES.stream
      : `${CATEGORY_TITLES[category] || 'Explore'} ${cityName}`;

  return (
    <main className="catalog-page">
      <div className="container">
        <div className="catalog-layout">
          <aside className="filter-panel">
            <div className="filter-panel-head">
              <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <SlidersHorizontal size={17} /> Filters
              </h2>
              {activeCount > 0 && (
                <button type="button" className="filter-clear-btn" onClick={clearAll}>
                  Clear ({activeCount})
                </button>
              )}
            </div>

            <div className="filter-group">
              <div className="filter-group-title">IMDb Rating</div>
              <div className="filter-pills">
                {RATING_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.label}
                    className={`filter-pill ${minRating === opt.min ? 'active' : ''}`}
                    onClick={() => setMinRating(opt.min)}
                  >
                    {opt.min > 0 ? `★ ${opt.label}` : opt.label}
                  </button>
                ))}
              </div>
            </div>

            {category === 'movies' && (
              <div className="filter-group">
                <div className="filter-group-title">Release Status</div>
                <div className="filter-pills">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'trending', label: 'Trending Now' },
                    { id: 'upcoming', label: 'Upcoming' },
                  ].map((st) => (
                    <button
                      type="button"
                      key={st.id}
                      className={`filter-pill ${statusFilter === st.id ? 'active' : ''}`}
                      onClick={() => setStatusFilter(st.id)}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {allLangs.length > 0 && (
              <div className="filter-group">
                <div className="filter-group-title">Languages</div>
                <div className="filter-pills">
                  {allLangs.map((lang) => (
                    <button
                      type="button"
                      key={lang}
                      className={`filter-pill ${selectedLangs.includes(lang) ? 'active' : ''}`}
                      onClick={() => toggle(selectedLangs, setSelectedLangs, lang)}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {allGenres.length > 0 && (
              <div className="filter-group">
                <div className="filter-group-title">Genres</div>
                <div className="filter-pills">
                  {allGenres.map((genre) => (
                    <button
                      type="button"
                      key={genre}
                      className={`filter-pill ${selectedGenres.includes(genre) ? 'active' : ''}`}
                      onClick={() => toggle(selectedGenres, setSelectedGenres, genre)}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {allFormats.length > 0 && (
              <div className="filter-group">
                <div className="filter-group-title">Format</div>
                <div className="filter-pills">
                  {allFormats.map((fmt) => (
                    <button
                      type="button"
                      key={fmt}
                      className={`filter-pill ${selectedFormats.includes(fmt) ? 'active' : ''}`}
                      onClick={() => toggle(selectedFormats, setSelectedFormats, fmt)}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <section>
            <div className="catalog-main-head">
              <div>
                <h1>{heading}</h1>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>
                  Showing {filtered.length} of {baseItems.length} listings
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="search-box" style={{ height: 36, minWidth: 240 }}>
                  <Search size={15} color="#777e8c" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter by title, actor, or genre..."
                  />
                </div>
                <select
                  className="catalog-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort listings"
                >
                  <option value="rating">Sort: Highest IMDb Rating</option>
                  <option value="popular">Sort: Popular</option>
                  <option value="title">Sort: A – Z</option>
                </select>
              </div>
            </div>

            {filtered.length > 0 ? (
              <div className="catalog-grid">
                {filtered.map((item) => (
                  <MovieCard key={item.id} item={item} onSelect={onSelectItem} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Film size={28} />
                </div>
                <h3>No titles match your filters</h3>
                <p>Try clearing the rating, actor search, language, or genre filters.</p>
                <button type="button" className="btn-primary" onClick={clearAll}>
                  Clear All Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
