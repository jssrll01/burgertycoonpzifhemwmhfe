import { useEffect } from 'react';
import { step } from '../lib/engine.js';
import { applyOffline, autoBuy, ensureDaily } from '../lib/actions.js';
import { awaySeconds } from '../lib/economy.js';
import { localDate, rng } from '../lib/util.js';
import { G, bump } from '../store/core.js';
import { useUI } from '../store/ui.js';
import { handleEvents } from '../store/fx.js';
import { saveNow } from '../store/play.js';

export function useGameLoop() {
  useEffect(() => {
    const R = rng((Date.now() ^ 0x9e3779b9) >>> 0);
    const STEP = 0.1;
    let raf = 0, last = performance.now(), acc = 0, ui = 0, sv = 0, day = 0, ab = 0, hiddenAt = 0;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      let dt = (now - last) / 1000;
      last = now;
      if (!(dt > 0)) return;
      if (dt > 1) dt = 1;
      acc += dt;
      const ev = [];
      let n = 0;
      while (acc >= STEP && n < 12) { step(G, STEP, R, ev); acc -= STEP; n++; }
      if (n >= 12) acc = 0;
      if (ev.length) handleEvents(ev);
      ab += dt;
      if (ab >= 1) { ab = 0; if (G.settings.autoBuyCheapest) autoBuy(G); }
      day += dt;
      if (day >= 20) { day = 0; ensureDaily(G, localDate()); }
      sv += dt;
      if (sv >= Math.max(5, G.settings.autosave || 15)) { sv = 0; saveNow(); }
      ui += dt;
      if (ui >= 0.125) { ui = 0; bump(); }
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); saveNow(); return; }
      const now = Date.now();
      const away = hiddenAt ? awaySeconds(now, hiddenAt, G.maxSeen) : 0;
      hiddenAt = 0;
      last = performance.now();
      acc = 0;
      G.maxSeen = Math.max(G.maxSeen || 0, now);
      const ev = [];
      if (away >= 60) {
        const o = applyOffline(G, away, ev);
        handleEvents(ev);
        if (o.orders > 0 && G.settings.offlineSummary) useUI.setState({ offline: o });
      } else if (away > 1) {
        const k = Math.min(120, Math.floor(away / 0.5));
        for (let i = 0; i < k; i++) step(G, 0.5, R, ev);
      }
      ensureDaily(G, localDate());
      bump();
    };
    const onHide = () => { saveNow(); };
    document.addEventListener('visibilitychange', onVis);
    addEventListener('pagehide', onHide);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pagehide', onHide);
    };
  }, []);
}
