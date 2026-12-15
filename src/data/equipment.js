export const UPGRADES = [
  { id: 'grill', name: 'Grill', group: 'kitchen', max: 40, base: 120, growth: 1.2, minLevel: 1, per: '+10% burger speed' },
  { id: 'fryer', name: 'Fryer', group: 'kitchen', max: 40, base: 150, growth: 1.2, minLevel: 1, per: '+10% side speed' },
  { id: 'drinks', name: 'Drink Machine', group: 'kitchen', max: 40, base: 130, growth: 1.2, minLevel: 1, per: '+10% drink speed' },
  { id: 'toaster', name: 'Toaster', group: 'kitchen', max: 30, base: 200, growth: 1.22, minLevel: 1, per: '+1.2% food quality' },
  { id: 'prep', name: 'Prep Table', group: 'kitchen', max: 12, base: 300, growth: 1.45, minLevel: 2, per: '+1 cook slot every 2 levels' },
  { id: 'fridge', name: 'Fridge', group: 'kitchen', max: 25, base: 180, growth: 1.3, minLevel: 1, per: '+12% storage' },
  { id: 'register', name: 'Register', group: 'kitchen', max: 30, base: 250, growth: 1.28, minLevel: 1, per: '+3% sales value' },
  { id: 'tables', name: 'Dining Tables', group: 'expansion', max: 18, base: 90, growth: 1.35, minLevel: 1, per: '+1 table, more seats' },
  { id: 'decor', name: 'Decor', group: 'expansion', max: 10, base: 400, growth: 1.6, minLevel: 2, per: '+6% ambience' },
  { id: 'outdoor', name: 'Outdoor Seating', group: 'expansion', max: 1, base: 2500, growth: 1, minLevel: 4, per: '+15% arrivals' },
  { id: 'drivethru', name: 'Drive-Thru Lane', group: 'expansion', max: 3, base: 9000, growth: 2.2, minLevel: 6, per: '+10% arrivals each' },
  { id: 'marketing', name: 'Marketing', group: 'expansion', max: 25, base: 350, growth: 1.35, minLevel: 2, per: '+8% arrivals' },
  { id: 'supplier', name: 'Supplier Tier', group: 'expansion', max: 4, base: 1500, growth: 4, minLevel: 3, per: '-5% ingredient cost' },
  { id: 'autorestock', name: 'Auto-Restock', group: 'expansion', max: 1, base: 4000, growth: 1, minLevel: 5, per: 'Refills low stock' },
  { id: 'offline', name: 'Offline Cap', group: 'expansion', max: 10, base: 2000, growth: 1.7, minLevel: 3, per: '+30 min offline earnings' },
  { id: 'branch', name: 'Branch Location', group: 'expansion', max: 5, base: 250000, growth: 6, minLevel: 12, per: '+20% all income' }
];
export const UP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
