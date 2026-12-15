import { memo, useEffect, useRef, useState } from 'react';
import { Wrench, Lock, Crown } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act, setSetting } from '../store/play.js';
import { UPGRADES, UP } from '../data/equipment.js';
import * as E from '../lib/economy.js';
import { buyUpgrade, prestige } from '../lib/actions.js';
import { formatDur } from '../lib/format.js';
import { Bar, Button, Segmented, Toggle } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { useFmt } from '../hooks/useFmt.js';
import { ask, toast } from '../store/ui.js';
import { report, quickBuy, fm } from '../store/quick.js';

const GROUPS = [['kitchen', 'Kitchen equipment'], ['expansion', 'Expansion']];

function plan(g, u, mult) {
  const l = g.up[u.id] || 0;
  if (l >= u.max) return { n: 0, cost: 0, l };
  const n = mult === 'max' ? Math.max(1, E.maxBuy(u, l, g.money)) : Math.min(mult, u.max - l);
  return { n, cost: E.bulkCost(u, l, n), l };
}

function usePulse() {
  const [on, setOn] = useState(false);
  const t = useRef(0);
  const trig = () => { setOn(true); clearTimeout(t.current); t.current = setTimeout(() => setOn(false), 500); };
  useEffect(() => () => clearTimeout(t.current), []);
  return [on ? ' pulse' : '', trig];
}

const UpCard = memo(function UpCard({ id, mult }) {
  const u = UP[id];
  useG((g) => {
    const p = plan(g, u, mult);
    return [p.l, p.n, g.level >= u.minLevel ? 1 : 0, Math.min(20, Math.floor((20 * g.money) / Math.max(1, p.cost))), Math.round(g.ipm)].join('|');
  });
  const f = useFmt();
  const [cls, trig] = usePulse();
  const p = plan(G, u, mult);
  const locked = G.level < u.minLevel;
  const maxed = p.l >= u.max;
  const need = p.cost - G.money;
  const eta = need <= 0 ? 'Affordable now' : G.ipm > 0 ? 'About ' + formatDur(need / (G.ipm / 60)) : 'Earn more to afford';

  const buyIt = async () => {
    if (G.settings.confirmBuy && p.cost >= Math.max(5000, G.money * 0.6) && p.cost <= G.money) {
      const ok = await ask({ title: 'Buy ' + u.name + '?', body: 'This costs ' + f.m(p.cost) + ' for ' + p.n + ' level' + (p.n > 1 ? 's' : '') + '.', confirm: 'Buy' });
      if (!ok) return;
    }
    const res = act((g) => buyUpgrade(g, id, mult === 'max' ? 'max' : mult));
    if (report(res)) trig();
  };

  return (
    <div className={'card sec' + cls + (locked ? ' lock' : '')}>
      <div className="row between">
        <strong>{u.name}</strong>
        <span className="small muted num">Lv {p.l} / {u.max}</span>
      </div>
      <p className="small muted">{u.per}</p>
      <Bar value={p.l / u.max} tone="gold" />
      {locked ? (
        <span className="small muted"><Lock size={12} style={{ display: 'inline', verticalAlign: '-1px' }} /> Unlocks at level {u.minLevel}</span>
      ) : maxed ? (
        <span className="small green">Maxed out</span>
      ) : (
        <div className="row between">
          <div>
            <div className="gold num">{f.m(p.cost)}</div>
            <div className="small muted">{p.n > 1 ? '+' + p.n + ' levels | ' : ''}{eta}</div>
          </div>
          <Button variant="primary" disabled={G.money < p.cost} onClick={buyIt}>Buy</Button>
        </div>
      )}
    </div>
  );
});

function Franchise() {
  useG((g) => [g.level, g.franchise.count, g.franchise.points, E.franchiseGain(g)].join('|'));
  const f = useFmt();
  const gain = Math.max(1, E.franchiseGain(G));
  const ready = G.level >= 15;
  const go = async () => {
    if (G.settings.confirmFranchise) {
      const ok = await ask({ title: 'Open a franchise?', body: 'Your restaurant resets to the start. You keep achievements, settings and cosmetics, and gain a permanent +' + gain * 15 + '% income.', confirm: 'Franchise', danger: true });
      if (!ok) return;
    }
    const res = act((g) => prestige(g));
    if (res && res.ok) toast('Franchise opened. +' + res.gain + ' point' + (res.gain > 1 ? 's' : ''), 'gold');
    else report(res);
  };
  return (
    <div className="card sec">
      <div className="row" style={{ gap: 8 }}><Crown size={18} className="gold" /><h3>Franchise</h3></div>
      <p className="small muted">Reset your restaurant for a permanent income multiplier. Requires level 15. Each point gives +15% income.</p>
      <div className="row between small">
        <span>Franchises: <b className="num">{G.franchise.count}</b></span>
        <span>Points: <b className="num gold">{G.franchise.points}</b></span>
      </div>
      <div className="row between">
        <span className="small muted">{ready ? 'Gain now: +' + gain + ' point' + (gain > 1 ? 's' : '') : 'Reach level 15 to unlock'}</span>
        <Button variant="gold" disabled={!ready} onClick={go}>Open franchise</Button>
      </div>
      <span className="small muted">Run earnings: {f.m(G.stats.runEarned)}</span>
    </div>
  );
}

export default function Upgrades() {
  const mult = useG((g) => g.settings.buyMult);
  const auto = useG((g) => g.settings.autoBuyCheapest);
  return (
    <>
      <PageHead icon={Wrench} title="Upgrades" sub="Improve speed, quality and reach" />
      <div className="card sec">
        <div className="row between wrapf">
          <Segmented value={mult} label="Buy amount" onChange={(v) => setSetting('buyMult', v)} options={[{ v: 1, label: 'x1' }, { v: 10, label: 'x10' }, { v: 100, label: 'x100' }, { v: 'max', label: 'Max' }]} />
          <Button variant="primary" onClick={() => quickBuy()}>Quick buy</Button>
        </div>
        <div className="setrow">
          <div className="lab"><div>Auto-buy cheapest</div><div className="small muted">Buys the cheapest upgrade you can afford every second</div></div>
          <Toggle on={auto} label="Auto-buy cheapest upgrade" onChange={(v) => setSetting('autoBuyCheapest', v)} />
        </div>
      </div>
      {GROUPS.map(([gid, title]) => (
        <section key={gid} className="sec">
          <h2>{title}</h2>
          <div className="list">
            {UPGRADES.filter((u) => u.group === gid).map((u) => <UpCard key={u.id} id={u.id} mult={mult} />)}
          </div>
        </section>
      ))}
      <Franchise />
    </>
  );
}
