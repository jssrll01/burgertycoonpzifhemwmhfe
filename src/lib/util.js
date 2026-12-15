export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const num = (n, d = 0) => (Number.isFinite(n) ? n : d);
export const clone = (o) => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
export const isObj = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function weighted(r, items, wf) {
  let total = 0;
  const w = items.map((i) => { const x = Math.max(0, num(wf(i))); total += x; return x; });
  if (total <= 0) return items[0];
  let p = r() * total;
  for (let i = 0; i < items.length; i++) { p -= w[i]; if (p <= 0) return items[i]; }
  return items[items.length - 1];
}
export function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
export function dayNum(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  if (!y || !m || !d) return 0;
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}
