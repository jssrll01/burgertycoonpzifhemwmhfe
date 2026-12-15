let ctx = null;
let S = { sound: true, volume: 0.5, haptics: true };
const last = {};

export function configAudio(s) {
  S = { sound: s.sound !== false, volume: Number.isFinite(s.volume) ? s.volume : 0.5, haptics: s.haptics !== false };
}

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); } catch (e) { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function unlockAudio() { ac(); }
if (typeof window !== 'undefined') {
  const once = () => { unlockAudio(); removeEventListener('pointerdown', once); };
  addEventListener('pointerdown', once, { passive: true });
}

const P = {
  tap: [[420, 0.05, 'square', 0.05]],
  perfect: [[660, 0.06, 'triangle', 0.12], [990, 0.1, 'triangle', 0.12]],
  ready: [[520, 0.07, 'triangle', 0.1], [780, 0.09, 'triangle', 0.1]],
  coin: [[880, 0.06, 'triangle', 0.1], [1320, 0.1, 'triangle', 0.1]],
  bad: [[260, 0.12, 'sawtooth', 0.06], [200, 0.16, 'sawtooth', 0.06]],
  level: [[523, 0.1, 'triangle', 0.14], [659, 0.1, 'triangle', 0.14], [784, 0.1, 'triangle', 0.14], [1046, 0.22, 'triangle', 0.14]],
  event: [[600, 0.08, 'triangle', 0.1], [450, 0.08, 'triangle', 0.1], [600, 0.12, 'triangle', 0.1]],
  nav: [[360, 0.04, 'sine', 0.06]],
  buy: [[500, 0.05, 'square', 0.06], [750, 0.08, 'square', 0.06]],
  claim: [[784, 0.08, 'triangle', 0.12], [988, 0.08, 'triangle', 0.12], [1318, 0.16, 'triangle', 0.12]],
  error: [[180, 0.14, 'square', 0.06]]
};

export function sfx(name) {
  if (!S.sound || !P[name]) return;
  const now = performance.now();
  if (now - (last[name] || 0) < 70) return;
  last[name] = now;
  const c = ac();
  if (!c) return;
  let t = c.currentTime;
  for (const [f, d, type, g] of P[name]) {
    try {
      const o = c.createOscillator();
      const a = c.createGain();
      const v = Math.max(0.0001, g * S.volume);
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(v, t + 0.01);
      a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a); a.connect(c.destination);
      o.start(t); o.stop(t + d + 0.02);
    } catch (e) { /* ignore */ }
    t += d * 0.8;
  }
}

export function buzz(p) {
  if (!S.haptics) return;
  try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ }
}
