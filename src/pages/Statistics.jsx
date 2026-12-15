import { BarChart3 } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { RC } from '../data/recipes.js';
import { formatDur } from '../lib/format.js';
import PageHead from '../components/PageHead.jsx';
import { LineChart, BarList } from '../components/charts.jsx';
import Stars from '../components/Stars.jsx';
import { useFmt } from '../hooks/useFmt.js';

function ago(t) {
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}

const Tile = ({ label, value }) => <div className="stat"><b>{value}</b><span>{label}</span></div>;

export default function Statistics() {
  useG((g) => Math.floor(g.stats.playTime / 2));
  const f = useFmt();
  const g = G;
  const st = g.stats;
  const hist = g.inc.hist.slice(-60);
  const rh = g.ratingHist.slice(-60);
  const sold = Object.entries(st.sold).map(([id, n]) => ({ label: RC[id] ? RC[id].name : id, value: n })).sort((a, b) => b.value - a.value);
  const profit = Object.entries(st.profit).map(([id, n]) => ({ label: RC[id] ? RC[id].name : id, value: n })).sort((a, b) => b.value - a.value);
  const avg = rh.length ? rh.reduce((a, b) => a + b, 0) / rh.length : g.rating;
  const net = st.lifetime - st.spentIngr - st.wages - st.spentOther;
  const logs = g.log.slice(-15).reverse();
  return (
    <>
      <PageHead icon={BarChart3} title="Statistics" sub="Business report" />
      <div className="grid2">
        <Tile label="Balance" value={f.m(g.money)} />
        <Tile label="Lifetime earnings" value={f.m(st.lifetime)} />
        <Tile label="Income per minute" value={f.m(g.ipm)} />
        <Tile label="Best income per minute" value={f.m(st.bestIpm)} />
        <Tile label="Customers served" value={f.n(st.served)} />
        <Tile label="Customers lost" value={f.n(st.lost)} />
        <Tile label="Play time" value={formatDur(st.playTime)} />
        <Tile label="Sessions" value={f.n(st.sessions)} />
      </div>
      <div className="card sec">
        <h3>Income per minute of play</h3>
        <LineChart data={hist} label="Income history" fmt={(v) => f.m(v)} />
      </div>
      <div className="card sec">
        <div className="row between"><h3>Rating history</h3><span className="row small" style={{ gap: 6 }}><Stars value={avg} size={13} />{avg.toFixed(2)} avg</span></div>
        <LineChart data={rh} min={0} max={5} label="Rating history" fmt={(v) => v.toFixed(1)} />
      </div>
      <div className="card sec">
        <div className="row between"><h3>Sales by recipe</h3>{sold[0] && <span className="small muted">Best seller: {sold[0].label}</span>}</div>
        <BarList items={sold.slice(0, 10)} fmt={(v) => f.n(v)} />
      </div>
      <div className="card sec">
        <h3>Profit by recipe</h3>
        <BarList items={profit.slice(0, 10)} fmt={(v) => f.m(v)} tone="" />
      </div>
      <div className="card sec">
        <h3>Expenses and profit</h3>
        {[['Sales and tips', st.lifetime], ['Ingredients', -st.spentIngr], ['Wages', -st.wages], ['Upgrades and hiring', -st.spentOther], ['Tips included', st.tips]].map(([k, v]) => (
          <div key={k} className="mrow"><span className="muted">{k}</span><span className={'num ' + (v < 0 ? 'red' : '')}>{f.m(v)}</span></div>
        ))}
        <div className="mrow"><strong>Net profit</strong><strong className={'num ' + (net >= 0 ? 'gold' : 'red')}>{f.m(net)}</strong></div>
      </div>
      <div className="card sec">
        <h3>Records</h3>
        {[['Perfect burgers', f.n(st.perfect)], ['Best combo', 'x' + st.bestCombo], ['Critics served', f.n(st.critics)], ['Franchises opened', f.n(g.franchise.count)]].map(([k, v]) => (
          <div key={k} className="mrow"><span className="muted">{k}</span><span className="num">{v}</span></div>
        ))}
      </div>
      <div className="card sec">
        <h3>Recent activity</h3>
        {logs.length ? logs.map((l, i) => <div key={i} className="mrow"><span>{l.text}</span><span className="muted small">{ago(l.t)}</span></div>) : <p className="muted small">Events will be listed here as they happen.</p>}
      </div>
    </>
  );
}
