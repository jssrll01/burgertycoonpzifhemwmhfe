import { memo } from 'react';
import { Bar } from './ui.jsx';

export const LineChart = memo(function LineChart({ data, height = 120, min, max, label, fmt }) {
  const W = 300, H = height, P = 8;
  if (!data || data.length < 2) return <div className="chartempty muted small" style={{ height }}>Not enough data yet</div>;
  const lo = min !== undefined ? min : Math.min(...data);
  let hi = max !== undefined ? max : Math.max(...data);
  if (hi - lo < 1e-9) hi = lo + 1;
  const pts = data.map((v, i) => [P + (i / (data.length - 1)) * (W - 2 * P), H - P - ((v - lo) / (hi - lo)) * (H - 2 * P)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (H - P) + ' L' + pts[0][0].toFixed(1) + ' ' + (H - P) + ' Z';
  const f = fmt || ((v) => String(Math.round(v * 10) / 10));
  return (
    <svg className="chart" viewBox={'0 0 ' + W + ' ' + H} role="img" aria-label={label}>
      <line className="axis" x1={P} y1={H - P} x2={W - P} y2={H - P} />
      <path className="chart-area" d={area} />
      <path className="chart-line" pathLength="1" d={line} />
      <text className="ctext" x={P + 2} y={12}>{f(hi)}</text>
      <text className="ctext" x={P + 2} y={H - P - 3}>{f(lo)}</text>
    </svg>
  );
});

export const BarList = memo(function BarList({ items, fmt, tone = 'gold', empty = 'Nothing to show yet' }) {
  if (!items || !items.length) return <div className="chartempty muted small" style={{ height: 80 }}>{empty}</div>;
  const mx = Math.max(...items.map((i) => i.value), 1e-9);
  const f = fmt || ((v) => String(Math.round(v)));
  return (
    <div className="list" style={{ gap: 8 }}>
      {items.map((i) => (
        <div key={i.label} className="hbar">
          <span className="lbl">{i.label}</span>
          <Bar value={Math.max(0, i.value) / mx} tone={tone} />
          <span className="val num">{f(i.value)}</span>
        </div>
      ))}
    </div>
  );
});
