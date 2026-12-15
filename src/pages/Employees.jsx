import { memo } from 'react';
import { Users, ChefHat, Banknote, Utensils, Sparkles, ClipboardList, Megaphone } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act, setSetting } from '../store/play.js';
import { ROLES, ROLE, MAX_STAFF_LV } from '../data/employees.js';
import * as E from '../lib/economy.js';
import { hire, train } from '../lib/actions.js';
import { Bar, Button, Tag, Toggle } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { useFmt } from '../hooks/useFmt.js';
import { report } from '../store/quick.js';

const ICON = { cook: ChefHat, cashier: Banknote, server: Utensils, cleaner: Sparkles, manager: ClipboardList, marketer: Megaphone };

const RoleCard = memo(function RoleCard({ id }) {
  const r = ROLE[id];
  useG((g) => {
    const s = g.staff[id];
    return [s.n, s.lv, g.level >= r.lvl ? 1 : 0, g.money >= E.hireCost(r, s.n) ? 1 : 0, g.money >= E.trainCost(r, s.lv) ? 1 : 0].join('|');
  });
  const f = useFmt();
  const s = G.staff[id];
  const I = ICON[id];
  const locked = G.level < r.lvl;
  const wage = r.wage * (1 + 0.15 * (s.lv - 1));
  return (
    <div className={'card sec' + (locked ? ' lock' : '')}>
      <div className="item">
        <span className="ico"><I size={20} /></span>
        <div className="body">
          <div className="row between">
            <strong>{r.name}</strong>
            <Tag tone="mute">{s.n} / {r.max}</Tag>
          </div>
          <span className="small muted">{r.desc}</span>
          <div className="row between small">
            <span>Skill level <b className="num">{s.lv}</b> / {MAX_STAFF_LV}</span>
            <span className="muted">Wage {f.m(wage)}/min each</span>
          </div>
          <Bar value={s.lv / MAX_STAFF_LV} tone="gold" />
        </div>
      </div>
      {locked ? (
        <span className="small muted">Unlocks at level {r.lvl}</span>
      ) : (
        <div className="row between wrapf">
          <Button variant="primary" disabled={s.n >= r.max || G.money < E.hireCost(r, s.n)} onClick={() => report(act((g) => hire(g, id)), 'Hired a ' + r.name.toLowerCase())}>
            {s.n >= r.max ? 'Team full' : 'Hire ' + f.m(E.hireCost(r, s.n))}
          </Button>
          <Button disabled={s.n < 1 || s.lv >= MAX_STAFF_LV || G.money < E.trainCost(r, s.lv)} onClick={() => report(act((g) => train(g, id)), r.name + ' training complete')}>
            {s.lv >= MAX_STAFF_LV ? 'Fully trained' : 'Train ' + f.m(E.trainCost(r, s.lv))}
          </Button>
        </div>
      )}
    </div>
  );
});

export default function Employees() {
  const sig = useG((g) => Math.round(E.wagesPerSec(g) * 600) + '|' + Math.round(g.morale) + '|' + Math.round(g.ipm) + '|' + ROLES.reduce((a, r) => a + g_n(g, r.id), 0));
  const auto = useG((g) => g.settings.autoServe);
  const f = useFmt();
  const [wage10, morale, ipm, total] = sig.split('|').map(Number);
  const wage = wage10 / 10;
  return (
    <>
      <PageHead icon={Users} title="Employees" sub={total + ' on the roster'} />
      <div className="card sec">
        <div className="grid2">
          <div className="stat"><b>{f.m(wage)}</b><span>Wages per minute</span></div>
          <div className="stat"><b className={ipm - wage >= 0 ? 'green' : 'red'}>{f.m(ipm - wage)}</b><span>Income after wages</span></div>
        </div>
        <div className="row between small"><span>Staff morale</span><span className="num">{morale}%</span></div>
        <Bar value={morale / 100} tone={morale < 30 ? 'red' : ''} />
        <p className="small muted">Morale falls when the queue stays crowded and recovers when it calms down. Low morale slows your cooks.</p>
        <div className="setrow">
          <div className="lab"><div>Auto-serve</div><div className="small muted">Staff serve finished orders automatically</div></div>
          <Toggle on={auto} label="Auto-serve" onChange={(v) => setSetting('autoServe', v)} />
        </div>
      </div>
      <div className="list">
        {ROLES.map((r) => <RoleCard key={r.id} id={r.id} />)}
      </div>
    </>
  );
}

function g_n(g, id) { return g.staff[id] ? g.staff[id].n : 0; }
