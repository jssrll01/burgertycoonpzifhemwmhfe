import { INGREDIENTS } from '../data/ingredients.js';
import { RECIPES, RC } from '../data/recipes.js';
import { TYPES, TYPE } from '../data/customers.js';
import { ACH, getStat } from '../data/achievements.js';
import * as E from './economy.js';
import { clamp, weighted } from './util.js';

const NAMES = {
  burger: ['Grill patty', 'Toast bun', 'Add toppings', 'Add sauce', 'Wrap and serve'],
  side: ['Fry', 'Pack'],
  drink: ['Pour']
};
export const stepsOf = (r) => NAMES[r.kind].length;
export function stepLabel(r, done) {
  const a = NAMES[r.kind];
  return a[Math.min(a.length - 1, Math.floor((done / r.prep) * a.length))];
}
const bump = (g, k, n) => { g.daily.progress[k] = (g.daily.progress[k] || 0) + n; };

export function addXp(g, n, ev) {
  g.xp += n;
  while (g.xp >= E.xpNeed(g.level)) {
    g.xp -= E.xpNeed(g.level);
    g.level++;
    const bonus = g.level * 50;
    g.money += bonus;
    ev.push({ k: 'level', v: g.level, bonus });
  }
}
function rate(g, s, w) { for (let i = 0; i < w; i++) g.rating = clamp(g.rating * 0.95 + s * 0.05, 0, 5); }

export function buy(g, id, want) {
  const d = E.derive(g);
  const have = g.inv[id] || 0;
  let n = Math.min(Math.floor(want), E.capOf(d) - have);
  if (!(n > 0)) return { ok: false, reason: 'space' };
  const unit = E.ingCost(g, id);
  const cost = (k) => unit * k * (1 - E.bulkDisc(k));
  while (n > 0 && cost(n) > g.money) n--;
  if (n <= 0) return { ok: false, reason: 'money' };
  const c = cost(n);
  g.money -= c; g.inv[id] = have + n; g.stats.spentIngr += c;
  return { ok: true, n, cost: c };
}

function tryStart(g, it) {
  const r = RC[it.r];
  for (const k in r.ing) if ((g.inv[k] || 0) < r.ing[k]) return false;
  for (const k in r.ing) g.inv[k] -= r.ing[k];
  it.started = true; it.blocked = false; it.cost = E.recipeCost(r, g);
  return true;
}

function finishItem(it, r) {
  it.ready = true; it.done = r.prep;
  return r.kind === 'burger' && (it.perf || 0) >= 3;
}

export function spawn(g, R, d, forceType) {
  const unlocked = RECIPES.filter((r) => g.recipes[r.id]);
  if (!unlocked.length) return null;
  const ty = forceType ? TYPE[forceType] : weighted(R, TYPES.filter((t) => g.level >= t.lvl && !t.event), (t) => t.w);
  const n = ty.min + Math.floor(R() * (ty.max - ty.min + 1));
  const items = [];
  for (let k = 0; k < n; k++) {
    const burgers = unlocked.filter((r) => r.kind === 'burger');
    const pool = k === 0 && burgers.length ? burgers : unlocked;
    const r = weighted(R, pool, (x) => {
      const p = E.price(g, x);
      return E.demand(g, x) * (ty.id === 'student' ? 1 / Math.sqrt(p) : ty.id === 'critic' || ty.id === 'vip' ? Math.sqrt(p) : 1);
    });
    items.push({ r: r.id, done: 0, started: false, ready: false, blocked: false, cost: 0, perf: 0 });
  }
  const work = items.reduce((a, i) => a + RC[i.r].prep, 0);
  const pat = ty.pat + work * 1.5;
  const c = { id: g.nextId++, t: ty.id, items, pat, max: pat, ready: false, slip: false };
  g.cust.push(c);
  return c;
}

