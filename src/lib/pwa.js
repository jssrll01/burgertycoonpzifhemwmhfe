import { useUI } from '../store/ui.js';

export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isStandalone = () => (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

export function initPWA() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); useUI.setState({ installEvt: e }); });
  addEventListener('appinstalled', () => useUI.setState({ installEvt: null, installed: true }));
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const had = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !had) return;
    reloading = true;
    location.reload();
  });
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((reg) => {
      const watch = (w) => w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) useUI.setState({ update: reg });
      });
      if (reg.waiting && navigator.serviceWorker.controller) useUI.setState({ update: reg });
      reg.addEventListener('updatefound', () => { if (reg.installing) watch(reg.installing); });
      setInterval(() => reg.update().catch(() => {}), 3600000);
    }).catch(() => {});
  });
}

export function applyUpdate() {
  const r = useUI.getState().update;
  if (r && r.waiting) r.waiting.postMessage('SKIP_WAITING');
  else location.reload();
}

export async function promptInstall() {
  const e = useUI.getState().installEvt;
  if (!e) return false;
  try { e.prompt(); await e.userChoice; } catch (err) { /* ignore */ }
  useUI.setState({ installEvt: null });
  return true;
}
