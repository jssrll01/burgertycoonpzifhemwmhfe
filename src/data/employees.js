export const ROLES = [
  { id: 'cook', name: 'Cook', hire: 150, wage: 12, train: 250, lvl: 1, max: 10, desc: 'Cooks orders automatically' },
  { id: 'cashier', name: 'Cashier', hire: 200, wage: 8, train: 300, lvl: 1, max: 6, desc: 'Serves ready orders' },
  { id: 'server', name: 'Server', hire: 260, wage: 8, train: 350, lvl: 2, max: 6, desc: 'Serves orders and lifts tips' },
  { id: 'cleaner', name: 'Cleaner', hire: 120, wage: 6, train: 200, lvl: 1, max: 5, desc: 'Keeps the restaurant clean' },
  { id: 'manager', name: 'Manager', hire: 1500, wage: 30, train: 1200, lvl: 6, max: 4, desc: 'Boosts all staff and offline earnings' },
  { id: 'marketer', name: 'Marketer', hire: 800, wage: 18, train: 700, lvl: 5, max: 5, desc: 'Brings in more customers' }
];
export const ROLE = Object.fromEntries(ROLES.map((r) => [r.id, r]));
export const MAX_STAFF_LV = 25;
