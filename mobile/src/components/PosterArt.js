import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Circle,
  Ellipse,
  Path,
  Polygon,
  Line,
  Text as SvgText,
} from 'react-native-svg';

export default function PosterArt({ variant, width = '100%', height = '100%' }) {
  return (
    <Svg viewBox="0 0 300 450" width={width} height={height} preserveAspectRatio="xMidYMid slice">
      {renderScene(variant)}
    </Svg>
  );
}

function renderScene(variant) {
  switch (variant) {
    case 'eclipse':
      return (
        <>
          <Defs>
            <LinearGradient id="mec" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#070B1A" />
              <Stop offset="55%" stopColor="#122147" />
              <Stop offset="100%" stopColor="#26132C" />
            </LinearGradient>
            <RadialGradient id="mecg" cx="50%" cy="38%" r="42%">
              <Stop offset="0%" stopColor="#FFD166" stopOpacity="0.95" />
              <Stop offset="32%" stopColor="#F59E0B" stopOpacity="0.5" />
              <Stop offset="100%" stopColor="#070B1A" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="300" height="450" fill="url(#mec)" />
          <Circle cx="150" cy="175" r="145" fill="url(#mecg)" />
          <Ellipse cx="150" cy="175" rx="124" ry="26" fill="none" stroke="#FBBF24" strokeWidth="7" opacity="0.75" />
          <Circle cx="150" cy="175" r="64" fill="#090D1A" stroke="#FDE68A" strokeWidth="2.5" />
          <Path d="M0 330 L75 282 L150 310 L226 274 L300 322 L300 450 L0 450 Z" fill="#060812" />
          <SvgText x="150" y="392" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700" letterSpacing="4">IMAX 3D</SvgText>
          <SvgText x="150" y="424" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="800" letterSpacing="2">ECLIPSE</SvgText>
        </>
      );
    case 'rakshak':
      return (
        <>
          <Defs>
            <LinearGradient id="mrk" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#0F172A" />
              <Stop offset="55%" stopColor="#4C0519" />
              <Stop offset="100%" stopColor="#09090B" />
            </LinearGradient>
          </Defs>
          <Rect width="300" height="450" fill="url(#mrk)" />
          <Circle cx="215" cy="145" r="120" fill="#F84464" opacity="0.32" />
          <Circle cx="75" cy="210" r="105" fill="#06B6D4" opacity="0.22" />
          <Path d="M-10 315 Q150 220 310 315" fill="none" stroke="#F84464" strokeWidth="5" />
          <Path d="M-10 328 Q150 236 310 328" fill="none" stroke="#22D3EE" strokeWidth="2" />
          <Circle cx="150" cy="204" r="18" fill="#09090B" stroke="#F84464" strokeWidth="1.5" />
          <Path d="M114 358 L126 238 Q150 220 174 238 L186 358 Z" fill="#09090B" />
          <SvgText x="150" y="392" textAnchor="middle" fill="#22D3EE" fontSize="10" fontWeight="700" letterSpacing="3">MIDNIGHT PROTOCOL</SvgText>
          <SvgText x="150" y="424" textAnchor="middle" fill="#FFFFFF" fontSize="29" fontWeight="900" letterSpacing="3">RAKSHAK</SvgText>
        </>
      );
    case 'monsoon':
      return (
        <>
          <Defs>
            <LinearGradient id="mms" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#1E1B4B" />
              <Stop offset="42%" stopColor="#BE185D" />
              <Stop offset="75%" stopColor="#FB923C" />
              <Stop offset="100%" stopColor="#FDE68A" />
            </LinearGradient>
          </Defs>
          <Rect width="300" height="450" fill="url(#mms)" />
          <Circle cx="150" cy="240" r="56" fill="#FEF3C7" />
          <Rect y="258" width="300" height="192" fill="#701A75" opacity="0.88" />
          <Path d="M0 326 Q140 296 300 356 L300 450 L0 450 Z" fill="#1E1B4B" />
          <SvgText x="150" y="392" textAnchor="middle" fill="#FDE68A" fontSize="12">Monsoon in</SvgText>
          <SvgText x="150" y="422" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="700">Marine Drive</SvgText>
        </>
      );
    case 'harbor':
      return (
        <>
          <Rect width="300" height="450" fill="#082F49" />
          <Polygon points="86,142 300,90 300,210" fill="#FEF08A" opacity="0.4" />
          <Rect x="74" y="138" width="24" height="122" fill="#E2E8F0" />
          <Circle cx="86" cy="142" r="7" fill="#FEF08A" />
          <Path d="M0 300 Q75 282 150 302 T300 298 L300 450 L0 450 Z" fill="#020617" />
          <SvgText x="150" y="420" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="800" letterSpacing="2">GLASS HARBOR</SvgText>
        </>
      );
    case 'vayu':
      return (
        <>
          <Defs>
            <LinearGradient id="mvy" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#0284C7" />
              <Stop offset="60%" stopColor="#38BDF8" />
              <Stop offset="100%" stopColor="#065F46" />
            </LinearGradient>
          </Defs>
          <Rect width="300" height="450" fill="url(#mvy)" />
          <Circle cx="150" cy="180" r="78" fill="#FEF9C3" opacity="0.6" />
          <Polygon points="92,164 208,164 174,218 150,236 120,208" fill="#065F46" />
          <Polygon points="136,116 164,116 172,164 128,164" fill="#FBBF24" />
          <Ellipse cx="150" cy="316" rx="165" ry="38" fill="#FFFFFF" opacity="0.7" />
          <Path d="M0 330 Q150 286 300 342 L300 450 L0 450 Z" fill="#064E3B" />
          <SvgText x="150" y="424" textAnchor="middle" fill="#FFFFFF" fontSize="32" fontWeight="900" letterSpacing="5">VAYU</SvgText>
        </>
      );
    case 'concert':
      return (
        <>
          <Rect width="300" height="450" fill="#1E1B4B" />
          <Polygon points="30,0 140,320 70,320" fill="#38BDF8" opacity="0.35" />
          <Polygon points="150,0 220,320 80,320" fill="#EC4899" opacity="0.4" />
          <Polygon points="270,0 230,320 160,320" fill="#A855F7" opacity="0.35" />
          <Path d="M0 330 Q75 296 150 324 T300 318 L300 450 L0 450 Z" fill="#09090B" />
          <SvgText x="150" y="392" textAnchor="middle" fill="#F9A8D4" fontSize="10" fontWeight="700" letterSpacing="3">LIVE CONCERT</SvgText>
          <SvgText x="150" y="422" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800">NEON ORCHESTRA</SvgText>
        </>
      );
    case 'comedy':
      return (
        <>
          <Rect width="300" height="450" fill="#7C2D12" />
          <Circle cx="150" cy="180" r="110" fill="#FBBF24" opacity="0.24" />
          <Rect x="130" y="136" width="40" height="72" rx="20" fill="#FBBF24" />
          <Rect x="147" y="218" width="6" height="96" fill="#E5E7EB" />
          <SvgText x="150" y="422" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="900">NO FILTER LIVE</SvgText>
        </>
      );
    case 'cricket':
      return (
        <>
          <Rect width="300" height="450" fill="#1E3A8A" />
          <Circle cx="52" cy="70" r="36" fill="#FFFFFF" opacity="0.24" />
          <Circle cx="248" cy="70" r="36" fill="#FFFFFF" opacity="0.24" />
          <Circle cx="150" cy="192" r="26" fill="#EF4444" />
          <Line x1="150" y1="192" x2="288" y2="86" stroke="#FBBF24" strokeWidth="5" opacity="0.8" />
          <Ellipse cx="150" cy="340" rx="145" ry="42" fill="#10B981" opacity="0.6" />
          <SvgText x="150" y="422" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="900">T20 CLASH</SvgText>
        </>
      );
    default:
      return (
        <>
          <Rect width="300" height="450" fill="#0E7490" />
          <Circle cx="150" cy="180" r="68" fill="#5EEAD4" opacity="0.25" />
          <Path d="M0 300 L90 220 L175 280 L250 212 L300 280 L300 450 L0 450 Z" fill="#0F172A" />
          <SvgText x="150" y="422" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="800">PREMIERE</SvgText>
        </>
      );
  }
}
