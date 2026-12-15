import { memo } from 'react';
import { Trophy, Check } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act } from '../store/play.js';
import { ACH, getStat } from '../data/achievements.js';
import { claimAch } from '../lib/actions.js';
import { COSM_LABEL } from '../lib/branding.js';
import { Bar, Button, Tag } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { useFmt } from '../hooks/useFmt.js';

const GROUPS = [];
{
  const seen = {};
  for (const a of ACH) {
    if (!seen[a.key]) { seen[a.key] = { label: a.label, items: [] }; GROUPS.push(seen[a.key]); }
    seen[a.key].items.push(a);
  }
}

const Row = memo(function Row({ a }) {
  useG((g) => (g.ach[a.id] || 0) + '|' + Math.floor(Math.min(1, getStat(g, a.key) / a.goal) * 100));
  const f = useFmt();
  const have = getStat(G, a.key);
  const p = Math.min(1, have / a.goal);
  const st = G.ach[a.id] || 0;
  const cur = a.key === 'rating' ? have.toFixed(1) : f.n(Math.min(have, a.goal));
  return (
    <div className="card item">
      <div className="body">
        <div className="row between">
          <strong>{a.name}</strong>
          {st === 2 && <Tag tone="green"><Check size={12} /> Claimed</Tag>}
        </div>
        <Bar value={p} tone="gold" />
        <div className="row between small">
          <span className="muted num">{cur} / {f.n(a.goal)}</span>
          <span className="gold num">{f.m(a.reward.cash)}{a.reward.cosmetic ? ' + ' + (COSM_LABEL[a.reward.cosmetic] || 'cosmetic') : ''}</span>
        </div>
      </div>
      {st === 1 && <Button variant="gold" onClick={() => act((g, ev) => claimAch(g, a.id, ev))}>Claim</Button>}
    </div>
  );
});

export default function Achievements() {
  const sig = useG((g) => ACH.map((a) => g.ach[a.id] || 0).join(''));
  const done = sig.split('').filter((x) => x !== '0').length;
  const ready = sig.split('').filter((x) => x === '1').length;
  const claimAll = () => act((g, ev) => {
    const tmp = [];
    for (const a of ACH) if (g.ach[a.id] === 1) claimAch(g, a.id, tmp);
    const v = tmp.reduce((s, e) => s + e.v, 0);
    if (tmp.length) ev.push({ k: 'claim', v });
  });
  return (
    <>
      <PageHead icon={Trophy} title="Achievements" sub={done + ' of ' + ACH.length + ' unlocked'} right={ready > 0 ? <Button variant="gold" onClick={claimAll}>Claim all ({ready})</Button> : null} />
      {GROUPS.map((gr) => (
        <section key={gr.label} className="sec">
          <h2>{gr.label}</h2>
          <div className="list">{gr.items.map((a) => <Row key={a.id} a={a} />)}</div>
        </section>
      ))}
    </>
  );
}
