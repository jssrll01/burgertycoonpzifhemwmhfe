import { G } from './core.js';
import { act } from './play.js';
import { toast } from './ui.js';
import { manualStep, serveNow, buy } from '../lib/engine.js';
import { autoBuy } from '../lib/actions.js';
import { lowStock, derive, capOf } from '../lib/economy.js';
import { money } from '../lib/format.js';
import { failText } from '../lib/fail.js';
import { sfx } from '../lib/audio.js';

export const PERIOD = 1300;
export function phase() {
  const t = (performance.now() % PERIOD) / PERIOD;
  return t < 0.5 ? t * 2 : 2 - t * 2;
}
export const isPerfect = () => Math.abs(phase() - 0.5) <= 0.1;
export const fm = (v) => money(v, G.settings.sym, G.settings.numStyle);

export function report(res, okMsg) {
  if (res && res.ok) {
    sfx('buy');
    if (okMsg) toast(okMsg, 'gold');
    return true;
  }
  sfx('error');
  toast(failText(res && res.reason), 'bad');
  return false;
}

export function cookItem(cid, idx) {
  const perfect = isPerfect();
  const res = act((g, ev) => manualStep(g, cid, idx, perfect, ev));
  if (res && !res.ok) { sfx('error'); toast(failText(res.reason), 'bad'); }
  return res;
}

export function cookNext() {
  const perfect = isPerfect();
  let stock = false;
  for (const c of G.cust) {
    for (let i = 0; i < c.items.length; i++) {
      if (c.items[i].ready) continue;
      const res = act((g, ev) => manualStep(g, c.id, i, perfect, ev));
      if (res && res.ok) return res;
      if (res && res.reason === 'stock') stock = true;
    }
  }
  if (stock) { sfx('error'); toast('Out of stock. Visit the Shop.', 'bad'); }
  return null;
}

export function serveReady() {
  const c = G.cust.find((x) => x.ready);
  if (c) act((g, ev) => serveNow(g, c.id, ev));
}

const sumUp = (g) => Object.values(g.up).reduce((a, n) => a + (n || 0), 0);

export function quickBuy() {
  const b = sumUp(G);
  act((g) => { autoBuy(g); });
  const ok = sumUp(G) > b;
  if (ok) { sfx('buy'); toast('Upgrade purchased', 'gold'); }
  else { sfx('error'); toast('Nothing affordable right now', 'bad'); }
  return ok;
}

export function restockLow() {
  let n = 0, spent = 0;
  act((g) => {
    const cap = capOf(derive(g));
    for (const id of lowStock(g)) {
      const have = g.inv[id] || 0;
      const r = buy(g, id, Math.floor(cap * 0.6) - have);
      if (r.ok) { n++; spent += r.cost; }
    }
  });
  if (n) { sfx('buy'); toast('Restocked ' + n + ' items for ' + fm(spent), 'accent'); }
  else { sfx('error'); toast('Nothing needs restocking', 'bad'); }
  return { n, spent };
}
