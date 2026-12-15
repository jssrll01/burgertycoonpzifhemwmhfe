import { memo } from 'react';
import { TABS } from '../lib/pages.js';
import { go } from '../lib/router.js';
import { lowCount, claimable } from '../lib/selectors.js';
import { sfx } from '../lib/audio.js';
import { useG } from '../store/core.js';

export default memo(function BottomNav({ active }) {
  const idx = Math.max(0, TABS.findIndex((t) => t.id === active));
  const low = useG((g) => lowCount(g));
  const claim = useG((g) => claimable(g));
  return (
    <nav className="nav" aria-label="Main" style={{ '--i': idx }}>
      <span className="ind" style={{ width: 100 / TABS.length + '%' }} />
      {TABS.map((t) => {
        const I = t.icon;
        const b = t.id === 'shop' ? low : t.id === 'more' ? claim : 0;
        return (
          <button key={t.id} type="button" aria-label={t.title} aria-current={active === t.id ? 'page' : undefined} className={active === t.id ? 'on' : ''} onClick={() => { go(t.id); sfx('nav'); }}>
            <I size={22} />
            <span>{t.title}</span>
            {b > 0 && <i className={'badge' + (t.id === 'shop' ? ' bad' : '')}>{b > 9 ? '9+' : b}</i>}
          </button>
        );
      })}
    </nav>
  );
});
