import { memo, useEffect, useRef } from 'react';
import { ChefHat, Flame } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act } from '../store/play.js';
import { cookItem, cookNext, phase } from '../store/quick.js';
import { serveNow, stepLabel } from '../lib/engine.js';
import { RC } from '../data/recipes.js';
import { TYPE } from '../data/customers.js';
import { Bar, Button, Empty, Tag } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { CustomerArt } from '../assets-svg/Characters.jsx';
import { RecipeArt } from '../assets-svg/Food.jsx';

function Meter() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const f = () => {
      if (ref.current) ref.current.style.left = phase() * 100 + '%';
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div className="meter" aria-hidden="true"><i className="zone" /><b ref={ref} /></div>;
}

const Ticket = memo(function Ticket({ id, idx }) {
  const snap = useG((g) => {
    const c = g.cust.find((x) => x.id === id);
    if (!c) return '';
    return c.items.map((i) => Math.floor(i.done * 4) + (i.ready ? 'r' : '') + (i.blocked ? 'b' : '')).join('|') + '#' + Math.round((c.pat / c.max) * 40) + (c.ready ? 'R' : '');
  });
  const anim = useG((g) => g.settings.custAnim);
  const c = G.cust.find((x) => x.id === id);
  if (!c || !snap) return null;
  const ty = TYPE[c.t];
  const frac = Math.max(0, Math.min(1, c.pat / c.max));
  const mood = frac > 0.5 ? 'happy' : frac > 0.25 ? 'ok' : 'angry';
  return (
    <div className={'ticket' + (anim && idx < 8 ? '' : ' still')}>
      <div className="row">
        <CustomerArt type={c.t} mood={mood} seed={c.id} size={40} />
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="row between">
            <strong>{ty.name}</strong>
            <span className="small muted">{c.items.length} item{c.items.length > 1 ? 's' : ''}</span>
          </div>
          <Bar value={frac} tone={frac < 0.25 ? 'red' : ''} />
        </div>
      </div>
      {c.items.map((it, i) => {
        const r = RC[it.r];
        return (
          <div className="irow" key={i}>
            <div className="art sm"><RecipeArt recipe={r} size={36} /></div>
            <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className="iname">{r.name}</div>
              <div className="small muted">{it.ready ? 'Ready' : it.blocked ? 'Out of stock' : stepLabel(r, it.done)}</div>
              <Bar value={Math.min(1, it.done / r.prep)} tone={it.blocked ? 'red' : 'gold'} />
            </div>
            <Button disabled={it.ready} onClick={() => cookItem(c.id, i)}>Cook</Button>
          </div>
        );
      })}
      {c.ready && <Button variant="gold" className="full" onClick={() => act((g, ev) => serveNow(g, c.id, ev))}>Serve order</Button>}
    </div>
  );
});

export default function Kitchen() {
  const next = useG((g) => {
    for (const c of g.cust) for (const it of c.items) if (!it.ready) { const r = RC[it.r]; return stepLabel(r, it.done) + ' - ' + r.name; }
    return '';
  });
  const combo = useG((g) => g.combo);
  const cooks = useG((g) => g.staff.cook.n);
  const hints = useG((g) => g.settings.hints);
  const ids = useG((g) => g.cust.map((c) => c.id).join(','));
  const list = ids ? ids.split(',') : [];
  return (
    <>
      <PageHead icon={ChefHat} title="Kitchen" sub={cooks > 0 ? cooks + ' cook' + (cooks > 1 ? 's' : '') + ' on shift' : 'No cooks hired yet'} />
      <div className="card sec">
        <div className="row between">
          <strong>Timing bar</strong>
          {combo > 0 ? <Tag tone="gold"><Flame size={12} /> Combo x{combo}</Tag> : <span className="small muted">Tap in the green zone</span>}
        </div>
        <Meter />
        <Button variant="primary" className="cookbtn" disabled={!next} onClick={() => cookNext()}>{next || 'Waiting for customers'}</Button>
        {hints && <p className="small muted">Tap Cook while the marker is in the green zone for a perfect bonus. Perfect taps build a combo that raises sales.</p>}
      </div>
      <div className="queue">
        {list.length
          ? list.map((s, i) => <Ticket key={s} id={Number(s)} idx={i} />)
          : <Empty icon={ChefHat} title="No orders yet" text="Customers arrive on their own. Orders appear here." />}
      </div>
    </>
  );
}
