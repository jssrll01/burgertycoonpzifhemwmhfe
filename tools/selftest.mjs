import { formatNum, money, formatDur } from '../src/lib/format.js';
import { newGame } from '../src/lib/state.js';
import * as E from '../src/lib/economy.js';
import { step, spawn, manualStep, serveNow, buy } from '../src/lib/engine.js';
import { offlineCalc, applyOffline, unlockRecipe, buyUpgrade, ensureDaily } from '../src/lib/actions.js';
import { pack, parse } from '../src/lib/storage.js';
import { rng } from '../src/lib/util.js';
import { RC } from '../src/data/recipes.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL: ' + m); } };

ok(formatNum(0) === '0', 'format zero');
ok(formatNum(999) === '999', 'format 999');
ok(formatNum(1500) === '1.5K', 'format 1.5K');
ok(formatNum(999999) === '1M', 'format rollover');
ok(formatNum(2.5e9) === '2.5B', 'format B');
ok(formatNum(NaN) === '0' && formatNum(Infinity) === '0', 'format NaN/Infinity guard');
ok(/e/.test(formatNum(1e20)), 'format huge value');
ok(money(-5) === '-$5', 'format negative money');
ok(formatDur(3725) === '1h 02m', 'format duration');

ok(E.basePrice(RC.classic) === 28, 'classic burger price is 28, got ' + E.basePrice(RC.classic));
ok(E.xpNeed(1) === 40 && E.xpNeed(2) === 53, 'xp curve');
ok(E.upgradeCost({ base: 120, growth: 1.2 }, 0) === 120, 'upgrade cost level 0');
ok(E.upgradeCost({ base: 120, growth: 1.2 }, 1) === 144, 'upgrade cost level 1');

const now = Date.now();
ok(E.awaySeconds(now, now + 1e6, now) === 0, 'negative away delta is zero');
ok(E.awaySeconds(now - 1e6, now, now) === 0, 'clock set back gives zero');
ok(E.awaySeconds(now, now - 40 * 86400000, now - 40 * 86400000) === 30 * 86400, 'away is capped at 30 days');

const R = rng(7);
const g = newGame();
ensureDaily(g, '2026-01-01');
g.level = 4; g.money = 4000; g.rating = 4;
g.staff.cook.n = 2; g.staff.cashier.n = 1; g.staff.cleaner.n = 1;
ok(unlockRecipe(g, 'bacon').ok, 'unlock bacon burger');
ok(buyUpgrade(g, 'grill', 3).ok, 'buy grill x3');
let bad = 0, maxQ = 0;
for (let i = 0; i < 18000; i++) {
  const ev = [];
  step(g, 0.1, R, ev);
  if (i % 300 === 0) for (const k of Object.keys(g.inv)) buy(g, k, 30);
  if (!Number.isFinite(g.money) || g.money < 0) bad++;
  if (g.rating < 0 || g.rating > 5 || !Number.isFinite(g.rating)) bad++;
  for (const k in g.inv) if (!(g.inv[k] >= 0)) bad++;
  maxQ = Math.max(maxQ, g.cust.length);
}
ok(bad === 0, 'simulation invariants held, violations: ' + bad);
ok(g.stats.served > 20, 'customers were served in 30 minutes: ' + g.stats.served);
ok(maxQ <= E.queueCap(E.derive(g)), 'queue cap respected');
ok(g.stats.lifetime > 0 && Number.isFinite(g.ipm), 'income is positive and finite');

const m = newGame();
const ev2 = [];
const c = spawn(m, rng(3), E.derive(m));
let guard = 0;
while (!c.ready && guard++ < 200) for (let i = 0; i < c.items.length; i++) manualStep(m, c.id, i, guard % 3 === 0, ev2);
ok(c.ready, 'manual cooking completes an order');
ok(serveNow(m, c.id, ev2).ok && m.stats.served === 1, 'manual serve works');

const mk = () => { const x = newGame(); x.level = 3; x.staff.cook.n = 2; x.staff.cashier.n = 1; return x; };
const o = mk();
const oc = offlineCalc(mk(), 3600);
ok(oc.orders > 0 && Number.isFinite(oc.net) && oc.net >= 0, 'offline earnings positive and finite');
const before = o.money;
const ap = applyOffline(o, 3600, []);
ok(o.money >= before && ap.orders === oc.orders, 'offline earnings applied');
ok(offlineCalc(newGame(), 3600).orders === 0, 'offline needs staff');

const p = pack(g);
const rt = parse(p);
ok(rt.ok && Math.abs(rt.g.money - g.money) < 1e-6 && rt.g.level === g.level, 'save round trip');
const o2 = JSON.parse(p);
const oldp = o2.p;
o2.p = oldp.replace(/"level":\d+/, '"level":99999');
ok(oldp !== o2.p, 'tamper changed the payload');
ok(!parse(JSON.stringify(o2)).ok, 'tampered save rejected');
ok(!parse('not json').ok, 'corrupt save rejected');

console.log('selftest: ' + pass + ' passed, ' + fail + ' failed');
if (fail > 0) throw new Error(fail + ' selftest check(s) failed');
