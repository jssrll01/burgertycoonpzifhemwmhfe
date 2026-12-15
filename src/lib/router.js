import { useSyncExternalStore } from 'react';

const get = () => (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
const sub = (cb) => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb); };

export const useRoute = () => useSyncExternalStore(sub, get, () => 'home');
export const go = (id) => { if (get() !== id) location.hash = '/' + id; };
