import React from 'react';

/**
 * Custom SHOWFLEX logo badge placed in the exact header side slot of BookMyShow.
 * Features a sleek cinema play-ticket emblem + bold SHOW + tilted crimson FLEX badge.
 */
export default function ShowFlexLogo({ light = false, size = 'md' }) {
  const fontSize = size === 'sm' ? 19 : size === 'lg' ? 26 : 23;
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 30 : 26;

  return (
    <span
      className={`showflex-logo ${light ? 'light' : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        fontFamily: 'var(--font-display)',
        fontSize,
        fontWeight: 900,
        letterSpacing: '-0.04em',
        color: light ? '#ffffff' : '#171717',
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        aria-hidden="true"
        style={{ display: 'block', flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="sf-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f0445e" />
            <stop offset="100%" stopColor="#d7193f" />
          </linearGradient>
        </defs>
        <rect x="2" y="4" width="32" height="28" rx="8" fill="url(#sf-grad)" />
        <circle cx="2" cy="18" r="3.2" fill={light ? '#171717' : '#ffffff'} />
        <circle cx="34" cy="18" r="3.2" fill={light ? '#171717' : '#ffffff'} />
        <polygon points="14,11 26,18 14,25" fill="#ffffff" />
      </svg>
      <span>
        SHOW
        <span
          style={{
            display: 'inline-block',
            background: '#d7193f',
            color: '#fff',
            fontSize: Math.round(fontSize * 0.62),
            fontWeight: 900,
            fontStyle: 'italic',
            padding: '2px 7px 3px 6px',
            marginLeft: 3,
            borderRadius: 5,
            transform: 'rotate(-4deg)',
            lineHeight: 1.05,
            verticalAlign: 'middle',
            letterSpacing: '0.02em',
          }}
        >
          FLEX
        </span>
      </span>
    </span>
  );
}
