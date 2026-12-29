import React from 'react';
import { CheckCircle2, Printer, Ticket, Home } from 'lucide-react';
import { PosterArt, TicketQR } from '../components/Artwork';
import { formatCurrency } from '../utils/storage';

export default function TicketPage({ booking, onGoHome, onGoOrders }) {
  return (
    <main className="ticket-page">
      <div className="ticket-success-banner no-print">
        <CheckCircle2 size={18} />
        Booking Confirmed! Your e-ticket is ready.
      </div>

      <article className="ticket-card">
        <div className="ticket-top">
          <div className="ticket-poster">
            <PosterArt variant={booking.artVariant} title={booking.title} />
          </div>
          <div className="ticket-meta">
            <h2>{booking.title}</h2>
            <p>
              <strong>{booking.language}</strong> • {booking.format}
            </p>
            <p>{booking.dateLabel}</p>
            <p>{booking.venueName}</p>
            <p style={{ marginTop: 6 }}>
              <span className="badge badge-soft">{booking.seatSummary}</span>
            </p>
          </div>
        </div>

        <div className="ticket-perforation" />

        <div className="ticket-qr-section">
          <div className="ticket-qr-frame">
            <TicketQR value={booking.bookingId} size={136} />
          </div>
          <div style={{ fontSize: 12.5, color: '#6b7280' }}>
            Scan this QR code at the cinema / venue entry
          </div>
          <div className="ticket-id">BOOKING ID: {booking.bookingId}</div>
          <div style={{ fontSize: 12, color: '#1ea83c', fontWeight: 600, marginTop: 6 }}>
            {booking.status === 'cancelled' ? (
              <span style={{ color: '#dc2626' }}>CANCELLED</span>
            ) : (
              `${booking.ticketCount} Ticket(s) • ${booking.paymentMethod || 'UPI'} PAID`
            )}
          </div>
        </div>

        <div className="ticket-breakdown">
          <div className="summary-row">
            <span>Tickets Base</span>
            <strong>{formatCurrency(booking.baseTicketTotal)}</strong>
          </div>
          {booking.fnbTotal > 0 && (
            <div className="summary-row">
              <span>Food &amp; Beverage ({booking.snacks.length} {booking.snacks.length === 1 ? 'item' : 'items'})</span>
              <span>{formatCurrency(booking.fnbTotal)}</span>
            </div>
          )}
          {booking.convenienceFee > 0 && (
            <div className="summary-row">
              <span>Convenience Fees</span>
              <span>{formatCurrency(booking.convenienceFee)}</span>
            </div>
          )}
          {booking.discount > 0 && (
            <div className="summary-row" style={{ color: '#1ea83c' }}>
              <span>Discount ({booking.promoCode})</span>
              <span>−{formatCurrency(booking.discount)}</span>
            </div>
          )}
          <div className="summary-divider" style={{ margin: '10px 0' }} />
          <div className="summary-row" style={{ marginBottom: 0, fontSize: 15 }}>
            <strong>Total Paid</strong>
            <strong>{formatCurrency(booking.totalPaid)}</strong>
          </div>
        </div>
      </article>

      <div className="ticket-actions no-print">
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> Print / Save PDF
        </button>
        <button type="button" className="btn-outline" onClick={onGoOrders}>
          <Ticket size={16} /> My Tickets
        </button>
        <button type="button" className="btn-ghost" onClick={onGoHome}>
          <Home size={16} /> Back to Home
        </button>
      </div>
    </main>
  );
}
