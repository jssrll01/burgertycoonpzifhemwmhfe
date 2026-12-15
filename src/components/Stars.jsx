import { memo } from 'react';
import { Star } from 'lucide-react';

const GAP = 2;

function row(size, filled) {
  const w = size * 5 + GAP * 4;
  return (
    <span style={{ display: 'flex', flexWrap: 'nowrap', gap: GAP, width: w }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          size={size}
          color={filled ? '#ffc83d' : '#4d3523'}
          fill={filled ? '#ffc83d' : 'none'}
          style={{ flexShrink: 0 }}
        />
      ))}
    </span>
  );
}

export default memo(function Stars({ value = 0, size = 16 }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  const w = size * 5 + GAP * 4;
  return (
    <span
      role="img"
      aria-label={v.toFixed(1) + ' out of 5 stars'}
      style={{ position: 'relative', display: 'inline-block', width: w, height: size, lineHeight: 0, flexShrink: 0 }}
    >
      {row(size, false)}
      <span style={{ position: 'absolute', left: 0, top: 0, height: size, width: (v / 5) * 100 + '%', overflow: 'hidden', display: 'block' }}>
        {row(size, true)}
      </span>
    </span>
  );
});
