import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  Menu,
  X,
  Ticket,
  Gift,
  Tag,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Film,
  MapPin,
} from 'lucide-react';
import { CATALOG } from '../data/catalog';
import { PosterArt } from './Artwork';
import ShowFlexLogo from './ShowFlexLogo';

const PRIMARY_TABS = [
  { id: 'movies', label: 'Movies' },
  { id: 'stream', label: 'Stream' },
  { id: 'events', label: 'Events' },
  { id: 'plays', label: 'Plays' },
  { id: 'sports', label: 'Sports' },
  { id: 'activities', label: 'Activities' },
];

export default function Navbar({
  activeRoute,
  cityName,
  user,
  bookingsCount,
  onNavigate,
  onOpenCity,
  onOpenAuth,
  onLogout,
  onSelectItem,
  onNotify,
}) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const searchMatches = trimmed
    ? CATALOG.filter(
        (item) =>
          item.title.toLowerCase().includes(trimmed) ||
          item.genres.some((g) => g.toLowerCase().includes(trimmed)) ||
          item.languages.some((l) => l.toLowerCase().includes(trimmed)) ||
          item.category.toLowerCase().includes(trimmed) ||
          (item.cast || []).some((c) => c.name.toLowerCase().includes(trimmed))
      ).slice(0, 8)
    : CATALOG.slice(0, 5);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <div className="navbar-main">
          <div className="navbar-left">
            <button
              type="button"
              className="bms-logo"
              onClick={() => onNavigate('home')}
              aria-label="SHOWFLEX Home"
            >
              <ShowFlexLogo />
            </button>

            <div className="search-wrapper" ref={searchWrapRef}>
              <div className="search-box">
                <Search size={16} color="#777e8c" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search movies by name, actor, genre, or events..."
                  aria-label="Search movies by name, actor or genre"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    style={{ display: 'flex', color: '#9ca3af' }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {searchFocused && (
                <div className="search-dropdown">
                  <div
                    style={{
                      padding: '8px 14px',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: '#6b7280',
                      background: '#f9fafb',
                      borderBottom: '1px solid #f1f5f9',
                      textTransform: 'uppercase',
                    }}
                  >
                    {trimmed ? `Results (${searchMatches.length})` : 'Trending Searches'}
                  </div>
                  {searchMatches.length > 0 ? (
                    searchMatches.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className="search-result-item"
                        onClick={() => {
                          setSearchFocused(false);
                          setQuery('');
                          onSelectItem(item.id);
                        }}
                      >
                        <div className="search-result-thumb">
                          <PosterArt variant={item.artVariant} title={item.title} />
                        </div>
                        <div className="search-result-info">
                          <strong>{item.title}</strong>
                          <span>
                            {item.category.toUpperCase()} • {item.languages.slice(0, 2).join(', ')} •{' '}
                            {item.genres.slice(0, 2).join(', ')}
                          </span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div style={{ padding: '20px 14px', textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
                      No matching titles for &ldquo;{query}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="navbar-right">
            <button type="button" className="city-trigger" onClick={onOpenCity}>
              <MapPin size={14} color="#f84464" />
              <span>{cityName}</span>
              <ChevronDown size={15} />
            </button>

            {user ? (
              <button
                type="button"
                className="nav-user-pill"
                onClick={() => setDrawerOpen(true)}
                title="Open account menu"
              >
                <span className="nav-avatar">{initials}</span>
                <span>Hi, {user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button type="button" className="nav-signin-btn" onClick={onOpenAuth}>
                Sign in
              </button>
            )}

            <button
              type="button"
              className="menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </div>

      <nav className="subnav" aria-label="Categories">
        <div className="container">
          <div className="subnav-inner hide-scrollbar">
            <div className="subnav-links">
              {PRIMARY_TABS.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  className={`subnav-link ${activeRoute === tab.id ? 'active' : ''}`}
                  onClick={() => onNavigate(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="subnav-links subnav-right">
              <button
                type="button"
                className="subnav-link"
                onClick={() => onNotify('ListYourShow partner portal opens soon in this demo!')}
              >
                ListYourShow
              </button>
              <button
                type="button"
                className="subnav-link"
                onClick={() => onNotify('Corporate bulk vouchers available under Offers.')}
              >
                Corporates
              </button>
              <button
                type="button"
                className={`subnav-link ${activeRoute === 'offers' ? 'active' : ''}`}
                onClick={() => onNavigate('offers')}
              >
                Offers
              </button>
              <button
                type="button"
                className="subnav-link"
                onClick={() => onNavigate('offers')}
              >
                Gift Cards
              </button>
              <button
                type="button"
                className={`subnav-link ${activeRoute === 'bookings' ? 'active' : ''}`}
                onClick={() => onNavigate('bookings')}
                style={{ color: activeRoute === 'bookings' ? '#f84464' : '#1f2533', fontWeight: 500 }}
              >
                My Tickets{bookingsCount > 0 ? ` (${bookingsCount})` : ''}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h3>{user ? `Hey, ${user.name}!` : 'Hey!'}</h3>
                <p>{user ? user.email || user.phone : 'Unlock special offers & your tickets'}</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                style={{ color: '#fff', display: 'flex' }}
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
            </div>

            <div>
              {!user && (
                <div style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9' }}>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenAuth();
                    }}
                  >
                    Login / Register
                  </button>
                </div>
              )}

              <button
                type="button"
                className="drawer-item"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate('bookings');
                }}
              >
                <span className="drawer-item-left">
                  <Ticket size={18} color="#f84464" />
                  <span>
                    Your Orders
                    <small>
                      {bookingsCount > 0 ? `${bookingsCount} booking(s) saved` : 'View all bookings & e-tickets'}
                    </small>
                  </span>
                </span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate('stream');
                }}
              >
                <span className="drawer-item-left">
                  <Film size={18} color="#2563eb" />
                  <span>
                    Stream Library
                    <small>Rented &amp; purchased premieres</small>
                  </span>
                </span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate('offers');
                }}
              >
                <span className="drawer-item-left">
                  <Tag size={18} color="#ea580c" />
                  <span>
                    Offers &amp; Promo Codes
                    <small>Use BMSFIRST to save ₹100</small>
                  </span>
                </span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate('offers');
                }}
              >
                <span className="drawer-item-left">
                  <Gift size={18} color="#7c3aed" />
                  <span>
                    Gift Cards
                    <small>Instant movie passes for friends</small>
                  </span>
                </span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => {
                  setDrawerOpen(false);
                  onNotify('You are all caught up on notifications!');
                }}
              >
                <span className="drawer-item-left">
                  <Bell size={18} color="#475569" />
                  <span>
                    Notifications
                    <small>Price drops &amp; release alerts</small>
                  </span>
                </span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => {
                  setDrawerOpen(false);
                  onNotify('24x7 demo support is always ready!');
                }}
              >
                <span className="drawer-item-left">
                  <HelpCircle size={18} color="#475569" />
                  <span>
                    Help &amp; Support
                    <small>FAQ, refunds &amp; booking help</small>
                  </span>
                </span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>
            </div>

            {user && (
              <div className="drawer-footer">
                <button
                  type="button"
                  className="btn-outline"
                  style={{ width: '100%' }}
                  onClick={() => {
                    onLogout();
                    setDrawerOpen(false);
                  }}
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </header>
  );
}
