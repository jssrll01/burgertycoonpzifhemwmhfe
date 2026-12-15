import { memo } from 'react';
import { TrendingUp, TrendingDown, Minus, Lock, BookOpen } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act, setSetting } from '../store/play.js';
import { RECIPES, RC } from '../data/recipes.js';
import * as E from '../lib/economy.js';
import { setPrice, unlockRecipe } from '../lib/actions.js';
import { nextUnlock } from '../lib/rank.js';
import { Button, Segmented, Select, Slider, Tag } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { RecipeArt } from '../assets-svg/Food.jsx';
import { useFmt } from '../hooks/useFmt.js';
import { ask } from '../store/ui.js';
import { report } from '../store/quick.js';

function order(g, filter, sort) {
  const list = RECIPES.filter((r) => filter === 'all' || r.kind === filter);
  const key = {
    default: () => 0,
    price: (r) => -E.price(g, r),
    profit: (r) => -(E.price(g, r) - E.recipeCost(r, g)),
    pop: (r) => -(r.pop * (g.pop[r.id] || 1))
  }[sort] || (() => 0);
  return list.slice().sort((a, b) => (g.recipes[b.id] ? 1 : 0) - (g.recipes[a.id] ? 1 : 0) || key(a) - key(b)).map((r) => r.id);
}

const RecipeRow = memo(function RecipeRow({ id }) {
  useG((g) => [g.recipes[id] ? 1 : 0, g.priceMul[id] || 1, Math.round((g.pop[id] || 1) * 100), g.daily.special === id ? 1 : 0, g.level, g.money >= RC[id].unlock ? 1 : 0, Math.round(E.recipeCost(RC[id], G) * 100)].join('|'));
  const f = useFmt();
  const r = RC[id];
  const owned = !!G.recipes[id];
  const special = G.daily.special === id;
  const pm = E.priceMul(G, id);
  const cost = E.recipeCost(r, G);
  const p = E.price(G, r) * (special ? 1.2 : 1);
  const dem = Math.pow(pm, -1.6) * (special ? 1.5 : 1);
  const pop = G.pop[id] || 1;

  const doUnlock = async () => {
    if (G.settings.confirmBuy && r.unlock >= Math.max(1000, G.money * 0.5)) {
      const ok = await ask({ title: 'Unlock ' + r.name + '?', body: 'This costs ' + f.m(r.unlock) + '.', confirm: 'Unlock' });
      if (!ok) return;
    }
    const res = act((g) => unlockRecipe(g, id));
    report(res, r.name + ' unlocked');
  };

  return (
    <div className={'card item' + (owned ? '' : ' lock')}>
      <div className="art"><RecipeArt recipe={r} size={48} /></div>
      <div className="body">
        <div className="row between">
          <strong>{r.name}</strong>
          <span className="gold num">{f.m(p)}</span>
        </div>
        <div className="tags">
          <Tag tone="mute">{r.kind}</Tag>
          {special && <Tag tone="gold">Daily special</Tag>}
          {owned && (pop > 1.05 ? <Tag tone="green"><TrendingUp size={12} /> Trending</Tag> : pop < 0.95 ? <Tag tone="red"><TrendingDown size={12} /> Cooling</Tag> : <Tag tone="mute"><Minus size={12} /> Steady</Tag>)}
        </div>
        {owned ? (
          <>
            <div className="row" style={{ gap: 12 }}>
              <Slider value={pm} min={0.6} max={1.6} step={0.05} label={'Price for ' + r.name} onChange={(v) => act((g) => setPrice(g, id, v))} />
              <span className="num small" style={{ width: 44, textAlign: 'right' }}>x{pm.toFixed(2)}</span>
            </div>
            <div className="row between small">
              <span className={dem >= 1 ? 'green' : 'red'}>Demand {Math.round(dem * 100)}%</span>
              <span className="muted">Cost {f.m(cost)} | Profit {f.m(p - cost)}</span>
            </div>
          </>
        ) : (
          <div className="row between">
            <span className="small muted"><Lock size={12} style={{ display: 'inline', verticalAlign: '-1px' }} /> Level {r.lvl} for {f.m(r.unlock)}</span>
            <Button variant="primary" disabled={G.level < r.lvl} onClick={doUnlock}>Unlock</Button>
          </div>
        )}
      </div>
    </div>
  );
});

function NextUnlock() {
  useG((g) => g.level + '|' + Object.keys(g.recipes).length + '|' + Math.floor(g.money / 50));
  const f = useFmt();
  const nu = nextUnlock(G);
  if (!nu) return null;
  return (
    <div className="card item">
      <div className="art"><RecipeArt recipe={nu} size={48} /></div>
      <div className="body">
        <span className="small muted">Next unlock</span>
        <strong>{nu.name}</strong>
        <span className="small muted">Level {nu.lvl} | {f.m(nu.unlock)}</span>
      </div>
    </div>
  );
}

export default function Menu() {
  const filter = useG((g) => g.settings.filter);
  const sort = useG((g) => g.settings.sortBy);
  const layout = useG((g) => g.settings.cardLayout);
  const ids = useG((g) => order(g, filter, sort).join(','));
  const list = ids ? ids.split(',') : [];
  return (
    <>
      <PageHead icon={BookOpen} title="Menu" sub="Set prices and unlock recipes" />
      <div className="row between wrapf">
        <Segmented value={filter} label="Filter" onChange={(v) => setSetting('filter', v)} options={[{ v: 'all', label: 'All' }, { v: 'burger', label: 'Burgers' }, { v: 'side', label: 'Sides' }, { v: 'drink', label: 'Drinks' }]} />
        <Select value={sort} label="Sort recipes" onChange={(v) => setSetting('sortBy', v)} options={[{ v: 'default', label: 'Default' }, { v: 'price', label: 'Highest price' }, { v: 'profit', label: 'Best profit' }, { v: 'pop', label: 'Most popular' }]} />
      </div>
      <NextUnlock />
      <div className={'list' + (layout === 'grid' ? ' gridl' : '')}>
        {list.map((id) => <RecipeRow key={id} id={id} />)}
      </div>
    </>
  );
}
