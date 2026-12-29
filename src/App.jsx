import React, { useState, useCallback, useEffect } from 'react';
import './styles/layout.css';
import './styles/home.css';
import './styles/listings.css';
import './styles/detail.css';
import './styles/booking.css';

import { CITIES, getItemById } from './data/catalog';
import { storage, generateBookingId } from './utils/storage';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CityModal from './components/CityModal';
import AuthModal from './components/AuthModal';
import SeatCountModal from './components/SeatCountModal';

import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import DetailPage from './pages/DetailPage';
import ShowtimesPage from './pages/ShowtimesPage';
import SeatMapPage from './pages/SeatMapPage';
import CheckoutPage from './pages/CheckoutPage';
import TicketPage from './pages/TicketPage';
import BookingsPage from './pages/BookingsPage';
import OffersPage from './pages/OffersPage';

export default function App() {
  const [route, setRoute] = useState('home');
  const [, setHistory] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState(null);

  const [cityId, setCityId] = useState(() => storage.getCity());
  const [user, setUser] = useState(() => storage.getUser());
  const [bookings, setBookings] = useState(() => storage.getBookings());
  const [ratings, setRatings] = useState(() => storage.getRatings());
  const [userReviewsMap, setUserReviewsMap] = useState(() => storage.getReviews());
  const [favorites, setFavorites] = useState(() => storage.getFavorites());

  // Modals
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingShowtime, setPendingShowtime] = useState(null);

  // Booking Flow State
  const [seatSession, setSeatSession] = useState(null);
  const [checkoutDraft, setCheckoutDraft] = useState(null);
  const [activeTicket, setActiveTicket] = useState(null);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route, selectedItemId]);

  const navigate = (nextRoute, options = {}) => {
    if (!options.skipHistory && nextRoute !== route) {
      setHistory((h) => [...h, { route, selectedItemId }]);
    }
    setRoute(nextRoute);
  };

  const goBack = () => {
    setHistory((h) => {
      if (h.length === 0) {
        setRoute('home');
        return [];
      }
      const prev = h[h.length - 1];
      setRoute(prev.route);
      if (prev.selectedItemId) setSelectedItemId(prev.selectedItemId);
      return h.slice(0, -1);
    });
  };

  const currentCity = CITIES.find((c) => c.id === cityId) || CITIES[0];
  const currentItem = selectedItemId ? getItemById(selectedItemId) : null;

  const handleSelectCity = (id) => {
    setCityId(id);
    storage.setCity(id);
    setCityModalOpen(false);
    const cityObj = CITIES.find((c) => c.id === id);
    notify(`City updated to ${cityObj?.name || id}`);
  };

  const handleAuthSuccess = (u) => {
    setUser(u);
    storage.setUser(u);
    setAuthModalOpen(false);
    notify(`Welcome, ${u.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    storage.setUser(null);
    notify('Signed out successfully.');
  };

  const handleSelectItem = (itemId) => {
    setSelectedItemId(itemId);
    navigate('detail');
  };

  const handleRate = (itemId, score) => {
    const next = { ...ratings, [itemId]: score };
    setRatings(next);
    storage.saveRatings(next);
  };

  const handleAddReview = (itemId, rev) => {
    const prevList = userReviewsMap[itemId] || [];
    const next = { ...userReviewsMap, [itemId]: [rev, ...prevList] };
    setUserReviewsMap(next);
    storage.saveReviews(next);
  };

  const handleToggleFavorite = (venueId) => {
    const next = favorites.includes(venueId)
      ? favorites.filter((f) => f !== venueId)
      : [...favorites, venueId];
    setFavorites(next);
    storage.saveFavorites(next);
    notify(next.includes(venueId) ? 'Cinema added to favorites' : 'Removed from favorites');
  };

  // Flow starters
  const handleBookMovie = (movie) => {
    setSelectedItemId(movie.id);
    navigate('showtimes');
  };

  const handlePickShowtime = ({ venue, showtime, date }) => {
    setPendingShowtime({ movie: currentItem, venue, showtime, date });
  };

  const handleConfirmSeatCount = (seatCount) => {
    if (!pendingShowtime) return;
    setSeatSession({ ...pendingShowtime, seatCount });
    setPendingShowtime(null);
    navigate('seats');
  };

  const handleProceedFromSeats = (selectedSeats) => {
    const baseTotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const tierNames = [...new Set(selectedSeats.map((s) => s.sectionLabel))].join(' / ');
    setCheckoutDraft({
      type: 'movie',
      item: seatSession.movie,
      venueName: seatSession.venue.name,
      dateLabel: `${seatSession.date.label}, ${seatSession.showtime.time}`,
      format: seatSession.showtime.format,
      language: seatSession.movie.languages[0],
      seatSummary: `${tierNames} — ${selectedSeats.map((s) => s.id).join(', ')}`,
      ticketCount: selectedSeats.length,
      baseTotal,
    });
    navigate('checkout');
  };

  const handleBookEventTier = (item, tier, qty) => {
    setCheckoutDraft({
      type: 'event',
      item,
      venueName: `${item.venueName}, ${currentCity.name}`,
      dateLabel: item.releaseDate,
      format: item.formats[0],
      language: item.languages[0],
      seatSummary: `${tier.name} × ${qty}`,
      ticketCount: qty,
      baseTotal: tier.price * qty,
    });
    navigate('checkout');
  };

  const handleRentStream = (item) => {
    setCheckoutDraft({
      type: 'stream',
      item,
      venueName: 'BookMyShow Stream • 4K HDR',
      dateLabel: '30 days validity • 48h watch window',
      format: item.formats[0],
      language: item.languages[0],
      seatSummary: 'Digital Rental Pass',
      ticketCount: 1,
      baseTotal: item.rentPrice,
    });
    navigate('checkout');
  };

  const handleCompletePayment = (payload) => {
    const booking = {
      bookingId: generateBookingId(),
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      title: payload.item.title,
      artVariant: payload.item.artVariant,
      venueName: payload.venueName,
      dateLabel: payload.dateLabel,
      format: payload.format,
      language: payload.language,
      seatSummary: payload.seatSummary,
      ticketCount: payload.ticketCount,
      snacks: payload.snacks,
      baseTicketTotal: payload.baseTicketTotal,
      fnbTotal: payload.fnbTotal,
      convenienceFee: payload.convenienceFee,
      smileAmount: payload.smileAmount,
      discount: payload.discount,
      promoCode: payload.promoCode,
      totalPaid: payload.totalPaid,
      paymentMethod: payload.paymentMethod,
    };
    const next = [booking, ...bookings];
    setBookings(next);
    storage.saveBookings(next);
    setActiveTicket(booking);
    navigate('ticket', { skipHistory: true });
    notify(`Booking ${booking.bookingId} confirmed!`);
  };

  const handleCancelBooking = (bookingId) => {
    const next = bookings.map((b) =>
      b.bookingId === bookingId ? { ...b, status: 'cancelled' } : b
    );
    setBookings(next);
    storage.saveBookings(next);
    notify(`Booking ${bookingId} cancelled (demo refund initiated).`);
  };

  const activeBookingsCount = bookings.filter((b) => b.status !== 'cancelled').length;
  const catalogCategories = ['movies', 'stream', 'events', 'plays', 'sports', 'activities'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeRoute={route}
        cityName={currentCity.name}
        user={user}
        bookingsCount={activeBookingsCount}
        onNavigate={(r) => navigate(r)}
        onOpenCity={() => setCityModalOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        onSelectItem={handleSelectItem}
        onNotify={notify}
      />

      <div style={{ flex: 1 }}>
        {route === 'home' && (
          <HomePage
            cityName={currentCity.name}
            onSelectItem={handleSelectItem}
            onNavigate={(r) => navigate(r)}
            onNotify={notify}
          />
        )}

        {catalogCategories.includes(route) && (
          <CatalogPage
            key={route}
            category={route}
            cityName={currentCity.name}
            onSelectItem={handleSelectItem}
          />
        )}

        {route === 'detail' && currentItem && (
          <DetailPage
            key={currentItem.id}
            item={currentItem}
            cityName={currentCity.name}
            user={user}
            userRating={ratings[currentItem.id]}
            userReviews={userReviewsMap[currentItem.id] || []}
            onRate={handleRate}
            onAddReview={handleAddReview}
            onBack={goBack}
            onSelectItem={handleSelectItem}
            onBookMovie={handleBookMovie}
            onBookEventTier={handleBookEventTier}
            onRentStream={handleRentStream}
            onNotify={notify}
          />
        )}

        {route === 'showtimes' && currentItem && (
          <ShowtimesPage
            movie={currentItem}
            cityId={cityId}
            cityName={currentCity.name}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onBack={goBack}
            onPickShowtime={handlePickShowtime}
          />
        )}

        {route === 'seats' && seatSession && (
          <SeatMapPage
            session={seatSession}
            onBack={goBack}
            onProceed={handleProceedFromSeats}
          />
        )}

        {route === 'checkout' && checkoutDraft && (
          <CheckoutPage
            draft={checkoutDraft}
            onBack={goBack}
            onCompletePayment={handleCompletePayment}
            onNotify={notify}
          />
        )}

        {route === 'ticket' && activeTicket && (
          <TicketPage
            booking={activeTicket}
            onGoHome={() => navigate('home')}
            onGoOrders={() => navigate('bookings')}
          />
        )}

        {route === 'bookings' && (
          <BookingsPage
            bookings={bookings}
            onViewTicket={(b) => {
              setActiveTicket(b);
              navigate('ticket');
            }}
            onCancelBooking={handleCancelBooking}
            onExplore={() => navigate('movies')}
          />
        )}

        {route === 'offers' && <OffersPage onNotify={notify} />}
      </div>

      <Footer onNavigate={(r) => navigate(r)} onNotify={notify} />

      {cityModalOpen && (
        <CityModal
          currentCityId={cityId}
          onSelect={handleSelectCity}
          onClose={() => setCityModalOpen(false)}
        />
      )}

      {authModalOpen && (
        <AuthModal
          onSuccess={handleAuthSuccess}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      {pendingShowtime && (
        <SeatCountModal
          initialCount={2}
          tiers={pendingShowtime.showtime.tiers}
          onConfirm={handleConfirmSeatCount}
          onClose={() => setPendingShowtime(null)}
        />
      )}

      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
