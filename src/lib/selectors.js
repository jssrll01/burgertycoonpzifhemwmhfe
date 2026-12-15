import { lowStock } from './economy.js';

export const lowCount = (g) => lowStock(g).length;

export function claimable(g) {
  let n = 0;
  for (const k in g.ach) if (g.ach[k] === 1) n++;
  const d = g.daily;
  if (d.date && g.login.last !== d.date) n++;
  for (const c of d.list || []) {
    if (d.claimed[c.id]) continue;
    const cur = c.key === 'rating' ? g.rating : d.progress[c.key] || 0;
    if (cur >= c.goal) n++;
  }
  return n;
}