function serve(g, c, ev, d) {
  const ty = TYPE[c.t];
  let rev = 0, cost = 0;
  for (const it of c.items) {
    const r = RC[it.r];
    const p = E.itemPrice(g, r, d);
    rev += p; cost += it.cost;
    g.stats.sold[r.id] = (g.stats.sold[r.id] || 0) + 1;
    g.stats.profit[r.id] = (g.stats.profit[r.id] || 0) + p - it.cost;
  }
  const frac = clamp(c.pat / c.max, 0, 1);
  rev = rev * ty.mult * (1 + Math.min(0.5, g.combo * 0.02)) * (0.85 + 0.15 * d.quality);
  const tip = rev * ty.tip * frac * (0.5 + g.rating / 5);
  const total = rev + tip;
  g.money += total; g.stats.lifetime += total; g.stats.runEarned += total; g.stats.tips += tip; g.stats.served++;
  g.inc.acc += total;
  g.clean = Math.max(0, g.clean - 1.2);
  const sample = 5 * clamp(0.4 * frac + 0.2 * (c.slip ? 0.5 : 1) + 0.2 * d.quality + 0.1 * (g.clean / 100) + 0.1 * d.ambience, 0, 1);
  rate(g, sample, c.t === 'critic' ? 3 : 1);
  if (c.t === 'critic') g.stats.critics++;
  addXp(g, 4 + c.items.length * 3 + (ty.xp || 0), ev);
  const i = g.cust.indexOf(c);
  if (i >= 0) g.cust.splice(i, 1);
  bump(g, 'served', 1); bump(g, 'earned', total); bump(g, 'tips', tip);
  ev.push({ k: 'coin', v: total, t: c.t });
}

function lose(g, c, ev) {
  g.stats.lost++; g.combo = 0; rate(g, 0.5, 1);
  ev.push({ k: 'lost', t: c.t });
}

export function manualStep(g, cid, idx, perfect, ev) {
  const c = g.cust.find((x) => x.id === cid);
  if (!c) return { ok: false, reason: 'gone' };
  const it = c.items[idx];
  if (!it || it.ready) return { ok: false, reason: 'done' };
  if (!it.started && !tryStart(g, it)) { it.blocked = true; c.slip = true; return { ok: false, reason: 'stock' }; }
  const r = RC[it.r], d = E.derive(g);
  it.blocked = false;
  it.done += (r.prep / stepsOf(r)) * (perfect ? 1.6 : 1) * d.speed[r.kind];
  if (perfect) {
    it.perf = (it.perf || 0) + 1;
    g.combo++; g.comboT = 4;
    g.stats.bestCombo = Math.max(g.stats.bestCombo, g.combo);
    ev.push({ k: 'perfect' });
  } else ev.push({ k: 'tap' });
  if (it.done >= r.prep) {
    if (finishItem(it, r)) { g.stats.perfect++; bump(g, 'perfect', 1); }
    ev.push({ k: 'ready', r: it.r });
  }
  c.ready = c.items.every((i) => i.ready);
  return { ok: true, ready: it.ready };
}

export function serveNow(g, cid, ev) {
  const c = g.cust.find((x) => x.id === cid);
  if (!c || !c.ready) return { ok: false, reason: 'gone' };
  serve(g, c, ev, E.derive(g));
  return { ok: true };
}

function autoCook(g, dt, d) {
  if (d.cooks <= 0) return;
  const maxUse = Math.min(d.cooks, d.slots);
  let used = 0;
  for (const c of g.cust) {
    for (const it of c.items) {
      if (used >= maxUse) return;
      if (it.ready) continue;
      if (!it.started && !tryStart(g, it)) { it.blocked = true; c.slip = true; continue; }
      it.blocked = false;
      const r = RC[it.r];
      it.done += dt * d.cookRate * d.speed[r.kind];
      used++;
      if (it.done >= r.prep && finishItem(it, r)) { g.stats.perfect++; bump(g, 'perfect', 1); }
    }
  }
}

function marketShift(g, R, ev) {
  g.market = {};
  for (let i = 0; i < 2; i++) {
    const ing = INGREDIENTS[Math.floor(R() * INGREDIENTS.length)];
    g.market[ing.id] = Math.round((0.7 + R() * 0.7) * 100) / 100;
  }
  ev.push({ k: 'market' });
}

function restock(g, d) {
  const cap = E.capOf(d);
  for (const i of INGREDIENTS) {
    const have = g.inv[i.id] || 0;
    if (have < cap * 0.25) buy(g, i.id, Math.floor(cap * 0.6) - have);
  }
}

