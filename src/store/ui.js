import { create } from 'zustand';

let nid = 1;

export const useUI = create((set, get) => ({
  toasts: [], floats: [], confirm: null, offline: null, update: null, installEvt: null, installed: false,
  toast: (text, kind = 'accent') => {
    const id = nid++;
    set((s) => ({ toasts: s.toasts.slice(-2).concat({ id, text, kind }) }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2800);
  },
  float: (text, kind = 'gold') => {
    const id = nid++;
    const x = 15 + Math.random() * 60;
    set((s) => ({ floats: s.floats.slice(-5).concat({ id, text, kind, x }) }));
    setTimeout(() => set((s) => ({ floats: s.floats.filter((f) => f.id !== id) })), 1150);
  },
  ask: (o) => new Promise((resolve) => {
    const c = get().confirm;
    if (c && c.resolve) c.resolve(false);
    set({ confirm: { ...o, resolve } });
  }),
  answer: (v) => {
    const c = get().confirm;
    set({ confirm: null });
    if (c && c.resolve) c.resolve(v);
  },
  closeOffline: () => set({ offline: null })
}));

export const toast = (t, k) => useUI.getState().toast(t, k);
export const ask = (o) => useUI.getState().ask(o);
