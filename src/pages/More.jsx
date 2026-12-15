import { useG } from '../store/core.js';
import { PAGES } from '../lib/pages.js';
import { go } from '../lib/router.js';
import { rankOf } from '../lib/rank.js';
import { LOGOS } from '../lib/branding.js';
import { claimable } from '../lib/selectors.js';
import { ACH } from '../data/achievements.js';
import { ChefArt } from '../assets-svg/Characters.jsx';
import PageHead from '../components/PageHead.jsx';
import { Menu as MenuIcon } from 'lucide-react';

export default function More() {
  const info = useG((g) => g.settings.name + '|' + g.settings.owner + '|' + g.settings.logo + '|' + g.level);
  const achN = useG((g) => ACH.filter((a) => g.ach[a.id] === 1).length);
  const total = useG((g) => claimable(g));
  const [name, owner, logo, level] = info.split('|');
  const L = (LOGOS.find((l) => l.v === logo) || LOGOS[0]).icon;
  const dailyN = Math.max(0, total - achN);
  return (
    <>
      <PageHead icon={MenuIcon} title="More" sub="Everything else" />
      <div className="card item" style={{ alignItems: 'center' }}>
        <ChefArt size={52} />
        <div className="body">
          <strong>{name || 'Burger Tycoon'}</strong>
          <span className="small muted">{owner || 'Chef'} | {rankOf(Number(level))}</span>
        </div>
        <L size={24} className="muted" />
      </div>
      <div className="links">
        {PAGES.filter((p) => p.tab === 'more' && p.id !== 'more').map((p) => {
          const I = p.icon;
          const b = p.id === 'achievements' ? achN : p.id === 'daily' ? dailyN : 0;
          return (
            <button key={p.id} type="button" className="linkc" onClick={() => go(p.id)}>
              <I size={22} className="gold" />
              <span>{p.title}</span>
              {b > 0 && <i className="badge">{b}</i>}
            </button>
          );
        })}
      </div>
    </>
  );
}
