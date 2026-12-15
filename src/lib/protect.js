export function installGuards() {
  const typing = (t) => t && t.closest && t.closest('input,textarea');
  const stop = (e) => e.preventDefault();
  document.addEventListener('contextmenu', stop);
  document.addEventListener('dragstart', stop);
  document.addEventListener('selectstart', (e) => { if (!typing(e.target)) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    const k = String(e.key || '').toLowerCase();
    const fn = /^f\d{1,2}$/.test(k);
    const ctrlShift = (e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) >= 0;
    const view = (e.ctrlKey || e.metaKey) && k === 'u';
    const mac = e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) >= 0;
    if (fn || ctrlShift || view || mac) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, stop));
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}
