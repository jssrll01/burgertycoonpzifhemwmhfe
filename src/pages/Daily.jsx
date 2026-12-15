import { CalendarCheck, Gift, Check } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { act } from '../store/play.js';
import { claimDaily, claimLogin } from '../lib/actions.js';
import { challengeText, loginReward } from '../data/challenges.js';
import { RC } from '../data/recipes.js';
import { dayNum } from '../lib/util.js';
import { Bar, Button, Tag } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';
import { useFmt } from '../hooks/useFmt.js';

export default function Daily() {
  useG((g) => g.daily.date + '|' + g.login.last + '|' + g.login.streak + '|' + Object.keys(g.daily.claimed).length + '|' + Math.floor(g.stats.playTime / 2));
  const f = useFmt();
  const g = G;
  const today = g.daily.date;
  const claimed = g.login.last === today;
  const cons = g.login.last && today && dayNum(today) - dayNum(g.login.last) === 1;
  const idx = claimed ? (g.login.streak - 1) % 7 : cons ? g.login.streak % 7 : 0;
  const sp = RC[g.daily.special];
  return (
    <>
      <PageHead icon={CalendarCheck} title="Daily Challenges" sub={today ? 'Resets at local midnight | ' + today : ''} />
      <div className="card sec">
        <div className="row between">
          <h3>Login bonus</h3>
          <Tag tone="gold">Streak {g.login.streak}</Tag>
        </div>
        <div className="cal">
          {Array.from({ length: 7 }, (_, i) => {
            const done = claimed ? i <= idx : i < idx;
            const on = !claimed && i === idx;
            return (
              <div key={i} className={'day' + (on ? ' on' : '') + (done ? ' done' : '')}>
                <span className="muted">Day {i + 1}</span>
                {done ? <Check size={16} className="green" /> : <Gift size={16} className={on ? 'gold' : 'muted'} />}
                <span className="num gold">{f.n(loginReward(i, g.level))}</span>
              </div>
            );
          })}
        </div>
        <Button variant="gold" className="full" disabled={claimed || !today} onClick={() => act((gm, ev) => claimLogin(gm, ev))}>
          {claimed ? 'Come back tomorrow' : 'Claim ' + f.m(loginReward(idx, g.level))}
        </Button>
      </div>
      {sp && (
        <div className="card row between">
          <div><span className="small muted">Daily special</span><h3>{sp.name}</h3></div>
          <Tag tone="gold">+20% price, +50% demand</Tag>
        </div>
      )}
      <section className="sec">
        <h2>Today's goals</h2>
        <div className="list">
          {(g.daily.list || []).map((c) => {
            const cur = c.key === 'rating' ? g.rating : g.daily.progress[c.key] || 0;
            const done = cur >= c.goal;
            const got = !!g.daily.claimed[c.id];
            return (
              <div key={c.id} className="card item">
                <div className="body">
                  <div className="row between">
                    <strong>{challengeText(c, f.m)}</strong>
                    {got && <Tag tone="green"><Check size={12} /> Claimed</Tag>}
                  </div>
                  <Bar value={Math.min(1, cur / c.goal)} tone="gold" />
                  <div className="row between small">
                    <span className="muted num">{c.key === 'rating' ? cur.toFixed(1) : f.n(Math.min(cur, c.goal))} / {f.n(c.goal)}</span>
                    <span className="gold num">{f.m(c.reward)}</span>
                  </div>
                </div>
                {done && !got && <Button variant="gold" onClick={() => act((gm, ev) => claimDaily(gm, c.id, ev))}>Claim</Button>}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
