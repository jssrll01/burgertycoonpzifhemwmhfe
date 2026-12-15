import { create } from 'zustand';
import { useEffect, useRef, useState } from 'react';
import { newGame } from '../lib/state.js';

export const G = newGame();
export const useGame = create(() => ({ rev: 0 }));
export const bump = () => useGame.setState((s) => ({ rev: s.rev + 1 }));

export function shallowEq(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!Object.is(a[k], b[k])) return false;
  return true;
}

export function useG(sel, eq = Object.is) {
  const [v, setV] = useState(() => sel(G));
  const sr = useRef(sel);
  const er = useRef(eq);
  sr.current = sel;
  er.current = eq;
  useEffect(() => {
    const check = () => {
      let n;
      try { n = sr.current(G); } catch (e) { return; }
      setV((p) => (er.current(p, n) ? p : n));
    };
    check();
    return useGame.subscribe(check);
  }, []);
  return v;
}