function timers(g, dt, R, ev, d) {
  const e = g.ev, qc = E.queueCap(d);
  if (g.comboT > 0) { g.comboT -= dt; if (g.comboT <= 0) g.combo = 0; }
  e.rush = Math.max(0, e.rush - dt); e.boost = Math.max(0, e.boost - dt);
  if ((e.rushIn -= dt) <= 0) { e.rushIn = 240 + R() * 240; if (g.level >= 2) { e.rush = 45; ev.push({ k: 'rush' }); } }
  if ((e.boostIn -= dt) <= 0) { e.boostIn = 600 + R() * 400; if (g.level >= 3) { e.boost = 30; ev.push({ k: 'boost' }); } }
  if ((e.criticIn -= dt) <= 0) {
    e.criticIn = 420 + R() * 300;
    if (g.level >= 3 && g.cust.length < qc) { spawn(g, R, d, 'critic'); ev.push({ k: 'critic' }); }
  }
  if (!(e.lucky > 0) && (e.luckyIn -= dt) <= 0) {
    e.luckyIn = 300 + R() * 400;
    e.lucky = Math.round(Math.max(25, Math.max(0.2, g.ipm / 60) * (60 + R() * 60)));
    ev.push({ k: 'lucky' });
  }
  if ((e.marketIn -= dt) <= 0) { e.marketIn = 200 + R() * 200; marketShift(g, R, ev); }
  if ((g.popIn -= dt) <= 0) {
    g.popIn = 150;
    for (const r of RECIPES) g.pop[r.id] = clamp((g.pop[r.id] || 1) + (R() - 0.5) * 0.2, 0.7, 1.3);
  }
  g.clean = clamp(g.clean + d.cleanRate * dt, 0, 100);
  g.morale = clamp(g.morale + (g.cust.length / qc > 0.8 ? -0.4 : 0.15) * dt, 0, 100);
  const w = Math.min(g.money, d.wps * dt);
  g.money -= w; g.stats.wages += w;
  if (d.auto && g.settings.autoRestock && (g.restockT -= dt) <= 0) { g.restockT = 1; restock(g, d); }
  if (g.settings.spoilage && (g.spoilT -= dt) <= 0) {
    g.spoilT = 60;
    for (const i of INGREDIENTS) if (i.perish) g.inv[i.id] = Math.max(0, (g.inv[i.id] || 0) - Math.ceil((g.inv[i.id] || 0) * 0.03));
  }
  if ((g.rhT -= dt) <= 0) {
    g.rhT = 30; g.ratingHist.push(Math.round(g.rating * 100) / 100);
    if (g.ratingHist.length > 120) g.ratingHist.shift();
  }
  if ((g.achT -= dt) <= 0) {
    g.achT = 2;
    for (const a of ACH) if (!g.ach[a.id] && getStat(g, a.key) >= a.goal) { g.ach[a.id] = 1; ev.push({ k: 'ach', name: a.name }); }
  }
  const inc = g.inc;
  inc.t += dt;
  while (inc.t >= 1) {
    inc.t -= 1; inc.win.push(inc.acc); inc.hacc += inc.acc; inc.acc = 0;
    if (inc.win.length > 60) inc.win.shift();
    if (++inc.ht >= 60) { inc.ht = 0; inc.hist.push(Math.round(inc.hacc)); inc.hacc = 0; if (inc.hist.length > 120) inc.hist.shift(); }
  }
}

export function step(g, dt, R, ev) {
  const d = E.derive(g);
  g.stats.playTime += dt;
  timers(g, dt, R, ev, d);
  g.arrAcc += E.arrivalRate(g, d) * dt;
  const qc = E.queueCap(d);
  while (g.arrAcc >= 1) { g.arrAcc -= 1; if (g.cust.length < qc) spawn(g, R, d); }
  autoCook(g, dt, d);
  for (const c of g.cust) {
    const blocked = c.items.some((i) => i.blocked && !i.ready);
    c.ready = c.items.every((i) => i.ready);
    c.pat -= dt * (blocked ? 1.5 : 1) * (c.ready ? 0.5 : 1);
  }
  if (g.settings.autoServe && d.serveRate > 0) {
    g.serveAcc += d.serveRate * dt;
    while (g.serveAcc >= 1) {
      const c = g.cust.find((x) => x.ready);
      if (!c) { g.serveAcc = 0; break; }
      g.serveAcc -= 1;
      serve(g, c, ev, d);
    }
  } else g.serveAcc = 0;
  for (let i = g.cust.length - 1; i >= 0; i--) {
    if (g.cust[i].pat <= 0) { const c = g.cust[i]; g.cust.splice(i, 1); lose(g, c, ev); }
  }
  if (!Number.isFinite(g.money) || g.money < 0) g.money = Number.isFinite(g.money) ? 0 : 0;
  g.money = Math.min(g.money, 1e300);
  const win = g.inc.win;
  g.ipm = win.length ? (win.reduce((a, b) => a + b, 0) / win.length) * 60 : 0;
  if (g.ipm > g.stats.bestIpm) g.stats.bestIpm = g.ipm;
}
