import './styles/pages.css';
import { useEffect } from 'react';
import { useGameLoop } from './hooks/useGameLoop.js';
import Shell from './layout/Shell.jsx';
import Onboarding from './components/Onboarding.jsx';
import { TABS } from './lib/pages.js';
import { go } from './lib/router.js';
import { cleanTap } from './lib/actions.js';
import { act, saveNow } from './store/play.js';
import { toast } from './store/ui.js';
import { cookNext, serveReady, quickBuy, restockLow } from './store/quick.js';

export default function App() {
  useGameLoop();
  useEffect(() => {
    const h = (e) => {
      const t = e.target;
      if (t && t.closest && t.closest('input,textarea')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = String(e.key || '');
      const idx = '12345'.indexOf(k);
      if (k.length === 1 && idx >= 0 && TABS[idx]) { go(TABS[idx].id); return; }
      const onBtn = t && t.closest && t.closest('button');
      const low = k.toLowerCase();
      if (k === ' ' && !onBtn) { e.preventDefault(); cookNext(); }
      else if (k === 'Enter' && !onBtn) serveReady();
      else if (low === 'q') quickBuy();
      else if (low === 'r') restockLow();
      else if (low === 'c') act((g) => cleanTap(g));
      else if (low === 's') { saveNow(); toast('Game saved', 'accent'); }
    };
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  }, []);
  return (
    <>
      <Shell />
      <Onboarding />
    </>
  );
}
