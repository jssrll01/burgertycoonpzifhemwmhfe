import { memo } from 'react';
import { Droplets, Gift, Timer, TrendingUp, Wrench, ShoppingBasket, Store, Target } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act } from '../store/play.js';
import { cleanTap, claimLucky } from '../lib/actions.js';
import { xpNeed, derive, queueCap } from '../lib/economy.js';
import { rankOf, nextRank, nextUnlock } from '../lib/rank.js';
import { HOME_STATS, DEFAULT_HOME } from '../lib/homeStats.js';
import { RC } from '../data/recipes.js';
import { Bar, Button, Tag } from '../components/ui.jsx';
import Stars from '../components/Stars.jsx';
import PageHead from '../components/PageHead.jsx';
import { useFmt } from '../hooks/useFmt.js';
import { CustomerArt } from '../assets-svg/Characters.jsx';
import { GrillArt, FryerArt, DrinkArt, CounterArt, TableArt, PlantArt } from '../assets-svg/Furniture.jsx';
import { quickBuy, restockLow } from '../store/quick.js';
import { sfx } from '../lib/audio.js';

const RAW = {
  ipm: (g) => Math.round(g.ipm),
  rating: (g) => Math.round(g.rating * 10) / 10,
  served: (g) => g.stats.served,
  clean: (g) => Math.round(g.clean),
  morale: (g) => Math.round(g.morale),
  combo: (g) => g.combo,
  tips: (g) => Math.floor(g.stats.tips),
  queue: (g) => g.cust.length
};

const Tile = memo(function Tile({ id }) {
  const v = useG((g) => RAW[id](g));
  const f = useFmt();
  const def = HOME_STATS.find((s) => s.id === id);
  let body;
  if (id === 'ipm') body = f.m(v) + '/min';
  else if (id === 'tips') body = f.m(v);
  else if (id === 'rating') body = <span className="row" style={{ gap: 6 }}><Stars value={v} size={13} /><span className="num">{v.toFixed(1)}</span></span>;
  else if (id === 'clean' || id === 'morale') body = v + '%';
  else if (id === 'queue') body = v + ' / ' + queueCap(derive(G));
  else body = f.n(v);
  return <div className="stat"><b>{body}</b><span>{def ? def.label : id}</span></div>;
});

const Scene = memo(function Scene() {
  const lay = useG((g) => [g.up.tables || 0, g.up.decor || 0, g.up.outdoor || 0, g.up.drivethru || 0, g.up.grill || 0, g.up.fryer || 0].join(','));
  const sig = useG((g) => g.cust.slice(0, 8).map((c) => c.id + ':' + c.t + ':' + (c.pat / c.max > 0.5 ? 'happy' : c.pat / c.max > 0.25 ? 'ok' : 'angry')).join(','));
  const anim = useG((g) => g.settings.custAnim);
  const [tb, dc, od, dt, gr, fr] = lay.split(',').map(Number);
  const tables = Math.min(2 + tb, 10);
  const grills = Math.min(4, 1 + Math.floor(gr / 10));
  const fryers = Math.min(3, 1 + Math.floor(fr / 15));
  const plants = dc > 0 ? Math.min(3, Math.ceil(dc / 3)) : 0;
  const people = sig ? sig.split(',') : [];
  return (
    <div className="card scene" aria-label="Restaurant layout">
      <div className="sc-row sc-queue">
        {people.map((p) => {
          const [id, t, m] = p.split(':');
          return <div key={id} className={anim ? 'walk' : ''}><CustomerArt type={t} mood={m} seed={Number(id)} size={40} /></div>;
        })}
        {!people.length && <span className="muted small">No customers waiting</span>}
      </div>
      <div className="sc-row sc-floor">
        {Array.from({ length: grills }, (_, i) => <GrillArt key={'g' + i} size={52} />)}
        {Array.from({ length: fryers }, (_, i) => <FryerArt key={'f' + i} size={52} />)}
        <DrinkArt size={52} />
        <CounterArt size={64} />
      </div>
      <div className="sc-row sc-floor">
        {Array.from({ length: tables }, (_, i) => <TableArt key={'t' + i} size={40} />)}
        {Array.from({ length: plants }, (_, i) => <PlantArt key={'p' + i} size={36} />)}
      </div>
      <div className="tags">
        <Tag tone="mute">{2 + tb} tables</Tag>
        {od > 0 && <Tag tone="mute">Outdoor seating</Tag>}
        {dt > 0 && <Tag tone="mute">Drive-thru x{dt}</Tag>}
        {dc > 0 && <Tag tone="mute">Decor {dc}</Tag>}
      </div>
    </div>
  );
});

