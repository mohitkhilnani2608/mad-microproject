import React, { useState } from 'react';
import {
  ArrowLeft,
  Popcorn,
  CupSoda,
  UtensilsCrossed,
  Smartphone,
  CreditCard,
  Building,
  Wallet,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';
import { SNACKS_MENU } from '../data/venues';
import { OFFERS } from '../data/catalog';
import { formatCurrency } from '../utils/storage';

const FNB_TABS = ['All', 'Combos', 'Popcorn', 'Snacks', 'Beverages'];

function SnackIcon({ type }) {
  if (type === 'drink') return <CupSoda size={26} />;
  if (type === 'nachos' || type === 'snack') return <UtensilsCrossed size={24} />;
  return <Popcorn size={26} />;
}

export default function CheckoutPage({ draft, onBack, onCompletePayment, onNotify }) {
  const isMovie = draft.type === 'movie';
  const [fnbTab, setFnbTab] = useState('All');
  const [cart, setCart] = useState({});
  const [donateSmile, setDonateSmile] = useState(true);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [ticketMode, setTicketMode] = useState('mticket');
  const [payModal, setPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);

  const visibleMenu =
    fnbTab === 'All' ? SNACKS_MENU : SNACKS_MENU.filter((m) => m.category === fnbTab);

  const updateSnack = (id, delta) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const snackItems = Object.entries(cart)
    .map(([id, qty]) => {
      const found = SNACKS_MENU.find((m) => m.id === id);
      return found ? { ...found, qty } : null;
    })
    .filter(Boolean);

  const baseTicketTotal = draft.baseTotal;
  const fnbTotal = snackItems.reduce((sum, s) => sum + s.price * s.qty, 0);
  const convenienceFee = draft.type === 'stream' ? 0 : Math.round(baseTicketTotal * 0.118);
  const smileAmount = donateSmile ? draft.ticketCount : 0;
  const subTotal = baseTicketTotal + fnbTotal + convenienceFee + smileAmount;

  let discount = 0;
  if (appliedPromo) {
    if (appliedPromo.discountType === 'flat') {
      discount = appliedPromo.value;
    } else {
      const pct = Math.round(((baseTicketTotal + fnbTotal) * appliedPromo.value) / 100);
      discount = Math.min(pct, appliedPromo.maxDiscount || pct);
    }
  }
  const grandTotal = Math.max(0, subTotal - discount);

  const handleApplyPromo = (codeOverride) => {
    const code = (codeOverride || promoInput).trim().toUpperCase();
    if (!code) return;
    const offer = OFFERS.find((o) => o.code === code);
    if (!offer) {
      onNotify(`Promo code "${code}" is invalid.`);
      return;
    }
    if (baseTicketTotal + fnbTotal < offer.minAmount) {
      onNotify(`Minimum order of ${formatCurrency(offer.minAmount)} required for ${code}.`);
      return;
    }
    setAppliedPromo(offer);
    setPromoInput(code);
    onNotify(`Coupon ${code} applied!`);
  };

  const handleConfirmPay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setPayModal(false);
      onCompletePayment({
        ...draft,
        snacks: snackItems,
        baseTicketTotal,
        fnbTotal,
        convenienceFee,
        smileAmount,
        discount,
        promoCode: appliedPromo?.code || null,
        totalPaid: grandTotal,
        ticketMode,
        paymentMethod: payMethod.toUpperCase(),
      });
    }, 1050);
  };

  return (
    <main className="checkout-page">
      <div className="container">
        <button
          type="button"
          onClick={onBack}
          className="btn-ghost"
          style={{ marginBottom: 14, paddingLeft: 0 }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="checkout-grid">
          {/* Left: Grab a Bite (for movies) or Pass Summary */}
          <div>
            {isMovie ? (
              <div className="fnb-card">
                <div className="fnb-head">
                  <h2>
                    Grab a <span style={{ color: '#f84464' }}>bite!</span>
                  </h2>
                  <p>Pre-book snacks &amp; combos to skip the intermission queue and save up to 20%.</p>
                </div>

                <div className="fnb-tabs">
                  {FNB_TABS.map((tab) => (
                    <button
                      type="button"
                      key={tab}
                      className={`fnb-tab ${fnbTab === tab ? 'active' : ''}`}
                      onClick={() => setFnbTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="fnb-menu-grid">
                  {visibleMenu.map((snack) => {
                    const qty = cart[snack.id] || 0;
                    return (
                      <div key={snack.id} className="snack-item">
                        <div className="snack-icon-box" style={{ background: snack.accent }}>
                          <SnackIcon type={snack.icon} />
                        </div>
                        <div className="snack-info">
                          <div className="snack-title-row">
                            <span className={`veg-dot ${snack.veg ? '' : 'nonveg'}`} />
                            <strong>{snack.name}</strong>
                          </div>
                          <p>{snack.desc}</p>
                          <div className="snack-bottom">
                            <span className="snack-price">
                              {formatCurrency(snack.price)}
                              {snack.mrp && <span className="snack-mrp">{formatCurrency(snack.mrp)}</span>}
                            </span>

                            {qty === 0 ? (
                              <button
                                type="button"
                                className="btn-outline"
                                style={{ padding: '4px 12px', fontSize: 12 }}
                                onClick={() => updateSnack(snack.id, 1)}
                              >
                                Add
                              </button>
                            ) : (
                              <div className="qty-stepper">
                                <button type="button" onClick={() => updateSnack(snack.id, -1)}>−</button>
                                <span>{qty}</span>
                                <button type="button" onClick={() => updateSnack(snack.id, 1)}>+</button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="fnb-card">
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>
                  Review your {draft.type === 'stream' ? 'Stream Rental' : 'Event Passes'}
                </h2>
                <p style={{ fontSize: 14, color: '#4b5563', lineHeight: 1.6, marginBottom: 18 }}>
                  {draft.type === 'stream'
                    ? 'Once confirmed, you will have 30 days to start watching and 48 hours to finish in 4K UHD HDR on any supported device.'
                    : 'Your QR-verified passes will be generated instantly and saved inside My Tickets for fast gate scanning.'}
                </p>

                <div style={{ background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
                  <div className="summary-row">
                    <span>Title</span>
                    <strong>{draft.item.title}</strong>
                  </div>
                  <div className="summary-row">
                    <span>{draft.type === 'stream' ? 'Quality' : 'Venue'}</span>
                    <strong>{draft.venueName}</strong>
                  </div>
                  <div className="summary-row">
                    <span>{draft.type === 'stream' ? 'Access' : 'Selection'}</span>
                    <strong>{draft.seatSummary}</strong>
                  </div>
                  <div className="summary-row" style={{ marginBottom: 0 }}>
                    <span>Schedule</span>
                    <strong>{draft.dateLabel}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Quick apply offers strip */}
            <div className="fnb-card" style={{ marginTop: 18, padding: '16px 20px' }}>
              <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 10 }}>
                Available Promo Codes
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {OFFERS.slice(0, 3).map((offer) => (
                  <button
                    type="button"
                    key={offer.id}
                    className="coupon-code"
                    onClick={() => handleApplyPromo(offer.code)}
                  >
                    {offer.code} <span style={{ fontWeight: 500, letterSpacing: 0 }}>— {offer.tag}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Booking Summary Receipt */}
          <aside className="summary-receipt">
            <div className="summary-label">Booking Summary</div>

            <div className="summary-row">
              <div>
                <strong>{draft.item.title}</strong>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{draft.seatSummary}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {draft.venueName} • {draft.dateLabel}
                </div>
              </div>
              <strong>{formatCurrency(baseTicketTotal)}</strong>
            </div>

            {convenienceFee > 0 && (
              <div className="summary-row">
                <span style={{ color: '#6b7280' }}>Convenience fees (incl. GST)</span>
                <span>{formatCurrency(convenienceFee)}</span>
              </div>
            )}

            {fnbTotal > 0 && (
              <>
                <div className="summary-divider" />
                <div style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 6 }}>
                  FOOD &amp; BEVERAGE
                </div>
                {snackItems.map((s) => (
                  <div className="summary-row" key={s.id} style={{ fontSize: 12.5 }}>
                    <span>
                      {s.name} × {s.qty}
                    </span>
                    <span>{formatCurrency(s.price * s.qty)}</span>
                  </div>
                ))}
              </>
            )}

            {discount > 0 && (
              <div className="summary-row" style={{ color: '#1ea83c', fontWeight: 600 }}>
                <span>Promo ({appliedPromo.code})</span>
                <span>−{formatCurrency(discount)}</span>
              </div>
            )}

            <div className="smile-box">
              <label>
                <input
                  type="checkbox"
                  checked={donateSmile}
                  onChange={(e) => setDonateSmile(e.target.checked)}
                />
                <span>
                  Donate to <strong>BookASmile</strong> (₹1/ticket)
                </span>
              </label>
              <strong>{formatCurrency(smileAmount)}</strong>
            </div>

            <div className="summary-promo-box">
              <input
                type="text"
                placeholder="Enter promo code"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="button"
                className="btn-outline"
                style={{ padding: '6px 12px' }}
                onClick={() => handleApplyPromo()}
              >
                Apply
              </button>
            </div>

            {isMovie && (
              <div style={{ margin: '12px 0', fontSize: 12.5 }}>
                <div style={{ fontWeight: 600, color: '#4b5563', marginBottom: 6 }}>Ticket Delivery</div>
                <div style={{ display: 'flex', gap: 14 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="tmode"
                      checked={ticketMode === 'mticket'}
                      onChange={() => setTicketMode('mticket')}
                    />
                    M-Ticket
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="tmode"
                      checked={ticketMode === 'boxoffice'}
                      onChange={() => setTicketMode('boxoffice')}
                    />
                    Box Office Pickup
                  </label>
                </div>
              </div>
            )}

            <div className="summary-payable">
              <span>Amount Payable</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: 15 }}
              onClick={() => setPayModal(true)}
            >
              Proceed to Pay {formatCurrency(grandTotal)}
            </button>
          </aside>
        </div>
      </div>

      {/* Payment Simulation Modal */}
      {payModal && (
        <div className="modal-backdrop" onClick={() => !processing && setPayModal(false)}>
          <div className="modal-card payment-modal" onClick={(e) => e.stopPropagation()}>
            {!processing && (
              <button type="button" className="modal-close" onClick={() => setPayModal(false)} aria-label="Close">
                <X size={18} />
              </button>
            )}

            <h2 style={{ fontSize: 19, fontWeight: 700 }}>Complete Payment</h2>
            <p style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>
              Payable amount: <strong style={{ color: '#1f2533' }}>{formatCurrency(grandTotal)}</strong>
            </p>

            <div className="payment-methods">
              {[
                { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)', sub: 'Instant zero-fee confirmation', icon: Smartphone },
                { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
                { id: 'netbanking', label: 'Net Banking', sub: 'All major Indian banks', icon: Building },
                { id: 'wallet', label: 'BMS Cash / Wallets', sub: 'One-tap demo wallet pay', icon: Wallet },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    type="button"
                    key={m.id}
                    className={`pay-method-option ${payMethod === m.id ? 'active' : ''}`}
                    onClick={() => setPayMethod(m.id)}
                    disabled={processing}
                  >
                    <span className="pay-method-left">
                      <Icon size={20} color={payMethod === m.id ? '#f84464' : '#4b5563'} />
                      <span>
                        <strong style={{ fontSize: 13.5 }}>{m.label}</strong>
                        <small>{m.sub}</small>
                      </span>
                    </span>
                    {payMethod === m.id && <CheckCircle2 size={18} color="#f84464" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: 15 }}
              disabled={processing}
              onClick={handleConfirmPay}
            >
              {processing ? (
                <>
                  <Loader2 size={17} className="spin" /> Processing payment...
                </>
              ) : (
                `Pay ${formatCurrency(grandTotal)} (Demo)`
              )}
            </button>
            <p style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', marginTop: 10 }}>
              Simulated payment for demonstration — no real card or UPI charge occurs.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
