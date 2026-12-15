import { memo } from 'react';
import { UserRound } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { TYPES, TYPE } from '../data/customers.js';
import { RC } from '../data/recipes.js';
import { queueCap, derive } from '../lib/economy.js';
import { Bar, Empty, Tag } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { CustomerArt } from '../assets-svg/Characters.jsx';

const LiveRow = memo(function LiveRow({ id }) {
  const snap = useG((g) => {
    const c = g.cust.find((x) => x.id === id);
    return c ? Math.round((c.pat / c.max) * 40) + (c.ready ? 'R' : '') : '';
  });
  const c = G.cust.find((x) => x.id === id);
  if (!c || !snap) return null;
  const frac = Math.max(0, Math.min(1, c.pat / c.max));
  return (
    <div className="card item">
      <CustomerArt type={c.t} mood={frac > 0.5 ? 'happy' : frac > 0.25 ? 'ok' : 'angry'} seed={c.id} size={40} />
      <div className="body">
        <div className="row between"><strong>{TYPE[c.t].name}</strong>{c.ready && <Tag tone="green">Ready</Tag>}</div>
        <span className="small muted">{c.items.map((i) => RC[i.r].name).join(', ')}</span>
        <Bar value={frac} tone={frac < 0.25 ? 'red' : ''} />
      </div>
    </div>
  );
});

export default function Customers() {
  const ids = useG((g) => g.cust.map((c) => c.id).join(','));
  const level = useG((g) => g.level);
  const list = ids ? ids.split(',') : [];
  const cap = queueCap(derive(G));
  return (
    <>
      <PageHead icon={UserRound} title="Customers" sub={list.length + ' of ' + cap + ' waiting'} />
      <section className="sec">
        <h2>Waiting now</h2>
        <div className="list" style={{ minHeight: 120 }}>
          {list.length ? list.map((s) => <LiveRow key={s} id={Number(s)} />) : <Empty icon={UserRound} title="Nobody waiting" text="New customers arrive based on level, rating and marketing." />}
        </div>
      </section>
      <section className="sec">
        <h2>Customer types</h2>
        <div className="list">
          {TYPES.map((t) => {
            const locked = level < t.lvl;
            return (
              <div key={t.id} className={'card item' + (locked ? ' lock' : '')}>
                <CustomerArt type={t.id} mood="happy" seed={t.lvl} size={44} />
                <div className="body">
                  <div className="row between">
                    <strong>{t.name}</strong>
                    {t.event ? <Tag tone="gold">Event</Tag> : locked ? <Tag tone="mute">Level {t.lvl}</Tag> : null}
                  </div>
                  <div className="tags">
                    <Tag tone="mute">Patience {t.pat}s</Tag>
                    <Tag tone="mute">Tips {Math.round(t.tip * 100)}%</Tag>
                    <Tag tone="mute">Spend x{t.mult}</Tag>
                    <Tag tone="mute">{t.min === t.max ? t.min : t.min + '-' + t.max} items</Tag>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
