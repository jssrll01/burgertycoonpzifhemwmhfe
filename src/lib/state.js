import { INGREDIENTS } from '../data/ingredients.js';
import { RECIPES } from '../data/recipes.js';
import { ROLES } from '../data/employees.js';

export const SAVE_VERSION = 1;

export function defaultSettings() {
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    name: 'Burger Tycoon', owner: 'Chef', logo: 'sandwich', avatar: 'chef', sym: '$', currency: 'Dollars',
    numStyle: 'short', anim: reduce ? 'reduced' : 'normal', custAnim: true, floatText: true, haptics: true,
    sound: true, volume: 0.5, density: 'comfortable', cardLayout: 'list', leftHanded: false, confirmBuy: true,
    confirmFranchise: true, offlineSummary: true, notif: true, autosave: 15, hints: true, autoServe: true,
    autoBuyCheapest: false, autoRestock: true, spoilage: false, buyMult: 1, theme: 'classic',
    sortBy: 'default', filter: 'all', tutorialDone: false
  };
}

export function newGame() {
  const now = Date.now();
  const inv = {};
  for (const i of INGREDIENTS) inv[i.id] = 0;
  Object.assign(inv, { bun: 24, patty: 24, lettuce: 16, tomato: 16, sauce: 20, cheese: 16, pickle: 14, potato: 20, drink: 20 });
  const staff = {};
  for (const r of ROLES) staff[r.id] = { n: 0, lv: 1 };
  const recipes = {};
  for (const r of RECIPES) if (r.unlock === 0) recipes[r.id] = 1;
  return {
    v: SAVE_VERSION, created: now, lastSave: now, maxSeen: now, maxDate: '',
    money: 75, level: 1, xp: 0, recipes, priceMul: {}, pop: {}, inv, up: {}, staff, market: {},
    rating: 3.5, ratingHist: [], clean: 80, morale: 80, cust: [], nextId: 1, arrAcc: 0, serveAcc: 0,
    combo: 0, comboT: 0, restockT: 1, spoilT: 60, rhT: 30, popIn: 150, achT: 2,
    ev: { rush: 0, rushIn: 200, boost: 0, boostIn: 700, criticIn: 420, lucky: 0, luckyIn: 300, marketIn: 240 },
    inc: { acc: 0, t: 0, win: [], hist: [], hacc: 0, ht: 0 }, ipm: 0,
    stats: { served: 0, lost: 0, lifetime: 0, runEarned: 0, spentIngr: 0, spentOther: 0, wages: 0, tips: 0, perfect: 0, bestCombo: 0, critics: 0, playTime: 0, sold: {}, profit: {}, bestIpm: 0, sessions: 0 },
    log: [], ach: {}, cosmetics: {},
    daily: { date: '', progress: {}, claimed: {}, special: '', list: [] },
    login: { last: '', streak: 0 },
    franchise: { count: 0, points: 0 },
    settings: defaultSettings()
  };
}
