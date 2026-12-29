import React from 'react';
import { Ticket } from 'lucide-react';
import { PosterArt } from '../components/Artwork';
import { formatCurrency } from '../utils/storage';

export default function BookingsPage({ bookings, onViewTicket, onCancelBooking, onExplore }) {
  return (
    <main className="orders-page">
      <div className="container">
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Your Orders</h1>
        <p style={{ fontSize: 13.5, color: '#6b7280', marginBottom: 24 }}>
          All your movie tickets, event passes, and stream rentals saved locally.
        </p>

        {bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Ticket size={28} />
            </div>
            <h3>No bookings yet</h3>
            <p>Book a movie showtime, concert pass, or Friday stream premiere to see your QR e-tickets here.</p>
            <button type="button" className="btn-primary" onClick={onExplore}>
              Browse Movies &amp; Events
            </button>
          </div>
        ) : (
          bookings.map((b) => (
            <article key={b.bookingId} className="order-card">
              <div className="order-poster">
                <PosterArt variant={b.artVariant} title={b.title} />
              </div>

              <div className="order-info">
                <h3>{b.title}</h3>
                <p>
                  <strong>{b.venueName}</strong>
                </p>
                <p>
                  {b.dateLabel} • {b.format} • {b.seatSummary}
                </p>
                <p style={{ color: '#1f2533', fontWeight: 600, marginTop: 4 }}>
                  {formatCurrency(b.totalPaid)} &nbsp;•&nbsp;{' '}
                  <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#6b7280' }}>
                    {b.bookingId}
                  </span>
                </p>
              </div>

              <div className="order-actions">
                <span className={`order-status ${b.status === 'cancelled' ? 'cancelled' : 'confirmed'}`}>
                  {b.status === 'cancelled' ? 'Cancelled' : 'Confirmed'}
                </span>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ padding: '6px 14px' }}
                  onClick={() => onViewTicket(b)}
                >
                  View Ticket
                </button>
                {b.status !== 'cancelled' && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: 12, color: '#dc2626', padding: '4px 8px' }}
                    onClick={() => onCancelBooking(b.bookingId)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
