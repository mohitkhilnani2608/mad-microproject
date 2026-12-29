import React from 'react';
import { Headphones, TicketCheck, Mail, Tent } from 'lucide-react';

import ShowFlexLogo from './ShowFlexLogo';

export default function Footer({ onNavigate, onNotify }) {
  return (
    <footer className="footer no-print">
      <div className="footer-cta-bar">
        <div className="container">
          <div className="footer-cta-inner">
            <div className="footer-cta-left">
              <Tent size={24} color="#f84464" />
              <div>
                <strong>List your Show</strong>{' '}
                <span>Got a show, event, activity or a great experience? Partner with us.</span>
              </div>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNotify('Thanks for your interest in ListYourShow!')}
            >
              Contact today!
            </button>
          </div>
        </div>
      </div>

      <div className="footer-support-strip">
        <div className="container">
          <div className="footer-support-grid">
            <div className="footer-support-item">
              <Headphones size={34} strokeWidth={1.3} />
              <span>24/7 Customer Care</span>
            </div>
            <div className="footer-support-item">
              <TicketCheck size={34} strokeWidth={1.3} />
              <span>Resend Booking Confirmation</span>
            </div>
            <div className="footer-support-item">
              <Mail size={34} strokeWidth={1.3} />
              <span>Subscribe to the Newsletter</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="footer-body">
          <div className="footer-divider-logo">
            <ShowFlexLogo light size="sm" />
          </div>

          <div className="footer-links-row">
            <button type="button" onClick={() => onNavigate('movies')}>Movies</button>
            <button type="button" onClick={() => onNavigate('stream')}>Stream</button>
            <button type="button" onClick={() => onNavigate('events')}>Events</button>
            <button type="button" onClick={() => onNavigate('plays')}>Plays</button>
            <button type="button" onClick={() => onNavigate('sports')}>Sports</button>
            <button type="button" onClick={() => onNavigate('activities')}>Activities</button>
            <button type="button" onClick={() => onNavigate('offers')}>Offers &amp; Gift Cards</button>
            <button type="button" onClick={() => onNavigate('bookings')}>Your Orders</button>
          </div>

          <p className="footer-copy">
            SHOWFLEX — Movie Discovery, Genre Recommendations &amp; Smart Seat Booking Platform.
            Built with React, Vite, Java Spring Boot &amp; Native Android Java.
          </p>
        </div>
      </div>
    </footer>
  );
}
