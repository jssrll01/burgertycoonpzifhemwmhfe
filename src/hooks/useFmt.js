import { useMemo } from 'react';
import { formatNum, money } from '../lib/format.js';
import { useG } from '../store/core.js';

export function useFmt() {
  const sym = useG((g) => g.settings.sym);
  const st = useG((g) => g.settings.numStyle);
  return useMemo(() => ({ sym, style: st, n: (v) => formatNum(v, st), m: (v) => money(v, sym, st) }), [sym, st]);
}
