export const TYPES = [
  { id: 'regular', name: 'Regular', lvl: 1, w: 50, pat: 40, tip: 0.05, mult: 1, min: 1, max: 2 },
  { id: 'student', name: 'Student', lvl: 1, w: 22, pat: 35, tip: 0.02, mult: 0.9, min: 1, max: 2 },
  { id: 'office', name: 'Office Worker', lvl: 2, w: 16, pat: 25, tip: 0.06, mult: 1.15, min: 1, max: 2 },
  { id: 'family', name: 'Family', lvl: 3, w: 14, pat: 55, tip: 0.08, mult: 1.1, min: 3, max: 4 },
  { id: 'critic', name: 'Food Critic', lvl: 3, w: 0, event: true, pat: 70, tip: 0.1, mult: 2.2, min: 2, max: 3, xp: 30 },
  { id: 'vip', name: 'VIP', lvl: 8, w: 3, pat: 60, tip: 0.25, mult: 1.8, min: 2, max: 3, xp: 12 }
];
export const TYPE = Object.fromEntries(TYPES.map((t) => [t.id, t]));
