import React from 'react';
import Svg, { Rect } from 'react-native-svg';

export default function TicketQR({ value = 'BMS123456', size = 148 }) {
  const cells = 21;
  const cell = size / cells;
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }

  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);

  const bits = [];
  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      if (isFinder(r, c)) continue;
      const bit = Math.abs(Math.imul(hash ^ (r * 37 + c * 17), 2654435761)) % 100;
      if (bit > 46) {
        bits.push(<Rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell + 0.2} height={cell + 0.2} fill="#111827" />);
      }
    }
  }

  const finder = (ox, oy) => (
    <React.Fragment key={`f-${ox}-${oy}`}>
      <Rect x={ox * cell} y={oy * cell} width={7 * cell} height={7 * cell} fill="#111827" />
      <Rect x={(ox + 1) * cell} y={(oy + 1) * cell} width={5 * cell} height={5 * cell} fill="#FFFFFF" />
      <Rect x={(ox + 2) * cell} y={(oy + 2) * cell} width={3 * cell} height={3 * cell} fill="#111827" />
    </React.Fragment>
  );

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Rect width={size} height={size} fill="#FFFFFF" />
      {finder(0, 0)}
      {finder(cells - 7, 0)}
      {finder(0, cells - 7)}
      {bits}
    </Svg>
  );
}
