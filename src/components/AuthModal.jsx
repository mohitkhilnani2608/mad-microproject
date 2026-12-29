import React, { useState } from 'react';
import { X } from 'lucide-react';

import ShowFlexLogo from './ShowFlexLogo';

export default function AuthModal({ onSuccess, onClose }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!contact.trim() || contact.trim().length < 5) {
      setError('Please enter a valid email or 10-digit mobile number.');
      return;
    }
    onSuccess({
      name: name.trim(),
      email: contact.includes('@') ? contact.trim() : `${name.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
      phone: contact.includes('@') ? '+91 98765 43210' : contact.trim(),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card auth-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close sign in">
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <ShowFlexLogo />
        </div>

        <h2>Get Started</h2>
        <p className="auth-sub">Sign in to sync your bookings, ratings &amp; saved reviews.</p>

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="bms-auth-name">Full Name</label>
            <input
              id="bms-auth-name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="bms-auth-contact">Email or Mobile Number</label>
            <input
              id="bms-auth-contact"
              type="text"
              placeholder="you@example.com or 9876543210"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                setError('');
              }}
            />
          </div>

          {error && (
            <p style={{ color: '#dc2626', fontSize: 12.5, marginBottom: 12 }}>{error}</p>
          )}

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px' }}>
            Continue
          </button>
        </form>

        <div className="auth-demo-note">
          Demo sign-in stored locally in your browser. No real SMS or password needed.
        </div>
      </div>
    </div>
  );
}
