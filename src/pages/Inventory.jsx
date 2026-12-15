import { memo, useState } from 'react';
import { ShoppingBasket, TrendingUp, TrendingDown } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act, setSetting } from '../store/play.js';
import { INGREDIENTS, ING } from '../data/ingredients.js';
import * as E from '../lib/economy.js';
import { buy } from '../lib/engine.js';
import { Bar, Button, Segmented, Select, Tag } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { IngredientArt } from '../assets-svg/Food.jsx';
import { useFmt } from '../hooks/useFmt.js';
import { ask } from '../store/ui.js';
import { report, restockLow } from '../store/quick.js';
import { go } from '../lib/router.js';

function amount(mult, cap, have) {
  return mult === 'max' ? Math.max(0, cap - have) : Math.max(0, Math.min(mult, cap - have));
}

const IngCard = memo(function IngCard({ id, mult }) {
  useG((g) => {
    const d = E.derive(g);
    return [g.inv[id] || 0, E.capOf(d), Math.round(E.ingCost(g, id) * 100), g.market[id] || 1, g.money >= E.ingCost(g, id) ? 1 : 0].join('|');
  });
  const f = useFmt();
  const ing = ING[id];
  const cap = E.capOf(E.derive(G));
  const have = G.inv[id] || 0;
  const unit = E.ingCost(G, id);
  const mk = G.market[id] || 1;
  const n = amount(mult, cap, have);
  const est = unit * n * (1 - E.bulkDisc(n));
  const low = have < 6;

  const buyN = async () => {
    if (n <= 0) { report({ ok: false, reason: 'space' }); return; }
    if (G.settings.confirmBuy && est > Math.max(200, G.money * 0.5) && est <= G.money) {
      const ok = await ask({ title: 'Buy ' + n + ' ' + ing.name + '?', body: 'This costs ' + f.m(est) + '.', confirm: 'Buy' });
      if (!ok) return;
    }
    const res = act((g) => buy(g, id, n));
    report(res, res && res.ok ? 'Bought ' + res.n + ' ' + ing.name : '');
  };

  return (
    <div className={'card item' + (low ? ' alert' : '')}>
      <div className="art"><IngredientArt id={id} size={40} /></div>
      <div className="body">
        <div className="row between">
          <strong>{ing.name}</strong>
          <span className="gold num small">{f.m(unit)} each</span>
        </div>
        <Bar value={have / cap} tone={low ? 'red' : ''} />
        <div className="row between small">
          <span className={low ? 'red' : 'muted'}>{have} / {cap}{low ? ' | Low stock' : ''}</span>
          <span>
            {mk > 1.02 && <Tag tone="red"><TrendingUp size={12} /> Price up</Tag>}
            {mk < 0.98 && <Tag tone="green"><TrendingDown size={12} /> Price down</Tag>}
          </span>
        </div>
        <div className="row between">
          <span className="small muted">{n > 0 ? 'Buy ' + n + ' for ' + f.m(est) : 'Storage full'}</span>
          <Button variant="primary" disabled={n <= 0} onClick={buyN}>Buy</Button>
        </div>
      </div>
    </div>
  );
});

export default function Inventory() {
  const mult = useG((g) => g.settings.buyMult);
  const layout = useG((g) => g.settings.cardLayout);
  const auto = useG((g) => (g.up.autorestock ? 1 : 0) + (g.settings.autoRestock ? 1 : 0));
  const spoil = useG((g) => g.settings.spoilage);
  const supplier = useG((g) => g.up.supplier || 0);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('name');
  const ids = useG((g) => {
    let list = INGREDIENTS.slice();
    if (filter === 'low') list = list.filter((i) => (g.inv[i.id] || 0) < 6);
    if (sort === 'stock') list.sort((a, b) => (g.inv[a.id] || 0) - (g.inv[b.id] || 0));
    else if (sort === 'cost') list.sort((a, b) => E.ingCost(g, b.id) - E.ingCost(g, a.id));
    return list.map((i) => i.id).join(',');
  });
  const list = ids ? ids.split(',') : [];
  return (
    <>
      <PageHead icon={ShoppingBasket} title="Shop" sub={'Supplier tier ' + supplier + (auto === 2 ? ' | Auto-restock on' : '')} />
      <div className="card sec">
        <div className="row between wrapf">
          <Segmented value={mult} label="Buy amount" onChange={(v) => setSetting('buyMult', v)} options={[{ v: 1, label: 'x1' }, { v: 10, label: 'x10' }, { v: 100, label: 'x100' }, { v: 'max', label: 'Max' }]} />
          <Button variant="primary" onClick={() => restockLow()}>Restock low</Button>
        </div>
        <div className="row between wrapf">
          <Segmented value={filter} label="Filter" onChange={setFilter} options={[{ v: 'all', label: 'All' }, { v: 'low', label: 'Low stock' }]} />
          <Select value={sort} label="Sort ingredients" onChange={setSort} options={[{ v: 'name', label: 'Default' }, { v: 'stock', label: 'Lowest stock' }, { v: 'cost', label: 'Highest cost' }]} />
        </div>
        <p className="small muted">Bulk discounts: 5% off at 20 units, 10% off at 50. Better suppliers cut prices further in <button type="button" className="red" style={{ background: 'none', border: 0, padding: 0, textDecoration: 'underline' }} onClick={() => go('upgrades')}>Upgrades</button>.{spoil ? ' Spoilage is on.' : ''}</p>
      </div>
      <div className={'list' + (layout === 'grid' ? ' gridl' : '')}>
        {list.map((id) => <IngCard key={id} id={id} mult={mult} />)}
        {!list.length && <div className="empty"><p className="muted">Everything is well stocked.</p></div>}
      </div>
    </>
  );
}
