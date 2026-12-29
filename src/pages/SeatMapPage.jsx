import React, { useMemo, useState } from 'react';
import { ArrowLeft, Pencil, Sparkles } from 'lucide-react';
import { buildSeatLayout } from '../data/venues';
import { formatCurrency } from '../utils/storage';
import SeatCountModal from '../components/SeatCountModal';

const SMART_MODES = [
  { id: 'sweetspot', label: 'Center Sweet Spot', desc: 'Best screen angle & Dolby acoustics' },
  { id: 'value', label: 'Best Value', desc: 'Top view-score per rupee' },
  { id: 'couple', label: 'Together / No Aisle', desc: 'Strictly adjacent center seats' },
  { id: 'vip', label: 'VIP Comfort', desc: 'Recliner center luxury row' },
];

/**
 * Smart Seat Recommendation Engine:
 * Evaluates every contiguous available seat group (no sold seats, no aisle split)
 * and picks the highest-scoring option based on viewing geometry & user preference.
 */
function findSmartSeats(sections, count, mode) {
  let best = null;

  sections.forEach((sec, sIdx) => {
    sec.rowItems.forEach((rowItem, rIdx) => {
      const blocks = ['center', 'left', 'right'];
      blocks.forEach((blockName) => {
        const blockSeats = rowItem.seats.filter((s) => s.block === blockName);
        if (blockSeats.length < count) return;

        for (let i = 0; i <= blockSeats.length - count; i += 1) {
          const group = blockSeats.slice(i, i + count);
          if (group.some((s) => s.sold)) continue;

          const avgCol = group.reduce((sum, s) => sum + s.number, 0) / count;
          const centerDist = Math.abs(avgCol - 7.5);
          const isMiddleRow = ['D', 'E', 'F', 'G'].includes(rowItem.row);
          const avgPrice = group.reduce((sum, s) => sum + s.price, 0) / count;

          let score = 100 - centerDist * 7;
          if (blockName === 'center') score += 26;
          if (mode === 'sweetspot') {
            if (rowItem.row === 'E' || rowItem.row === 'F') score += 32;
            else if (isMiddleRow) score += 20;
          } else if (mode === 'value') {
            score += (isMiddleRow ? 18 : 10) + Math.max(0, 420 - avgPrice) * 0.14;
          } else if (mode === 'vip') {
            if (sec.id === 'recliner') score += 60;
            else if (sec.id === 'primePlus') score += 22;
          } else if (mode === 'couple') {
            if (blockName === 'center' && isMiddleRow) score += 30;
          }

          // Bonus for deterministic row balance
          score -= Math.abs(sIdx - 2) * 2 + rIdx * 0.5;

          if (!best || score > best.score) {
            const sightline = Math.min(99, Math.max(76, Math.round(98 - centerDist * 2.4 - (isMiddleRow ? 0 : 8))));
            best = {
              seats: group,
              score,
              sightline,
              row: rowItem.row,
              sectionLabel: sec.label,
              block: blockName,
            };
          }
        }
      });
    });
  });

  return best;
}

