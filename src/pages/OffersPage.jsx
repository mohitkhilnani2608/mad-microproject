import React from 'react';
import { Copy, Gift, Tag } from 'lucide-react';
import { OFFERS, GIFT_CARDS } from '../data/catalog';

export default function OffersPage({ onNotify }) {
  const copyCode = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    onNotify(`Copied promo code "${code}"! Apply it at checkout.`);
  };

  return (
    <main className="offers-page">
      <div className="container">
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Tag size={22} color="#f84464" /> Exclusive Offers &amp; Promo Codes
          </h1>
          <p style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>
            Tap any coupon code to copy and apply during checkout.
          </p>

          <div className="offers-grid">
            {OFFERS.map((offer) => (
              <article key={offer.id} className="offer-card">
                <div className="offer-card-top" style={{ background: offer.color }}>
                  <span style={{ fontWeight: 800, fontSize: 12, letterSpacing: '0.1em' }}>
                    {offer.tag}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.92 }}>{offer.validity}</span>
                </div>
                <div className="offer-card-body">
                  <h3>{offer.title}</h3>
                  <p>{offer.desc}</p>
                  <div className="offer-code-row">
                    <span className="coupon-code">{offer.code}</span>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => copyCode(offer.code)}
                    >
                      <Copy size={14} /> Copy Code
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 40 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Gift size={20} color="#f84464" /> SHOWFLEX Gift Cards
          </h2>
          <p style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>
            Share movie nights, concerts &amp; weekend outings with instant e-gift vouchers.
          </p>

          <div className="giftcards-grid">
            {GIFT_CARDS.map((card) => (
              <div key={card.id} className="giftcard-item" style={{ background: card.bg }}>
                <div>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 10 }}>
                    E-GIFT CARD
                  </span>
                  <h3>{card.title}</h3>
                  <p style={{ fontSize: 13, opacity: 0.88, marginTop: 4 }}>{card.desc}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
                  <span className="giftcard-value">{card.value}</span>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ background: '#fff', color: '#1f2533', padding: '7px 14px', fontSize: 12.5 }}
                    onClick={() => onNotify(`${card.title} added to wishlist (demo)!`)}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