const Events = memo(function Events() {
  const sig = useG((g) => Math.ceil(g.ev.rush) + '|' + Math.ceil(g.ev.boost) + '|' + g.ev.lucky + '|' + g.daily.special);
  const f = useFmt();
  const [rush, boost, lucky, special] = sig.split('|');
  return (
    <div className="events" aria-live="polite">
      {Number(rush) > 0 && <Tag><Timer size={12} /> Rush hour {rush}s</Tag>}
      {Number(boost) > 0 && <Tag tone="gold"><TrendingUp size={12} /> Double income {boost}s</Tag>}
      {special && RC[special] && <Tag tone="gold">Special: {RC[special].name}</Tag>}
      {Number(lucky) > 0 && (
        <Button variant="gold" onClick={() => act((g, ev) => claimLucky(g, ev))}><Gift size={16} /> Claim {f.m(Number(lucky))}</Button>
      )}
    </div>
  );
});

function LevelCard() {
  const sig = useG((g) => g.level + '|' + Math.floor(g.xp) + '|' + Object.keys(g.recipes).length);
  const [lv, xp] = sig.split('|').map(Number);
  const need = xpNeed(lv);
  const nr = nextRank(lv);
  const nu = nextUnlock(G);
  return (
    <div className="card sec">
      <div className="row between">
        <div>
          <h3>{rankOf(lv)}</h3>
          <div className="small muted">Level {lv}</div>
        </div>
        <span className="num small muted">{xp} / {need} XP</span>
      </div>
      <Bar value={xp / need} />
      <div className="small muted row" style={{ gap: 6, alignItems: 'flex-start' }}>
        <Target size={14} style={{ flex: 'none', marginTop: 2 }} />
        <span>
          {nu ? 'Next recipe: ' + nu.name + ' at level ' + nu.lvl + '. ' : 'All recipes unlocked. '}
          {nr ? 'Next rank: ' + nr[1] + ' at level ' + nr[0] + '.' : 'Top rank reached.'}
        </span>
      </div>
    </div>
  );
}

function Stats() {
  const hs = useG((g) => g.settings.homeStats || DEFAULT_HOME);
  const ids = hs.split(',').filter((x) => RAW[x]).slice(0, 6);
  return <div className="grid2">{ids.map((id) => <Tile key={id} id={id} />)}</div>;
}

function Actions() {
  const hints = useG((g) => g.settings.hints);
  return (
    <div className="card sec">
      <div className="row wrapf">
        <Button onClick={() => { act((g) => cleanTap(g)); sfx('tap'); }}><Droplets size={16} /> Clean</Button>
        <Button variant="primary" onClick={() => quickBuy()}><Wrench size={16} /> Quick buy</Button>
        <Button onClick={() => restockLow()}><ShoppingBasket size={16} /> Restock</Button>
      </div>
      {hints && <p className="small muted">Open the Kitchen tab to cook orders by hand. Hire cooks and cashiers to automate them.</p>}
    </div>
  );
}

export default function Home() {
  const name = useG((g) => g.settings.name);
  return (
    <>
      <PageHead icon={Store} title={name || 'Restaurant'} sub="Your restaurant at a glance" />
      <LevelCard />
      <Scene />
      <Events />
      <Stats />
      <Actions />
    </>
  );
}