export default function SeatMapPage({ session, onBack, onProceed }) {
  const { movie, venue, showtime, date, seatCount: initialCount } = session;
  const [targetCount, setTargetCount] = useState(initialCount || 2);
  const [selectedIds, setSelectedIds] = useState([]);
  const [qtyModalOpen, setQtyModalOpen] = useState(false);
  const [smartMode, setSmartMode] = useState('sweetspot');
  const [smartResult, setSmartResult] = useState(null);

  const sections = useMemo(
    () => buildSeatLayout(movie.id, venue.id, showtime.id, date.key, showtime.tiers),
    [movie.id, venue.id, showtime.id, date.key, showtime.tiers]
  );

  const seatMap = useMemo(() => {
    const map = {};
    sections.forEach((sec) => {
      sec.rowItems.forEach((r) => {
        r.seats.forEach((s) => {
          map[s.id] = s;
        });
      });
    });
    return map;
  }, [sections]);

  const handleSmartPick = (modeOverride) => {
    const mode = modeOverride || smartMode;
    setSmartMode(mode);
    const rec = findSmartSeats(sections, targetCount, mode);
    setSmartResult(rec);
    if (rec) {
      setSelectedIds(rec.seats.map((s) => s.id));
    }
  };

  const smartIds = new Set(smartResult?.seats?.map((s) => s.id) || []);

  const handleSeatClick = (rowSeats, clickedSeat) => {
    if (clickedSeat.sold) return;
    if (selectedIds.includes(clickedSeat.id)) {
      setSelectedIds((prev) => prev.filter((id) => id !== clickedSeat.id));
      return;
    }
    if (selectedIds.length === 0 || selectedIds.length >= targetCount) {
      const startIdx = rowSeats.findIndex((s) => s.id === clickedSeat.id);
      const picked = [];
      for (let i = startIdx; i < rowSeats.length && picked.length < targetCount; i += 1) {
        if (rowSeats[i].sold) break;
        picked.push(rowSeats[i].id);
      }
      setSelectedIds(picked);
      return;
    }
    setSelectedIds((prev) => [...prev, clickedSeat.id]);
  };

  const selectedSeats = selectedIds.map((id) => seatMap[id]).filter(Boolean);
  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  return (
    <main className="seat-page">
      <div className="seat-topbar">
        <div className="container">
          <div className="seat-topbar-inner">
            <div className="seat-topbar-left">
              <button type="button" onClick={onBack} style={{ color: '#fff', display: 'flex' }} aria-label="Back to showtimes">
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1>
                  {movie.title} <span style={{ fontSize: 12, color: '#94a3b8' }}>({movie.cert})</span>
                </h1>
                <p>
                  {venue.name} | {date.label}, {showtime.time} • {showtime.format}
                </p>
              </div>
            </div>

            <button type="button" className="seat-qty-pill" onClick={() => setQtyModalOpen(true)}>
              <span>{targetCount} {targetCount === 1 ? 'Ticket' : 'Tickets'}</span>
              <Pencil size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Smart Seat Recommendation Bar */}
      <div style={{ background: '#f8fafc', borderBottom: '1px solid #e5e7eb', padding: '14px 16px' }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color="#7c3aed" />
              <strong style={{ fontSize: 14, color: '#1f2533' }}>SHOWFLEX Smart Seat Recommendation</strong>
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ background: '#7c3aed', padding: '7px 16px', fontSize: 12.5 }}
              onClick={() => handleSmartPick(smartMode)}
            >
              <Sparkles size={14} /> Auto-Pick Best {targetCount} Seat(s)
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {SMART_MODES.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => handleSmartPick(m.id)}
                className={`filter-pill ${smartMode === m.id ? 'active' : ''}`}
                style={{
                  borderRadius: 999,
                  borderColor: '#7c3aed',
                  color: smartMode === m.id ? '#fff' : '#7c3aed',
                  background: smartMode === m.id ? '#7c3aed' : '#fff',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {smartResult && (
            <div style={{ marginTop: 10, fontSize: 12.5, color: '#4c1d95', background: '#f5f3ff', padding: '8px 12px', borderRadius: 6 }}>
              <strong>Recommended:</strong> {smartResult.seats.map((s) => s.id).join(', ')} ({smartResult.sectionLabel}, {smartResult.block} block) —{' '}
              <strong>{smartResult.sightline}% Sightline Score</strong>
            </div>
          )}
        </div>
      </div>

      <div className="seat-canvas-scroll">
        <div className="seat-canvas">
          {sections.map((section) => (
            <div key={section.id} className="seat-section">
              <div className="seat-section-header">
                {formatCurrency(section.price)} {section.label}
              </div>

              {section.rowItems.map((rowItem) => {
                const left = rowItem.seats.filter((s) => s.block === 'left');
                const center = rowItem.seats.filter((s) => s.block === 'center');
                const right = rowItem.seats.filter((s) => s.block === 'right');

                const renderSeat = (seat) => {
                  const isSelected = selectedIds.includes(seat.id);
                  const isSmart = smartIds.has(seat.id);
                  return (
                    <button
                      type="button"
                      key={seat.id}
                      disabled={seat.sold}
                      onClick={() => handleSeatClick(rowItem.seats, seat)}
                      className={`seat-btn ${seat.recliner ? 'recliner' : ''} ${
                        seat.bestseller ? 'bestseller' : ''
                      } ${isSelected ? 'selected' : ''} ${seat.sold ? 'sold' : ''}`}
                      style={isSmart ? { boxShadow: '0 0 0 2.5px #7c3aed' } : undefined}
                      title={`${seat.id} • ${section.label} • ${formatCurrency(seat.price)}${isSmart ? ' ★ SMART PICK' : ''}`}
                    >
                      {seat.number}
                    </button>
                  );
                };

                return (
                  <div key={rowItem.row} className="seat-row">
                    <span className="seat-row-label">{rowItem.row}</span>
                    <div className="seat-block">{left.map(renderSeat)}</div>
                    <div className="seat-aisle" />
                    <div className="seat-block">{center.map(renderSeat)}</div>
                    <div className="seat-aisle" />
                    <div className="seat-block">{right.map(renderSeat)}</div>
                  </div>
                );
              })}
            </div>
          ))}

          <div className="screen-indicator">
            <div className="screen-curve" />
            <span>All eyes this way please!</span>
          </div>

          <div className="seat-legend">
            <span className="seat-legend-item"><span className="seat-swatch" /> Available</span>
            <span className="seat-legend-item"><span className="seat-swatch bestseller" /> Bestseller</span>
            <span className="seat-legend-item"><span className="seat-swatch selected" /> Selected</span>
            <span className="seat-legend-item"><span className="seat-swatch" style={{ borderColor: '#7c3aed', boxShadow: '0 0 0 1.5px #7c3aed' }} /> Smart Pick</span>
            <span className="seat-legend-item"><span className="seat-swatch sold" /> Sold</span>
          </div>
        </div>
      </div>

      <div className="seat-pay-bar">
        <div className="seat-pay-bar-inner">
          <div className="seat-pay-summary">
            {selectedSeats.length > 0 ? (
              <>
                Selected ({selectedSeats.length}/{targetCount}):{' '}
                <strong>{selectedSeats.map((s) => s.id).join(', ')}</strong>
              </>
            ) : (
              <>Select <strong>{targetCount}</strong> seat(s) or tap <strong>Auto-Pick Best Seats</strong></>
            )}
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ minWidth: 180, padding: '11px 24px' }}
            disabled={selectedSeats.length === 0}
            onClick={() => onProceed(selectedSeats)}
          >
            {selectedSeats.length > 0 ? `Pay ${formatCurrency(totalAmount)}` : 'Select Seats'}
          </button>
        </div>
      </div>

      {qtyModalOpen && (
        <SeatCountModal
          initialCount={targetCount}
          tiers={showtime.tiers}
          onConfirm={(n) => {
            setTargetCount(n);
            setSelectedIds([]);
            setSmartResult(null);
            setQtyModalOpen(false);
          }}
          onClose={() => setQtyModalOpen(false)}
        />
      )}
    </main>
  );
}
