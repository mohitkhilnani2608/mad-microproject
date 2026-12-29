import React, { useEffect, useState } from 'react';
import { Megaphone, Sparkles, X } from 'lucide-react';

const FALLBACK_AD = {
  id: 'ad-hdfc-bogo',
  sponsor: 'Apex Bank Credit',
  headline: 'Flat ₹150 Off on Weekend IMAX & 4DX Tickets',
  subtitle: 'Pay with Apex Rewards Card every Fri–Sun. Zero convenience surcharge on combos.',
  cta: 'Copy SAVE150',
  promo_code: 'SAVE150',
  accent: '#1e3a8a',
};

export default function AdBanner({ placement = 'home-feed', onNotify }) {
  const [ad, setAd] = useState(FALLBACK_AD);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch(`/api/catalog/ads/list?placement=${encodeURIComponent(placement)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ads?.length) setAd(data.ads[0]);
      })
      .catch(() => {
        // Backend offline: keep safe server-style fallback creative
      });
  }, [placement]);

  if (dismissed || !ad) return null;

  const handleClick = () => {
    fetch(`/api/catalog/ads/${encodeURIComponent(ad.id)}/click`, { method: 'POST' }).catch(() => {});
    if (ad.promo_code && navigator.clipboard) {
      navigator.clipboard.writeText(ad.promo_code).catch(() => {});
    }
    onNotify?.(`Promo code ${ad.promo_code || 'SAVE150'} copied! Apply it at checkout.`);
  };

  return (
    <div className="container" style={{ marginTop: 22 }}>
      <div
        style={{
          background: `linear-gradient(100deg, ${ad.accent || '#1e3a8a'} 0%, #0f172a 100%)`,
          color: '#fff',
          borderRadius: 12,
          padding: '18px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          position: 'relative',
          boxShadow: '0 6px 20px rgba(15,23,42,0.14)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 240, flex: 1 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: 'rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Megaphone size={20} color="#fde68a" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  background: 'rgba(255,255,255,0.2)',
                  padding: '2px 7px',
                  borderRadius: 4,
                }}
              >
                Sponsored • {ad.sponsor}
              </span>
            </div>
            <strong style={{ fontSize: 16, display: 'block' }}>{ad.headline}</strong>
            <span style={{ fontSize: 12.5, color: '#e2e8f0' }}>{ad.subtitle}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn-primary"
            style={{ background: '#fde68a', color: '#0f172a', fontWeight: 700 }}
            onClick={handleClick}
          >
            <Sparkles size={14} /> {ad.cta}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss ad"
            style={{ color: '#cbd5e1', display: 'flex', padding: 4 }}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
