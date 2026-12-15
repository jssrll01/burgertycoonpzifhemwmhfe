import { RECIPES, RC } from '../data/recipes.js';
import { INGREDIENTS } from '../data/ingredients.js';
import { TYPES } from '../data/customers.js';
import { UP, UPGRADES } from '../data/equipment.js';
import { ROLE, MAX_STAFF_LV } from '../data/employees.js';
import { AMAP } from '../data/achievements.js';
import { getDailyChallenges, loginReward } from '../data/challenges.js';
import { newGame } from './state.js';
import * as E from './economy.js';
import { addXp, buy } from './engine.js';
import { clamp, rng, hashStr, pick, dayNum } from './util.js';

export { buy };
const fail = (reason) => ({ ok: false, reason });

export function unlockRecipe(g, id) {
  const r = RC[id];
  if (!r) return fail('nope');
  if (g.recipes[id]) return fail('owned');
  if (g.level < r.lvl) return fail('level');
  if (g.money < r.unlock) return fail('money');
  g.money -= r.unlock; g.stats.spentOther += r.unlock; g.recipes[id] = 1;
  return { ok: true };
}

export function buyUpgrade(g, id, n) {
  const u = UP[id];
  if (!u) return fail('nope');
  const l = g.up[id] || 0;
  if (g.level < u.minLevel) return fail('level');
  if (l >= u.max) return fail('max');
  const k = n === 'max' ? E.maxBuy(u, l, g.money) : Math.min(n, u.max - l);
  if (k <= 0) return fail('money');
  const c = E.bulkCost(u, l, k);
  if (c > g.money) return fail('money');
  g.money -= c; g.stats.spentOther += c; g.up[id] = l + k;
  return { ok: true, n: k, cost: c };
}

export function autoBuy(g) {
  let best = null, bc = Infinity;
  for (const u of UPGRADES) {
    const l = g.up[u.id] || 0;
    if (l >= u.max || g.level < u.minLevel) continue;
    const c = E.upgradeCost(u, l);
    if (c < bc && c <= g.money) { bc = c; best = u; }
  }
  if (best) buyUpgrade(g, best.id, 1);
}

export function hire(g, id) {
  const r = ROLE[id], s = g.staff[id];
  if (!r || !s) return fail('nope');
  if (g.level < r.lvl) return fail('level');
  if (s.n >= r.max) return fail('max');
  const c = E.hireCost(r, s.n);
  if (g.money < c) return fail('money');
  g.money -= c; g.stats.spentOther += c; s.n++;
  return { ok: true, cost: c };
}

export function train(g, id) {
  const r = ROLE[id], s = g.staff[id];
  if (!r || !s || s.n < 1) return fail('nope');
  if (s.lv >= MAX_STAFF_LV) return fail('max');
  const c = E.trainCost(r, s.lv);
  if (g.money < c) return fail('money');
  g.money -= c; g.stats.spentOther += c; s.lv++;
  return { ok: true, cost: c };
}

export function setPrice(g, id, m) {
  if (!RC[id]) return fail('nope');
  g.priceMul[id] = clamp(Math.round(m * 20) / 20, 0.6, 1.6);
  return { ok: true };
}

export function cleanTap(g) { g.clean = clamp(g.clean + 20, 0, 100); return { ok: true }; }

export function claimLucky(g, ev) {
  const v = g.ev.lucky;
  if (!(v > 0)) return fail('nope');
  g.ev.lucky = 0; g.money += v; g.stats.lifetime += v;
  ev.push({ k: 'claim', v });
  return { ok: true, v };
}

export function claimAch(g, id, ev) {
  const a = AMAP[id];
  if (!a || g.ach[id] !== 1) return fail('nope');
  g.ach[id] = 2; g.money += a.reward.cash;
  if (a.reward.cosmetic) g.cosmetics[a.reward.cosmetic] = 1;
  ev.push({ k: 'claim', v: a.reward.cash });
  return { ok: true };
}

export function ensureDaily(g, today) {
  if (!today) return;
  if (today < g.maxDate) today = g.maxDate; else g.maxDate = today;
  if (g.daily.date !== today) {
    g.daily = { date: today, progress: {}, claimed: {}, special: '', list: getDailyChallenges(today, g.level) };
  }
  if (!g.daily.special) {
    const un = RECIPES.filter((r) => g.recipes[r.id]);
    g.daily.special = un.length ? pick(rng(hashStr('special' + today)), un).id : '';
  }
}

