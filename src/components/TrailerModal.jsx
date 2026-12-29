import React, { useEffect, useState } from 'react';
import { X, Play, Pause, Volume2 } from 'lucide-react';
import { BannerArt } from './Artwork';

export default function TrailerModal({ item, onClose, onBook }) {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 350);
    return () => clearInterval(t);
  }, [playing]);

  const bannerVariant =
    item.artVariant === 'eclipse'
      ? 'banner-eclipse'
      : item.artVariant === 'rakshak'
      ? 'banner-rakshak'
      : item.artVariant === 'concert'
      ? 'banner-concert'
      : item.artVariant === 'cricket'
      ? 'banner-cricket'
      : 'banner-eclipse';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card trailer-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          style={{ color: '#fff', background: 'rgba(255,255,255,0.14)' }}
          aria-label="Close trailer"
        >
          <X size={18} />
        </button>

        <div className="trailer-stage">
          <div style={{ position: 'absolute', inset: 0, opacity: playing ? 0.55 : 0.35, transition: 'opacity 0.3s' }}>
            <BannerArt variant={bannerVariant} />
          </div>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(15,23,42,0.2), rgba(9,13,22,0.85))' }} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 520 }}>
            <span className="badge badge-premiere" style={{ marginBottom: 14 }}>
              Official Theatrical Trailer Preview
            </span>
            <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>{item.title}</h2>
            <p style={{ color: '#e2e8f0', fontSize: 15, marginBottom: 22 }}>{item.tagline}</p>
            <button
              type="button"
              className="btn-primary"
              style={{ borderRadius: 999, padding: '10px 24px' }}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing ? 'Pause Preview' : 'Resume Preview'}
            </button>
          </div>
        </div>

        <div className="trailer-controls">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            style={{ color: '#fff', display: 'flex' }}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <div className="trailer-progress-bar">
            <div className="trailer-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span style={{ fontSize: 12, color: '#cbd5e1', whiteSpace: 'nowrap' }}>
            {item.trailerLength || '2:15'}
          </span>
          <Volume2 size={17} color="#cbd5e1" />
          <button
            type="button"
            className="btn-primary"
            style={{ padding: '6px 14px', fontSize: 12 }}
            onClick={() => {
              onClose();
              onBook();
            }}
          >
            Book Tickets
          </button>
        </div>
      </div>
    </div>
  );
}
