import React, { useState } from 'react';
import { Bike, Car, Bus, Truck, X } from 'lucide-react';
import { formatCurrency } from '../utils/storage';

function VehicleIcon({ count }) {
  if (count <= 2) return <Bike size={58} strokeWidth={1.6} />;
  if (count <= 4) return <Car size={60} strokeWidth={1.6} />;
  if (count <= 7) return <Truck size={60} strokeWidth={1.6} />;
  return <Bus size={62} strokeWidth={1.6} />;
}

export default function SeatCountModal({ initialCount = 2, tiers, onConfirm, onClose }) {
  const [count, setCount] = useState(initialCount);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card seat-count-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <h2>How many seats?</h2>

        <div className="seat-vehicle-wrap">
          <VehicleIcon count={count} />
        </div>

        <div className="seat-count-grid">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button
              type="button"
              key={n}
              className={`seat-count-btn ${count === n ? 'active' : ''}`}
              onClick={() => setCount(n)}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="seat-tier-preview">
          <div>
            <span style={{ color: '#6b7280' }}>RECLINER</span>
            <strong>{formatCurrency(tiers.recliner)}</strong>
            <span style={{ color: '#1ea83c', fontSize: 11 }}>Available</span>
          </div>
          <div>
            <span style={{ color: '#6b7280' }}>PRIME PLUS</span>
            <strong>{formatCurrency(tiers.primePlus)}</strong>
            <span style={{ color: '#1ea83c', fontSize: 11 }}>Available</span>
          </div>
          <div>
            <span style={{ color: '#6b7280' }}>CLASSIC</span>
            <strong>{formatCurrency(tiers.classic)}</strong>
            <span style={{ color: '#ff6b00', fontSize: 11 }}>Filling Fast</span>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', padding: '12px' }}
          onClick={() => onConfirm(count)}
        >
          Select Seats ({count})
        </button>
      </div>
    </div>
  );
}
