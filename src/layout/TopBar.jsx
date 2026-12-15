import { memo } from 'react';
import { useG } from '../store/core.js';
import { useFmt } from '../hooks/useFmt.js';
import { LOGOS } from '../lib/branding.js';
import Money from '../components/Money.jsx';

export default memo(function TopBar() {
  const level = useG((g) => g.level);
  const name = useG((g) => g.settings.name);
  const logo = useG((g) => g.settings.logo);
  const cash = useG((g) => Math.floor(g.money * 100) / 100);
  const ipm = useG((g) => Math.round(g.ipm));
  const f = useFmt();
  const L = (LOGOS.find((l) => l.v === logo) || LOGOS[0]).icon;
  return (
    <header className="top">
      <div className="lvl" aria-label={'Level ' + level}>{level}</div>
      <div className="brand" style={{ flex: 1, minWidth: 0 }}>
        <img src="/icons/icon-192.png" alt="" width="22" height="22" style={{ borderRadius: 6, marginRight: 8, display: 'block', flexShrink: 0 }} />
        {name || 'Burger Tycoon'}
      </div>
      <div className="cash">
        <Money value={cash} />
        <span className="num">{f.m(ipm)}/min</span>
      </div>
    </header>
  );
});
