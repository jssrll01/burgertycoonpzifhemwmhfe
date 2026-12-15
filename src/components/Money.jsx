import { useEffect, useRef, useState } from 'react';
import { useFmt } from '../hooks/useFmt.js';

export default function Money({ value }) {
  const f = useFmt();
  const [shown, setShown] = useState(value);
  const [flash, setFlash] = useState({ k: 0, c: '' });
  const cur = useRef(value);
  const tgt = useRef(value);
  const raf = useRef(0);
  const lastFlash = useRef(0);

  useEffect(() => {
    if (value === tgt.current) return;
    const dir = value > tgt.current ? 'up' : 'down';
    const now = performance.now();
    tgt.current = value;
    if (document.documentElement.dataset.motion === 'off') { cur.current = value; setShown(value); return; }
    if (now - lastFlash.current > 700) { lastFlash.current = now; setFlash((s) => ({ k: s.k + 1, c: dir })); }
    const from = cur.current;
    cancelAnimationFrame(raf.current);
    const tick = (t) => {
      const p = Math.min(1, (t - now) / 350);
      const e = 1 - Math.pow(1 - p, 3);
      cur.current = from + (value - from) * e;
      setShown(cur.current);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [value]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return <span key={flash.k} className={'mc num ' + flash.c}>{f.m(shown)}</span>;
}
