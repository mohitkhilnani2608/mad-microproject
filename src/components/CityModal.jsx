import React, { useState } from 'react';
import { X, Search, MapPin, Building2, Landmark } from 'lucide-react';
import { CITIES } from '../data/catalog';

function LandmarkIcon({ active }) {
  const color = active ? '#f84464' : '#4b5563';
  return <Landmark size={26} strokeWidth={1.6} color={color} />;
}

export default function CityModal({ currentCityId, onSelect, onClose }) {
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();

  const popularCities = CITIES.filter((c) => c.popular && (!q || c.name.toLowerCase().includes(q)));
  const otherCities = CITIES.filter((c) => !c.popular && (!q || c.name.toLowerCase().includes(q)));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card city-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close city picker">
          <X size={18} />
        </button>

        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Select your city</h2>

        <div className="city-search">
          <Search size={17} color="#6b7280" />
          <input
            type="text"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for your city"
          />
        </div>

        <button
          type="button"
          className="btn-ghost"
          style={{ color: '#f84464', marginBottom: 18, paddingLeft: 0 }}
          onClick={() => onSelect('mumbai')}
        >
          <MapPin size={15} />
          Detect my location (Mumbai)
        </button>

        {popularCities.length > 0 && (
          <>
            <div className="city-section-label">Popular Cities</div>
            <div className="city-popular-grid">
              {popularCities.map((city) => {
                const active = city.id === currentCityId;
                return (
                  <button
                    type="button"
                    key={city.id}
                    className={`city-tile ${active ? 'active' : ''}`}
                    onClick={() => onSelect(city.id)}
                  >
                    {city.landmark === 'vidhana' ? (
                      <Building2 size={26} strokeWidth={1.6} color={active ? '#f84464' : '#4b5563'} />
                    ) : (
                      <LandmarkIcon active={active} />
                    )}
                    <span>{city.name}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {otherCities.length > 0 && (
          <>
            <div className="city-section-label">Other Cities</div>
            <div className="city-other-list">
              {otherCities.map((city) => (
                <button
                  type="button"
                  key={city.id}
                  className={`city-other-btn ${city.id === currentCityId ? 'active' : ''}`}
                  onClick={() => onSelect(city.id)}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </>
        )}

        {popularCities.length === 0 && otherCities.length === 0 && (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px 0' }}>
            No cities match &ldquo;{search}&rdquo;
          </p>
        )}
      </div>
    </div>
  );
}
