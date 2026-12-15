import { memo } from 'react';
import { Star } from 'lucide-react';
import { clamp } from '../lib/util.js';

export default memo(function Stars({ value = 0, size = 16 }) {
  const w = size * 5 + 8;
  const pct = clamp(value, 0, 5) / 5 * 100;
  const row = (fill) => (
    <div style={{ width: w }}>
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={size} color={fill ? '#ffc83d' : '#4d3523'} fill={fill ? '#ffc83d' : 'none'} style={{ flex: 'none' }} />)}
    </div>
  );
  return (
    <span className="stars" role="img" aria-label={value.toFixed(1) + ' out of 5 stars'} style={{ display: 'inline-block', width: w }}>
      {row(false)}
      <span className="sfill" style={{ width: pct + '%' }}>{row(true)}</span>
    </span>
  );
});
