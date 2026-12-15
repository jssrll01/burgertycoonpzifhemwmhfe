import { SAVE_VERSION, newGame } from './state.js';
import { hashStr, isObj, num, clamp } from './util.js';
import { INGREDIENTS } from '../data/ingredients.js';
import { ROLES } from '../data/employees.js';
import { RECIPES } from '../data/recipes.js';

const KEY = 'burgertycoon.save';
const BK = 'burgertycoon.backup';
let lastBk = 0;
const sum = (s) => hashStr(s).toString(36);

export function pack(g) {
  const p = JSON.stringify({ v: SAVE_VERSION, t: Date.now(), d: { ...g, cust: [] } });
  return JSON.stringify({ game: 'burgertycoon', c: sum(p), p });
}

function migrate(d, v) {
  if (v > SAVE_VERSION) return d;
  return d;
}

function merge(def, src) {
  if (Array.isArray(def)) return Array.isArray(src) ? src : def;
  if (isObj(def)) {
    if (!isObj(src)) return def;
    const out = { ...def };
    for (const k of Object.keys(src)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = k in def ? merge(def[k], src[k]) : src[k];
    }
    return out;
  }
  if (typeof def === 'number') return Number.isFinite(src) ? src : def;
  if (typeof def === typeof src) return src;
  return def;
}

function fixMap(o, lo, hi) {
  const out = {};
  if (isObj(o)) {
    for (const k of Object.keys(o)) {
      const v = Number(o[k]);
      if (Number.isFinite(v)) out[k] = Math.min(hi, Math.max(lo, v));
    }
  }
  return out;
}
const nums = (a, n) => (Array.isArray(a) ? a.filter((x) => Number.isFinite(x)).slice(-n) : []);

function sanitize(g) {
  g.v = SAVE_VERSION;
  g.money = clamp(num(g.money, 0), 0, 1e300);
  g.level = Math.max(1, Math.floor(num(g.level, 1)));
  g.xp = Math.max(0, num(g.xp, 0));
  g.rating = clamp(num(g.rating, 3.5), 0, 5);
  g.clean = clamp(num(g.clean, 80), 0, 100);
  g.morale = clamp(num(g.morale, 80), 0, 100);
  g.combo = 0; g.comboT = 0; g.cust = []; g.nextId = 1; g.arrAcc = 0; g.serveAcc = 0;
  g.priceMul = fixMap(g.priceMul, 0.6, 1.6);
  g.pop = fixMap(g.pop, 0.7, 1.3);
  g.market = fixMap(g.market, 0.5, 2);
  g.up = fixMap(g.up, 0, 1000);
  g.ach = fixMap(g.ach, 0, 2);
  g.cosmetics = fixMap(g.cosmetics, 0, 1);
  const inv = {};
  for (const i of INGREDIENTS) inv[i.id] = Math.max(0, Math.floor(num(g.inv && g.inv[i.id], 0)));
  g.inv = inv;
  const rec = {};
  for (const r of RECIPES) if ((g.recipes && g.recipes[r.id]) || r.unlock === 0) rec[r.id] = 1;
  g.recipes = rec;
  const staff = {};
  for (const r of ROLES) {
    const s = (g.staff && g.staff[r.id]) || {};
    staff[r.id] = { n: clamp(Math.floor(num(s.n, 0)), 0, r.max), lv: clamp(Math.floor(num(s.lv, 1)), 1, 25) };
  }
  g.staff = staff;
  g.ratingHist = nums(g.ratingHist, 120);
  if (isObj(g.inc)) { g.inc.win = nums(g.inc.win, 60); g.inc.hist = nums(g.inc.hist, 120); }
  g.log = Array.isArray(g.log) ? g.log.slice(-100) : [];
  if (isObj(g.stats)) {
    g.stats.sold = fixMap(g.stats.sold, 0, 1e300);
    g.stats.profit = fixMap(g.stats.profit, -1e300, 1e300);
  }
}

export function parse(text) {
  try {
    const o = JSON.parse(text);
    if (!isObj(o) || o.game !== 'burgertycoon' || typeof o.p !== 'string' || o.c !== sum(o.p)) return { ok: false, reason: 'checksum' };
    const inner = JSON.parse(o.p);
    if (!isObj(inner) || !isObj(inner.d)) return { ok: false, reason: 'format' };
    const d = migrate(inner.d, num(inner.v, 1));
    const g = merge(newGame(), d);
    sanitize(g);
    return { ok: true, g, t: num(inner.t, 0) };
  } catch (e) {
    return { ok: false, reason: 'corrupt' };
  }
}

export function save(g) {
  try {
    const now = Date.now();
    const txt = pack(g);
    if (now - lastBk > 300000) {
      const prev = localStorage.getItem(KEY);
      if (prev) { localStorage.setItem(BK, prev); lastBk = now; }
    }
    localStorage.setItem(KEY, txt);
    return true;
  } catch (e) {
    return false;
  }
}

export function load() {
  const tries = [[KEY, 'main'], [BK, 'backup']];
  for (const [k, from] of tries) {
    try {
      const t = localStorage.getItem(k);
      if (!t) continue;
      const r = parse(t);
      if (r.ok) return { g: r.g, from };
    } catch (e) { /* try next */ }
  }
  return { g: newGame(), from: 'new' };
}

export function wipeSave() {
  try { localStorage.removeItem(KEY); localStorage.removeItem(BK); } catch (e) { /* ignore */ }
}

export function usage() {
  let chars = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf('burgertycoon') === 0) chars += (localStorage.getItem(k) || '').length + k.length;
    }
  } catch (e) { /* ignore */ }
  return { bytes: chars * 2, limit: 5242880 };
}
