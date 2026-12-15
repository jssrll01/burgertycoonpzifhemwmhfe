// Economy formulas (verified by tools/selftest.mjs)
// price        = round(sum(ingredientCost*qty) * 2.6 * (1 + 0.03*unlockLevel) + 0.5*prepSeconds)
// itemPrice    = price * priceSlider * dailySpecial(1.2) * saleMul
// demand       = popularity * trend * priceSlider^-1.6 * special(1.5)
// arrivals/sec = (0.09 + 0.008*level) * (0.6 + 0.2*rating) * marketing * place * tables * rush
// upgradeCost  = round(base * growth^level)     xpToNext = round(40 * 1.32^(level-1))
// hire         = round(hire * 1.7^count)        train = round(train * 1.55^(level-1))
// wage/min     = wage * (1 + 0.15*(level-1))
// satisfaction = 5 * (0.4*patienceLeft + 0.2*accuracy + 0.2*quality + 0.1*clean + 0.1*ambience)
// offline      = min(away, cap) * min(demand, staffCapacity) * efficiency, limited by stock
import { ING, BASE_CAP } from '../data/ingredients.js';
import { ROLES } from '../data/employees.js';
import { RC } from '../data/recipes.js';
import { clamp, num } from './util.js';

export const xpNeed = (l) => Math.round(40 * Math.pow(1.32, l - 1));
export const upgradeCost = (u, lvl) => Math.round(u.base * Math.pow(u.growth, lvl));
export function bulkCost(u, from, n) {
  let c = 0;
  for (let i = 0; i < n; i++) c += upgradeCost(u, from + i);
  return c;
}
export function maxBuy(u, from, money) {
  let n = 0, c = 0;
  while (from + n < u.max) {
    const next = upgradeCost(u, from + n);
    if (c + next > money) break;
    c += next; n++;
  }
  return n;
}
export const hireCost = (r, count) => Math.round(r.hire * Math.pow(1.7, count));
export const trainCost = (r, lv) => Math.round(r.train * Math.pow(1.55, lv - 1));
export const bulkDisc = (n) => (n >= 50 ? 0.1 : n >= 20 ? 0.05 : 0);
export const priceMul = (g, id) => g.priceMul[id] || 1;

export function basePrice(r) {
  let c = 0;
  for (const k in r.ing) c += ING[k].cost * r.ing[k];
  return Math.max(1, Math.round(c * 2.6 * (1 + 0.03 * r.lvl) + r.prep * 0.5));
}
export const price = (g, r) => basePrice(r) * priceMul(g, r.id);
export const itemPrice = (g, r, d) => price(g, r) * (g.daily.special === r.id ? 1.2 : 1) * d.saleMul;
export function demand(g, r) {
  return r.pop * (g.pop[r.id] || 1) * Math.pow(priceMul(g, r.id), -1.6) * (g.daily.special === r.id ? 1.5 : 1);
}
export function ingCost(g, id) {
  const disc = 0.05 * num(g.up.supplier, 0);
  return ING[id].cost * (g.market[id] || 1) * (1 - disc);
}
export function recipeCost(r, g) {
  let c = 0;
  for (const k in r.ing) c += ingCost(g, k) * r.ing[k];
  return c;
}
export const capOf = (d) => Math.round(BASE_CAP * d.capMul);

export function wagesPerSec(g) {
  let w = 0;
  for (const r of ROLES) { const s = g.staff[r.id]; if (s) w += (s.n * r.wage * (1 + 0.15 * (s.lv - 1))) / 60; }
  return w;
}

export function derive(g) {
  const lv = (id) => num(g.up[id], 0);
  const st = (id) => g.staff[id] || { n: 0, lv: 1 };
  const power = (id) => 1 + 0.15 * (st(id).lv - 1);
  const mgr = Math.min(2, 1 + 0.05 * st('manager').n * st('manager').lv);
  const moraleMul = 0.75 + 0.25 * clamp(g.morale / 100, 0, 1);
  const tables = 2 + lv('tables');
  return {
    speed: { burger: 1 + 0.1 * lv('grill'), side: 1 + 0.1 * lv('fryer'), drink: 1 + 0.1 * lv('drinks') },
    quality: clamp(0.7 + 0.012 * lv('toaster') + 0.004 * g.level, 0, 1),
    slots: 2 + Math.floor(lv('prep') / 2),
    capMul: 1 + 0.12 * lv('fridge'),
    saleMul: (1 + 0.03 * lv('register')) * (1 + 0.2 * lv('branch')) * (1 + 0.15 * g.franchise.points) * (g.ev.boost > 0 ? 2 : 1),
    tables,
    ambience: clamp(0.4 + 0.06 * lv('decor') + 0.01 * tables + (lv('outdoor') ? 0.05 : 0), 0, 1),
    cooks: st('cook').n,
    cookRate: st('cook').n > 0 ? power('cook') * mgr * moraleMul : 0,
    serveRate: (st('cashier').n * power('cashier') + st('server').n * power('server') * 1.1 + st('cook').n * 0.15) * 0.5 * mgr,
    cleanRate: st('cleaner').n * power('cleaner') * 0.35,
    wps: wagesPerSec(g), mgr, moraleMul,
    offCap: 7200 + 1800 * lv('offline'),
    auto: lv('autorestock') > 0
  };
}

export function arrivalRate(g, d) {
  const mk = 1 + 0.08 * num(g.up.marketing, 0) + 0.1 * g.staff.marketer.n * g.staff.marketer.lv;
  const rep = 0.6 + 0.2 * clamp(g.rating, 0, 5);
  const place = 1 + 0.15 * (g.up.outdoor ? 1 : 0) + 0.1 * num(g.up.drivethru, 0);
  const tbl = Math.min(1.6, 0.8 + 0.05 * d.tables);
  return (0.09 + 0.008 * g.level) * rep * mk * place * tbl * (g.ev.rush > 0 ? 2 : 1);
}
export const queueCap = (d) => Math.min(14, 4 + Math.floor(d.tables / 2));
export const franchiseGain = (g) => Math.floor(Math.sqrt(Math.max(0, g.stats.runEarned) / 50000));

export function lowStock(g) {
  const need = new Set();
  for (const id in g.recipes) { const r = RC[id]; if (g.recipes[id] && r) for (const k in r.ing) need.add(k); }
  return [...need].filter((k) => (g.inv[k] || 0) < 6);
}

export function awaySeconds(now, last, maxSeen) {
  const a = (now - last) / 1000;
  if (!Number.isFinite(a) || a < 0) return 0;
  if (now < maxSeen - 300000) return 0;
  return Math.min(a, 30 * 86400);
}