export function claimDaily(g, id, ev) {
  const c = (g.daily.list || []).find((x) => x.id === id);
  if (!c || g.daily.claimed[id]) return fail('nope');
  const cur = c.key === 'rating' ? g.rating : g.daily.progress[c.key] || 0;
  if (cur < c.goal) return fail('nope');
  g.daily.claimed[id] = 1; g.money += c.reward;
  ev.push({ k: 'claim', v: c.reward });
  return { ok: true };
}

export function claimLogin(g, ev) {
  const day = g.daily.date;
  if (!day || g.login.last === day) return fail('nope');
  const prev = g.login.last;
  g.login.streak = prev && dayNum(day) - dayNum(prev) === 1 ? g.login.streak + 1 : 1;
  const r = loginReward((g.login.streak - 1) % 7, g.level);
  g.money += r; g.login.last = day;
  ev.push({ k: 'claim', v: r });
  return { ok: true, streak: g.login.streak, reward: r };
}

export function replaceAll(g, f) {
  for (const k of Object.keys(g)) delete g[k];
  Object.assign(g, f);
}

export function prestige(g) {
  if (g.level < 15) return fail('level');
  const gain = Math.max(1, E.franchiseGain(g));
  const f = newGame();
  f.settings = g.settings; f.cosmetics = g.cosmetics; f.ach = g.ach; f.daily = g.daily; f.login = g.login;
  f.maxDate = g.maxDate; f.stats = { ...g.stats, runEarned: 0 };
  f.franchise = { count: g.franchise.count + 1, points: g.franchise.points + gain };
  replaceAll(g, f);
  return { ok: true, gain };
}

export function offlineCalc(g, away) {
  const d = E.derive(g);
  if (g.ev.boost > 0) d.saleMul /= 2;
  const sec = Math.min(away, d.offCap);
  const out = { away, eff: sec, orders: 0, revenue: 0, wages: 0, used: 0, paid: 0, net: 0, levels: 0 };
  if (sec < 60 || d.cooks <= 0 || d.serveRate <= 0) return out;
  const un = RECIPES.filter((r) => g.recipes[r.id]);
  if (!un.length) return out;
  let w = 0, p = 0, c = 0, pr = 0;
  for (const r of un) {
    const x = E.demand(g, r);
    w += x; p += x * E.itemPrice(g, r, d); c += x * E.recipeCost(r, g); pr += (x * r.prep) / d.speed[r.kind];
  }
  const items = 1.9;
  let tm = 0, tw = 0;
  for (const t of TYPES) if (!t.event && g.level >= t.lvl) { tm += t.w * t.mult; tw += t.w; }
  const orderVal = ((items * p) / w) * (tm / tw);
  const avgCost = (items * c) / w;
  const work = (items * pr) / w;
  const capacity = Math.min((d.cookRate * Math.min(d.cooks, d.slots)) / work, d.serveRate);
  const demandRate = E.arrivalRate(g, d) / (g.ev.rush > 0 ? 2 : 1);
  const eff = clamp(0.3 + 0.05 * (d.cooks + 2 * g.staff.manager.n + g.staff.server.n), 0.3, 0.85);
  let orders = Math.floor(Math.min(demandRate, capacity) * sec * eff);
  const auto = d.auto && g.settings.autoRestock;
  let stock = 0;
  for (const i of INGREDIENTS) stock += (g.inv[i.id] || 0) * i.cost;
  if (!auto && avgCost > 0) orders = Math.min(orders, Math.floor(stock / avgCost));
  if (orders <= 0) return out;
  const used = orders * avgCost;
  if (!auto) {
    const f = stock > 0 ? Math.min(1, used / stock) : 0;
    for (const i of INGREDIENTS) g.inv[i.id] = Math.max(0, (g.inv[i.id] || 0) - Math.round((g.inv[i.id] || 0) * f));
  }
  out.orders = orders; out.revenue = orders * orderVal; out.used = used; out.paid = auto ? used : 0;
  out.wages = Math.min(d.wps * sec, out.revenue);
  out.net = Math.max(0, out.revenue - out.wages - out.paid);
  return out;
}

export function applyOffline(g, away, ev) {
  const o = offlineCalc(g, away);
  if (o.orders > 0) {
    g.money += o.net; g.stats.lifetime += o.net; g.stats.runEarned += o.net;
    g.stats.served += o.orders; g.stats.wages += o.wages; g.stats.spentIngr += o.paid;
    const before = g.level;
    addXp(g, o.orders * 6, ev);
    o.levels = g.level - before;
  }
  return o;
}
