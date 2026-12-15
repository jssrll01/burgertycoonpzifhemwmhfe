import { useUI } from '../store/ui.js';
import { isIOS, isStandalone, promptInstall } from '../lib/pwa.js';

export function useInstall() {
  const evt = useUI((s) => s.installEvt);
  const done = useUI((s) => s.installed);
  return {
    canInstall: !!evt,
    installed: done || isStandalone(),
    ios: isIOS(),
    install: promptInstall
  };
}
