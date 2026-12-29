import React from 'react';

/**
 * Bespoke layered theatrical SVG artwork for posters & panoramic hero banners.
 * Keeps the clone 100% crisp, fast, and offline-reliable with zero broken URLs.
 */
export function PosterArt({ variant, title, className = '' }) {
  return (
    <svg
      viewBox="0 0 300 450"
      className={className}
      role="img"
      aria-label={title}
      style={{ width: '100%', height: '100%', display: 'block' }}
      preserveAspectRatio="xMidYMid slice"
    >
      {renderPosterScene(variant)}
    </svg>
  );
}

export function BannerArt({ variant, className = '' }) {
  return (
    <svg
      viewBox="0 0 1280 420"
      className={className}
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
      preserveAspectRatio="xMidYMid slice"
    >
      {renderBannerScene(variant)}
    </svg>
  );
}

function renderPosterScene(variant) {
  switch (variant) {
    case 'eclipse':
      return (
        <>
          <defs>
            <linearGradient id="ec-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#070b1a" />
              <stop offset="52%" stopColor="#122147" />
              <stop offset="100%" stopColor="#26132c" />
            </linearGradient>
            <radialGradient id="ec-glow" cx="50%" cy="38%" r="42%">
              <stop offset="0%" stopColor="#ffd166" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#f59e0b" stopOpacity="0.55" />
              <stop offset="65%" stopColor="#f84464" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#070b1a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ec-ring" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.1" />
              <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#ec-bg)" />
          <g fill="#fff" opacity="0.7">
            <circle cx="34" cy="48" r="1.4" /><circle cx="78" cy="92" r="1" /><circle cx="242" cy="60" r="1.6" />
            <circle cx="212" cy="112" r="1" /><circle cx="122" cy="36" r="1.2" /><circle cx="272" cy="144" r="1.3" />
            <circle cx="52" cy="166" r="1.1" /><circle cx="182" cy="70" r="0.9" /><circle cx="28" cy="118" r="1" />
            <circle cx="262" cy="30" r="1.1" /><circle cx="96" cy="140" r="0.8" /><circle cx="145" cy="80" r="1" />
          </g>
          <circle cx="150" cy="175" r="145" fill="url(#ec-glow)" />
          <ellipse cx="150" cy="175" rx="126" ry="26" fill="none" stroke="url(#ec-ring)" strokeWidth="7" transform="rotate(-14 150 175)" />
          <circle cx="150" cy="175" r="64" fill="#090d1a" stroke="#fbbf24" strokeWidth="2.5" />
          <path d="M98 206 A64 64 0 0 1 200 132" fill="none" stroke="#fde68a" strokeWidth="3" opacity="0.85" />
          <path d="M0 326 L62 288 L112 314 L158 272 L206 306 L252 276 L300 318 L300 450 L0 450 Z" fill="#0b1021" />
          <path d="M0 364 L85 330 L150 356 L228 320 L300 362 L300 450 L0 450 Z" fill="#060812" />
          {/* Astronaut silhouette */}
          <g transform="translate(150 308)">
            <ellipse cx="0" cy="54" rx="28" ry="5" fill="#000" opacity="0.6" />
            <rect x="-11" y="10" width="22" height="24" rx="6" fill="#e5e7eb" />
            <circle cx="0" cy="0" r="11" fill="#f8fafc" />
            <ellipse cx="0" cy="-1" rx="7" ry="5.5" fill="#f59e0b" opacity="0.9" />
            <rect x="-9" y="34" width="7" height="20" rx="3" fill="#cbd5e1" />
            <rect x="2" y="34" width="7" height="20" rx="3" fill="#94a3b8" />
          </g>
          <text x="150" y="395" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700" letterSpacing="5" fontFamily="Inter,sans-serif" opacity="0.9">IMAX 3D</text>
          <text x="150" y="424" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800" letterSpacing="2" fontFamily="Inter,sans-serif">ECLIPSE</text>
        </>
      );

    case 'rakshak':
      return (
        <>
          <defs>
            <linearGradient id="rk-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="48%" stopColor="#3b0724" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
            <radialGradient id="rk-red" cx="68%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#f84464" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#dc2626" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="rk-cyan" cx="24%" cy="55%" r="45%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="300" height="450" fill="url(#rk-bg)" />
          <rect width="300" height="450" fill="url(#rk-red)" />
          <rect width="300" height="450" fill="url(#rk-cyan)" />
          {/* City skyline */}
          <g fill="#09090b" opacity="0.85">
            <rect x="0" y="210" width="42" height="170" /><rect x="46" y="150" width="38" height="230" />
            <rect x="92" y="190" width="46" height="190" /><rect x="172" y="138" width="48" height="242" />
            <rect x="226" y="180" width="34" height="200" /><rect x="264" y="160" width="42" height="220" />
          </g>
          {/* Neon bridge arc */}
          <path d="M-10 315 Q150 220 310 315" fill="none" stroke="#f84464" strokeWidth="4" opacity="0.85" />
          <path d="M-10 326 Q150 236 310 326" fill="none" stroke="#22d3ee" strokeWidth="2" opacity="0.7" />
          {/* Diagonal rain */}
          <g stroke="#e2e8f0" strokeWidth="1" opacity="0.22">
            <line x1="20" y1="0" x2="-5" y2="120" /><line x1="75" y1="40" x2="40" y2="210" />
            <line x1="130" y1="10" x2="95" y2="190" /><line x1="185" y1="25" x2="145" y2="215" />
            <line x1="245" y1="0" x2="210" y2="165" /><line x1="290" y1="60" x2="255" y2="240" />
            <line x1="40" y1="200" x2="5" y2="360" /><line x1="215" y1="210" x2="178" y2="375" />
          </g>
          {/* Hero silhouette */}
          <g transform="translate(150 218)">
            <circle cx="0" cy="-16" r="18" fill="#09090b" stroke="#f84464" strokeWidth="1.5" />
            <path d="M-38 140 L-26 22 Q0 4 26 22 L38 140 Z" fill="#09090b" />
            <path d="M-10 22 L0 56 L10 22" fill="none" stroke="#22d3ee" strokeWidth="2" opacity="0.8" />
          </g>
          <text x="150" y="388" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">MIDNIGHT PROTOCOL</text>
          <text x="150" y="422" textAnchor="middle" fill="#fff" fontSize="29" fontWeight="900" letterSpacing="3" fontFamily="Inter,sans-serif">RAKSHAK</text>
        </>
      );

    case 'monsoon':
      return (
        <>
          <defs>
            <linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="38%" stopColor="#be185d" />
              <stop offset="68%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
            <linearGradient id="ms-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#701a75" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#ms-sky)" />
          <circle cx="150" cy="240" r="56" fill="#fef3c7" opacity="0.95" />
          {/* Distant skyline */}
          <path d="M0 248 L35 248 L35 224 L56 224 L56 248 L80 248 L80 212 L106 212 L106 248 L220 248 L220 220 L248 220 L248 248 L272 248 L272 232 L300 232 L300 264 L0 264 Z" fill="#4c1d4c" opacity="0.7" />
          <rect y="258" width="300" height="192" fill="url(#ms-sea)" />
          {/* Water shimmer */}
          <g fill="#fef3c7" opacity="0.45">
            <rect x="115" y="274" width="70" height="3" rx="1.5" />
            <rect x="96" y="286" width="108" height="2.5" rx="1.2" />
            <rect x="122" y="298" width="56" height="2" rx="1" />
          </g>
          {/* Curved promenade */}
          <path d="M0 326 Q140 296 300 356 L300 450 L0 450 Z" fill="#1e1b4b" />
          {/* Lamp post */}
          <line x1="68" y1="210" x2="68" y2="338" stroke="#0f172a" strokeWidth="4" />
          <circle cx="78" cy="210" r="10" fill="#fef08a" opacity="0.9" />
          {/* Couple silhouette */}
          <g fill="#0f172a" transform="translate(182 288)">
            <circle cx="-12" cy="0" r="9" /><path d="M-22 10 L-2 10 L0 56 L-24 56 Z" />
            <circle cx="10" cy="4" r="8.5" /><path d="M1 14 L20 14 L24 56 L-2 56 Z" />
          </g>
          <text x="150" y="392" textAnchor="middle" fill="#fde68a" fontSize="11" fontStyle="italic" fontFamily="Playfair Display,Georgia,serif">Monsoon in</text>
          <text x="150" y="422" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="700" fontFamily="Playfair Display,Georgia,serif">Marine Drive</text>
        </>
      );

    case 'harbor':
      return (
        <>
          <defs>
            <linearGradient id="hb-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#082f49" />
              <stop offset="55%" stopColor="#0f3c4c" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="hb-beam" x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#hb-bg)" />
          <polygon points="86,142 300,90 300,210" fill="url(#hb-beam)" />
          <circle cx="242" cy="76" r="24" fill="#cbd5e1" opacity="0.25" />
          {/* Cliff & lighthouse */}
          <path d="M0 296 L128 242 L166 296 L0 296 Z" fill="#091522" />
          <rect x="74" y="138" width="24" height="122" fill="#e2e8f0" opacity="0.85" />
          <rect x="71" y="128" width="30" height="12" fill="#991b1b" />
          <circle cx="86" cy="142" r="7" fill="#fef08a" />
          {/* Misty waves */}
          <path d="M0 300 Q75 282 150 302 T300 298 L300 450 L0 450 Z" fill="#061d29" />
          <path d="M0 330 Q80 314 165 332 T300 326 L300 450 L0 450 Z" fill="#020617" opacity="0.85" />
          {/* Pier & lantern figure */}
          <rect x="115" y="294" width="185" height="8" fill="#090d16" />
          <circle cx="206" cy="272" r="8" fill="#f59e0b" opacity="0.9" />
          <circle cx="206" cy="272" r="24" fill="#f59e0b" opacity="0.2" />
          <g fill="#020617" transform="translate(194 252)">
            <circle cx="0" cy="0" r="6" /><path d="M-8 8 L8 8 L10 42 L-10 42 Z" />
          </g>
          <text x="150" y="388" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">THE</text>
          <text x="150" y="418" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800" letterSpacing="2" fontFamily="Inter,sans-serif">GLASS HARBOR</text>
        </>
      );

    case 'vayu':
      return (
        <>
          <defs>
            <linearGradient id="vy-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="48%" stopColor="#38bdf8" />
              <stop offset="82%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#vy-sky)" />
          <circle cx="150" cy="180" r="80" fill="#fef9c3" opacity="0.7" />
          {/* Floating island */}
          <g transform="translate(150 164)">
            <polygon points="-58,0 58,0 24,52 0,72 -30,44" fill="#065f46" />
            <ellipse cx="0" cy="0" rx="60" ry="12" fill="#10b981" />
            <polygon points="-14,-48 14,-48 22,0 -22,0" fill="#fbbf24" />
            <polygon points="0,-70 16,-48 -16,-48" fill="#ea580c" />
          </g>
          {/* Clouds */}
          <g fill="#ffffff" opacity="0.9">
            <ellipse cx="64" cy="246" rx="52" ry="18" /><ellipse cx="102" cy="238" rx="34" ry="14" />
            <ellipse cx="242" cy="220" rx="48" ry="16" /><ellipse cx="204" cy="232" rx="30" ry="12" />
            <ellipse cx="150" cy="316" rx="170" ry="38" opacity="0.7" />
          </g>
          {/* Birds */}
          <g fill="none" stroke="#1e293b" strokeWidth="2">
            <path d="M84 112 Q92 104 98 112 Q104 104 112 112" />
            <path d="M210 92 Q216 86 222 92 Q228 86 234 92" />
          </g>
          <path d="M0 326 Q150 282 300 338 L300 450 L0 450 Z" fill="#064e3b" />
          <circle cx="150" cy="310" r="10" fill="#67e8f9" opacity="0.9" />
          <text x="150" y="388" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="700" letterSpacing="3" fontFamily="Inter,sans-serif">CHRONICLES OF THE SKY</text>
          <text x="150" y="424" textAnchor="middle" fill="#fff" fontSize="32" fontWeight="900" letterSpacing="5" fontFamily="Inter,sans-serif">VAYU</text>
        </>
      );

    case 'haveli':
      return (
        <>
          <defs>
            <linearGradient id="hv-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#180a16" />
              <stop offset="60%" stopColor="#450a0a" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#hv-bg)" />
          <circle cx="150" cy="148" r="54" fill="#dc2626" opacity="0.35" />
          {/* Ornate sandstone arch */}
          <path d="M36 450 L36 120 C36 62 150 26 150 26 C150 26 264 62 264 120 L264 450 Z" fill="#1c0d10" stroke="#7f1d1d" strokeWidth="3" />
          <path d="M78 360 L78 164 C78 118 150 86 150 86 C150 86 222 118 222 164 L222 360 Z" fill="#09090b" stroke="#b91c1c" strokeWidth="1.5" />
          {/* Checkered floor */}
          <g opacity="0.3">
            <polygon points="40,360 150,312 260,360 150,418" fill="#7f1d1d" />
            <polygon points="94,352 150,328 206,352 150,378" fill="#e5e7eb" />
          </g>
          {/* Hanging lamp */}
          <line x1="150" y1="28" x2="150" y2="148" stroke="#92400e" strokeWidth="2" />
          <circle cx="150" cy="156" r="14" fill="#f59e0b" opacity="0.28" />
          <circle cx="150" cy="156" r="5" fill="#fde68a" />
          {/* Eerie silhouette */}
          <g fill="#09090b">
            <circle cx="150" cy="240" r="10" /><path d="M138 252 L162 252 L170 330 L130 330 Z" />
          </g>
          <text x="150" y="392" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700" letterSpacing="5" fontFamily="Inter,sans-serif">1984</text>
          <text x="150" y="424" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="700" letterSpacing="3" fontFamily="Playfair Display,Georgia,serif">HAVELI</text>
        </>
      );

    case 'apex':
      return (
        <>
          <defs>
            <linearGradient id="ap-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="55%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#ap-bg)" />
          {/* Speed lines */}
          <g stroke="#ef4444" strokeWidth="3" opacity="0.75">
            <line x1="-20" y1="260" x2="290" y2="120" />
            <line x1="10" y1="290" x2="320" y2="150" stroke="#fbbf24" strokeWidth="2" />
            <line x1="-10" y1="210" x2="240" y2="90" stroke="#38bdf8" strokeWidth="1.5" />
          </g>
          {/* Checkered stripe */}
          <g fill="#fff" opacity="0.16">
            <rect x="0" y="40" width="24" height="24" /><rect x="48" y="40" width="24" height="24" /><rect x="96" y="40" width="24" height="24" />
            <rect x="24" y="64" width="24" height="24" /><rect x="72" y="64" width="24" height="24" />
          </g>
          {/* Sleek car silhouette */}
          <path d="M22 288 L72 256 L160 250 L218 228 L272 246 L286 288 Z" fill="#09090b" stroke="#f84464" strokeWidth="2" />
          <circle cx="88" cy="290" r="24" fill="#111827" stroke="#e5e7eb" strokeWidth="4" />
          <circle cx="236" cy="290" r="24" fill="#111827" stroke="#e5e7eb" strokeWidth="4" />
          <text x="150" y="388" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">ZERO MARGIN</text>
          <text x="150" y="424" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="900" letterSpacing="5" fontStyle="italic" fontFamily="Inter,sans-serif">APEX</text>
        </>
      );

    case 'wedding':
      return (
        <>
          <defs>
            <linearGradient id="wd-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="48%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#7c2d12" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#wd-bg)" />
          {/* Fairy lights */}
          <path d="M0 78 Q150 132 300 78" fill="none" stroke="#fef08a" strokeWidth="2" strokeDasharray="3 8" />
          <path d="M0 118 Q150 170 300 118" fill="none" stroke="#fed7aa" strokeWidth="2" strokeDasharray="3 8" />
          {/* Marigold garlands */}
          <g fill="#facc15" opacity="0.9">
            <circle cx="48" cy="36" r="14" /><circle cx="48" cy="64" r="14" /><circle cx="48" cy="92" r="14" />
            <circle cx="252" cy="36" r="14" /><circle cx="252" cy="64" r="14" /><circle cx="252" cy="92" r="14" />
          </g>
          {/* Decorative palace dome */}
          <path d="M72 300 Q150 140 228 300 Z" fill="#fef3c7" opacity="0.18" />
          <circle cx="150" cy="238" r="32" fill="#facc15" opacity="0.88" />
          <circle cx="150" cy="238" r="22" fill="#dc2626" />
          <text x="150" y="388" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700" letterSpacing="2" fontFamily="Inter,sans-serif">BIG FAT PUNJABI</text>
          <text x="150" y="424" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="900" letterSpacing="3" fontFamily="Inter,sans-serif">CHAOS</text>
        </>
      );

    case 'concert':
      return (
        <>
          <defs>
            <linearGradient id="cn-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="55%" stopColor="#701a75" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#cn-bg)" />
          <polygon points="40,0 130,300 70,300" fill="#38bdf8" opacity="0.3" />
          <polygon points="150,0 210,300 90,300" fill="#ec4899" opacity="0.35" />
          <polygon points="260,0 230,300 170,300" fill="#a855f7" opacity="0.3" />
          <circle cx="150" cy="212" r="56" fill="#ec4899" opacity="0.28" />
          {/* Crowd silhouettes */}
          <path d="M0 326 C30 296 42 320 72 302 C102 324 128 290 156 312 C184 288 214 316 244 294 C272 314 286 296 300 318 L300 450 L0 450 Z" fill="#09090b" />
          <text x="150" y="388" textAnchor="middle" fill="#f9a8d4" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">INDIA TOUR</text>
          <text x="150" y="422" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="800" letterSpacing="1" fontFamily="Inter,sans-serif">NEON ORCHESTRA</text>
        </>
      );

    case 'comedy':
      return (
        <>
          <defs>
            <linearGradient id="cm-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c1917" />
              <stop offset="60%" stopColor="#7c2d12" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#cm-bg)" />
          <circle cx="150" cy="180" r="108" fill="#fbbf24" opacity="0.22" />
          <polygon points="150,0 240,360 60,360" fill="#fde68a" opacity="0.14" />
          {/* Retro microphone */}
          <rect x="130" y="136" width="40" height="72" rx="20" fill="#fbbf24" />
          <rect x="138" y="148" width="24" height="4" rx="2" fill="#78350f" />
          <rect x="138" y="160" width="24" height="4" rx="2" fill="#78350f" />
          <rect x="138" y="172" width="24" height="4" rx="2" fill="#78350f" />
          <path d="M116 184 A34 34 0 0 0 184 184" fill="none" stroke="#e5e7eb" strokeWidth="5" />
          <rect x="147" y="218" width="6" height="96" fill="#e5e7eb" />
          <ellipse cx="150" cy="316" rx="34" ry="8" fill="#9ca3af" />
          <text x="150" y="388" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">STAND-UP SPECIAL</text>
          <text x="150" y="422" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="900" letterSpacing="2" fontFamily="Inter,sans-serif">NO FILTER LIVE</text>
        </>
      );

    case 'cricket':
      return (
        <>
          <defs>
            <linearGradient id="cr-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="56%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#065f46" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#cr-bg)" />
          <circle cx="52" cy="70" r="36" fill="#fff" opacity="0.22" />
          <circle cx="248" cy="70" r="36" fill="#fff" opacity="0.22" />
          <circle cx="150" cy="192" r="24" fill="#ef4444" />
          <path d="M132 178 Q150 192 168 206" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M150 192 L288 86" stroke="#fbbf24" strokeWidth="4" opacity="0.7" />
          <ellipse cx="150" cy="336" rx="140" ry="38" fill="#10b981" opacity="0.55" />
          <text x="150" y="388" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">FINALS NIGHT</text>
          <text x="150" y="422" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="900" letterSpacing="2" fontFamily="Inter,sans-serif">T20 CLASH</text>
        </>
      );

    case 'theatre':
      return (
        <>
          <defs>
            <linearGradient id="th-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#450a0a" />
              <stop offset="55%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#th-bg)" />
          <path d="M0 0 L84 0 C68 120 42 260 0 360 Z" fill="#991b1b" />
          <path d="M300 0 L216 0 C232 120 258 260 300 360 Z" fill="#991b1b" />
          <ellipse cx="150" cy="240" rx="68" ry="120" fill="#fde68a" opacity="0.18" />
          <text x="150" y="388" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">STAGE PLAY</text>
          <text x="150" y="420" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="700" fontFamily="Playfair Display,Georgia,serif">The Glass Curtain</text>
        </>
      );

    case 'workshop':
    case 'festival':
      return (
        <>
          <defs>
            <linearGradient id="wk-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={variant === 'festival' ? '#047857' : '#78350f'} />
              <stop offset="100%" stopColor={variant === 'festival' ? '#0f172a' : '#d97706'} />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#wk-bg)" />
          <circle cx="150" cy="196" r="78" fill="#fef3c7" opacity="0.16" />
          {variant === 'festival' ? (
            <>
              <circle cx="150" cy="196" r="56" fill="#09090b" />
              <circle cx="150" cy="196" r="40" fill="none" stroke="#334155" strokeWidth="1.5" />
              <circle cx="150" cy="196" r="18" fill="#f84464" />
              <circle cx="150" cy="196" r="5" fill="#fff" />
            </>
          ) : (
            <>
              <path d="M108 260 C96 210 120 170 118 140 L182 140 C180 170 204 210 192 260 Z" fill="#f59e0b" />
              <ellipse cx="150" cy="140" rx="32" ry="8" fill="#fde68a" />
              <ellipse cx="150" cy="264" rx="54" ry="12" fill="#292524" />
            </>
          )}
          <text x="150" y="388" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700" letterSpacing="4" fontFamily="Inter,sans-serif">
            {variant === 'festival' ? 'OUTDOOR FLEA' : 'STUDIO WORKSHOP'}
          </text>
          <text x="150" y="422" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800" fontFamily="Inter,sans-serif">
            {variant === 'festival' ? 'VINYL SUNSET' : 'POTTERY & BREW'}
          </text>
        </>
      );

    case 'nordic':
      return (
        <>
          <defs>
            <linearGradient id="nd-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="48%" stopColor="#0e7490" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#nd-bg)" />
          <path d="M0 120 Q80 48 160 116 T300 94" fill="none" stroke="#5eead4" strokeWidth="18" opacity="0.28" />
          <path d="M0 296 L72 220 L138 278 L210 198 L300 288 L300 450 L0 450 Z" fill="#0f172a" />
          <text x="150" y="420" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="800" letterSpacing="2" fontFamily="Inter,sans-serif">REYKJAVIK</text>
        </>
      );

    case 'jazz':
      return (
        <>
          <defs>
            <linearGradient id="jz-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="60%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#jz-bg)" />
          <circle cx="150" cy="186" r="88" fill="#fbbf24" opacity="0.22" />
          <path d="M126 110 C126 180 126 240 166 244 C196 247 210 218 202 186 L184 190 C190 210 182 226 168 225 C146 223 146 178 146 110 Z" fill="#fbbf24" />
          <text x="150" y="420" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700" fontFamily="Playfair Display,Georgia,serif">Midnight Sax</text>
        </>
      );

    case 'kyoto':
      return (
        <>
          <defs>
            <linearGradient id="ky-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#31102a" />
              <stop offset="55%" stopColor="#9f1239" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#ky-bg)" />
          <circle cx="102" cy="150" r="24" fill="#fbbf24" opacity="0.9" />
          <circle cx="204" cy="184" r="30" fill="#fb923c" opacity="0.9" />
          <circle cx="144" cy="240" r="18" fill="#fde68a" opacity="0.92" />
          <text x="150" y="420" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700" fontFamily="Playfair Display,Georgia,serif">Paper Lanterns</text>
        </>
      );

    case 'circuit':
      return (
        <>
          <rect width="300" height="450" fill="#020617" />
          <g stroke="#10b981" strokeWidth="2" opacity="0.6" fill="none">
            <path d="M40 0 V140 L110 210 V320" /><path d="M150 0 V120 L220 190 V340" />
            <path d="M260 0 V90 L190 160 H100" />
          </g>
          <circle cx="150" cy="200" r="56" fill="#10b981" opacity="0.16" stroke="#34d399" strokeWidth="2" />
          <text x="150" y="420" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="800" letterSpacing="2" fontFamily="Inter,sans-serif">PROTOCOL ZERO</text>
        </>
      );

    default:
      return (
        <>
          <defs>
            <linearGradient id="sh-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#134e4a" />
              <stop offset="65%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="300" height="450" fill="url(#sh-bg)" />
          <circle cx="150" cy="180" r="64" fill="#99f6e4" opacity="0.22" />
          <path d="M0 300 L90 230 L170 286 L246 218 L300 282 L300 450 L0 450 Z" fill="#0f172a" opacity="0.7" />
          <text x="150" y="420" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700" fontFamily="Playfair Display,Georgia,serif">Shillong Letters</text>
        </>
      );
  }
}

function renderBannerScene(variant) {
  switch (variant) {
    case 'banner-eclipse':
      return (
        <>
          <defs>
            <linearGradient id="be-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#070b1a" />
              <stop offset="52%" stopColor="#152348" />
              <stop offset="100%" stopColor="#351435" />
            </linearGradient>
            <radialGradient id="be-sun" cx="72%" cy="50%" r="36%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
              <stop offset="32%" stopColor="#f59e0b" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#070b1a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1280" height="420" fill="url(#be-bg)" />
          <circle cx="930" cy="210" r="300" fill="url(#be-sun)" />
          <ellipse cx="930" cy="210" rx="280" ry="52" fill="none" stroke="#fbbf24" strokeWidth="10" opacity="0.7" transform="rotate(-12 930 210)" />
          <circle cx="930" cy="210" r="118" fill="#060914" stroke="#fde68a" strokeWidth="3" />
          <path d="M0 370 L380 310 L620 356 L920 296 L1280 352 L1280 420 L0 420 Z" fill="#050814" opacity="0.9" />
        </>
      );

    case 'banner-concert':
      return (
        <>
          <defs>
            <linearGradient id="bc-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="55%" stopColor="#831843" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="1280" height="420" fill="url(#bc-bg)" />
          <polygon points="720,0 920,420 620,420" fill="#ec4899" opacity="0.34" />
          <polygon points="940,0 1160,420 820,420" fill="#38bdf8" opacity="0.28" />
          <polygon points="1120,0 1280,420 980,420" fill="#a855f7" opacity="0.32" />
          <circle cx="940" cy="220" r="140" fill="#f43f5e" opacity="0.22" />
          <path d="M0 364 C160 326 280 372 440 340 C600 372 720 322 880 354 C1040 316 1160 358 1280 330 L1280 420 L0 420 Z" fill="#09090b" />
        </>
      );

    case 'banner-cricket':
      return (
        <>
          <defs>
            <linearGradient id="bcr-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="58%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#065f46" />
            </linearGradient>
          </defs>
          <rect width="1280" height="420" fill="url(#bcr-bg)" />
          <circle cx="880" cy="86" r="120" fill="#fff" opacity="0.16" />
          <circle cx="1140" cy="96" r="110" fill="#fff" opacity="0.16" />
          <circle cx="980" cy="210" r="54" fill="#ef4444" opacity="0.92" />
          <line x1="620" y1="360" x2="1200" y2="110" stroke="#fbbf24" strokeWidth="8" opacity="0.5" />
          <ellipse cx="980" cy="390" rx="460" ry="70" fill="#10b981" opacity="0.45" />
        </>
      );

    default:
      return (
        <>
          <defs>
            <linearGradient id="br-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="58%" stopColor="#4c0519" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="1280" height="420" fill="url(#br-bg)" />
          <circle cx="980" cy="180" r="220" fill="#f84464" opacity="0.28" />
          <path d="M520 340 Q940 160 1280 320" fill="none" stroke="#22d3ee" strokeWidth="6" opacity="0.65" />
          <path d="M560 365 Q960 190 1280 348" fill="none" stroke="#f84464" strokeWidth="4" opacity="0.8" />
        </>
      );
  }
}

/**
 * Deterministic crisp SVG QR code rendered on confirmed e-tickets.
 */
export function TicketQR({ value = 'BMS1234567', size = 128 }) {
  const cells = 21;
  const cell = size / cells;
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }

  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);

  const rects = [];
  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      if (isFinder(r, c)) continue;
      const bit = Math.abs(Math.imul(hash ^ (r * 37 + c * 17), 2654435761)) % 100;
      if (bit > 46) {
        rects.push(<rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell + 0.2} height={cell + 0.2} fill="#111827" />);
      }
    }
  }

  const drawFinder = (ox, oy) => (
    <g key={`f-${ox}-${oy}`}>
      <rect x={ox * cell} y={oy * cell} width={7 * cell} height={7 * cell} fill="#111827" />
      <rect x={(ox + 1) * cell} y={(oy + 1) * cell} width={5 * cell} height={5 * cell} fill="#ffffff" />
      <rect x={(ox + 2) * cell} y={(oy + 2) * cell} width={3 * cell} height={3 * cell} fill="#111827" />
    </g>
  );

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', background: '#fff' }}>
      <rect width={size} height={size} fill="#fff" />
      {drawFinder(0, 0)}
      {drawFinder(cells - 7, 0)}
      {drawFinder(0, cells - 7)}
      {rects}
    </svg>
  );
}
