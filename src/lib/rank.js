import { RECIPES } from '../data/recipes.js';

const RANKS = [[1, 'Food Cart'], [3, 'Street Vendor'], [5, 'Food Truck Boss'], [8, 'Corner Grill'], [10, 'Diner Owner'], [15, 'Restaurateur'], [20, 'Head Chef'], [25, 'Chain Founder'], [32, 'Burger Baron'], [40, 'Burger Empire']];

export function rankOf(l) {
  let r = RANKS[0][1];
  for (const [lv, n] of RANKS) if (l >= lv) r = n;
  return r;
}
export const nextRank = (l) => RANKS.find(([lv]) => lv > l) || null;
export function nextUnlock(g) {
  let best = null;
  for (const r of RECIPES) {
    if (g.recipes[r.id]) continue;
    if (!best || r.lvl < best.lvl || (r.lvl === best.lvl && r.unlock < best.unlock)) best = r;
  }
  return best;
}
