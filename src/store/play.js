import { newGame } from '../lib/state.js';
import { load, save, parse, wipeSave } from '../lib/storage.js';
import { awaySeconds } from '../lib/economy.js';
import { applyOffline, ensureDaily, replaceAll } from '../lib/actions.js';
import { localDate } from '../lib/util.js';
import { configAudio } from '../lib/audio.js';
import { G, bump } from './core.js';
import { useUI } from './ui.js';
import { handleEvents } from './fx.js';

export function act(fn) {
  const ev = [];
  let r;
  try { r = fn(G, ev); } catch (e) { console.error(e); }
  if (ev.length) handleEvents(ev);
  bump();
  return r;
}

export function saveNow() {
  const now = Date.now();
  G.lastSave = now;
  G.maxSeen = Math.max(G.maxSeen || 0, now);
  return save(G);
}

export function applyDom() {
  const s = G.settings;
  const h = document.documentElement;
  h.dataset.density = s.density;
  h.dataset.left = s.leftHanded ? '1' : '0';
  h.dataset.motion = s.anim === 'normal' ? 'on' : s.anim;
  h.dataset.theme = s.theme;
}

export function applySettings() {
  configAudio(G.settings);
  applyDom();
}

export function setSetting(key, value) {
  act((g) => { g.settings[key] = value; });
  applySettings();
}

export function bootGame() {
  const r = load();
  replaceAll(G, r.g);
  const now = Date.now();
  const away = awaySeconds(now, G.lastSave, G.maxSeen);
  const ev = [];
  ensureDaily(G, localDate());
  if (r.from !== 'new' && away >= 60) {
    const o = applyOffline(G, away, ev);
    if (o.orders > 0 && G.settings.offlineSummary) useUI.setState({ offline: o });
  }
  G.stats.sessions++;
  G.maxSeen = Math.max(G.maxSeen || 0, now);
  applySettings();
  saveNow();
  bump();
  return r.from;
}

export function importSave(text) {
  const r = parse(text);
  if (!r.ok) return { ok: false, reason: r.reason };
  replaceAll(G, r.g);
  ensureDaily(G, localDate());
  applySettings();
  saveNow();
  bump();
  return { ok: true };
}

export function resetProgress() {
  const s = G.settings;
  replaceAll(G, newGame());
  G.settings = s;
  ensureDaily(G, localDate());
  saveNow();
  bump();
}

export function resetAll() {
  wipeSave();
  replaceAll(G, newGame());
  ensureDaily(G, localDate());
  applySettings();
  saveNow();
  bump();
}
