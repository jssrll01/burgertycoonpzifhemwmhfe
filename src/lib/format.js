const SUF = ['', 'K', 'M', 'B', 'T'];

export function formatNum(n, style = 'short') {
  n = Number(n);
  if (!Number.isFinite(n)) n = 0;
  const neg = n < 0;
  const a = Math.abs(n);
  let s;
  if (a < 1000) {
    s = a >= 100 || Number.isInteger(a) ? String(Math.round(a)) : a.toFixed(a < 10 ? 2 : 1).replace(/\.?0+$/, '');
    if (s === '') s = '0';
  } else if (style === 'full' && a < 1e15) {
    s = Math.round(a).toLocaleString('en-US');
  } else if (style === 'scientific' || a >= 1e15) {
    s = a.toExponential(2).replace('e+', 'e');
  } else {
    let i = Math.min(4, Math.floor(Math.log10(a) / 3));
    let v = a / Math.pow(1000, i);
    if (Number(v.toFixed(2)) >= 1000 && i < 4) { v /= 1000; i++; }
    s = v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2).replace(/\.0+$|(\.\d*[1-9])0+$/, '$1') + SUF[i];
  }
  return (neg && s !== '0' ? '-' : '') + s;
}

export const money = (n, sym = '$', style = 'short') => (Number(n) < 0 ? '-' : '') + sym + formatNum(Math.abs(Number(n) || 0), style);

export function formatDur(sec) {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
  if (m > 0) return m + 'm ' + String(s).padStart(2, '0') + 's';
  return s + 's';
}
export const pct = (x, d = 0) => (Number.isFinite(x) ? x * 100 : 0).toFixed(d) + '%';
