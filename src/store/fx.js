import { money } from '../lib/format.js';
import { sfx, buzz } from '../lib/audio.js';
import { G } from './core.js';
import { useUI } from './ui.js';

function log(text) {
  G.log.push({ t: Date.now(), text });
  if (G.log.length > 100) G.log.shift();
}

export function handleEvents(ev) {
  const s = G.settings;
  const ui = useUI.getState();
  const m = (v) => money(v, s.sym, s.numStyle);
  let coins = 0;
  for (const e of ev) {
    switch (e.k) {
      case 'coin':
        coins++;
        if (s.floatText && coins <= 2) ui.float('+' + m(e.v), 'gold');
        sfx('coin');
        break;
      case 'tap': sfx('tap'); buzz(8); break;
      case 'perfect':
        sfx('perfect'); buzz(14);
        if (s.floatText) ui.float('Perfect', 'accent');
        break;
      case 'ready': sfx('ready'); break;
      case 'lost': sfx('bad'); log('A customer left without being served'); break;
      case 'level':
        sfx('level'); buzz([20, 40, 20]);
        ui.toast('Level ' + e.v + ' reached. Bonus ' + m(e.bonus), 'gold');
        log('Reached level ' + e.v);
        break;
      case 'rush': log('Rush hour started'); if (s.notif) { ui.toast('Rush hour. Customers are pouring in.', 'accent'); sfx('event'); } break;
      case 'boost': log('Double income boost'); if (s.notif) { ui.toast('Double income for 30 seconds', 'gold'); sfx('event'); } break;
      case 'critic': log('A food critic arrived'); if (s.notif) { ui.toast('A food critic just walked in', 'accent'); sfx('event'); } break;
      case 'lucky': log('Lucky bonus drop appeared'); if (s.notif) { ui.toast('Lucky bonus drop is waiting', 'gold'); sfx('event'); } break;
      case 'market': log('Ingredient prices shifted'); if (s.notif) ui.toast('Ingredient prices have shifted', 'accent'); break;
      case 'ach': log('Achievement unlocked: ' + e.name); if (s.notif) { ui.toast('Achievement: ' + e.name, 'gold'); sfx('claim'); } break;
      case 'claim':
        sfx('claim'); buzz(15);
        ui.toast('Claimed ' + m(e.v), 'gold');
        log('Claimed ' + m(e.v));
        break;
      default: break;
    }
  }
}
