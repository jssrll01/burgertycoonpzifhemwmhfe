const G = [
  ['served', 'Customers served', [[10, 'First Rush'], [50, 'Steady Service'], [250, 'Busy Counter'], [1000, 'Crowd Pleaser'], [5000, 'Neighborhood Legend'], [25000, 'City Favorite']]],
  ['earned', 'Lifetime earnings', [[1e3, 'Pocket Change'], [1e4, 'Tidy Profit'], [1e5, 'Six Figure Grill'], [1e6, 'Millionaire Menu'], [1e7, 'Food Mogul'], [1e9, 'Burger Billionaire']]],
  ['level', 'Restaurant level', [[3, 'Rising Cook'], [5, 'Food Truck Boss'], [10, 'Diner Owner'], [15, 'Restaurateur'], [25, 'Chain Founder'], [40, 'Burger Empire']]],
  ['perfect', 'Perfect burgers', [[10, 'Good Timing'], [50, 'Sharp Hands'], [250, 'Grill Master'], [1000, 'Flawless']]],
  ['recipes', 'Recipes unlocked', [[5, 'Menu Builder'], [10, 'Recipe Collector'], [16, 'Full Menu']]],
  ['staff', 'Employees hired', [[1, 'First Hire'], [5, 'Growing Team'], [15, 'Kitchen Crew']]],
  ['upgrades', 'Upgrade levels', [[10, 'Tinkerer'], [50, 'Equipment Fan'], [150, 'Fully Loaded']]],
  ['rating', 'Star rating', [[4, 'Four Stars'], [4.5, 'Near Perfect']]],
  ['franchises', 'Franchises', [[1, 'First Franchise']]],
  ['combo', 'Best combo', [[5, 'On a Roll'], [15, 'Unstoppable']]],
  ['critics', 'Critics served', [[1, 'Critic Approved'], [5, 'Review Magnet']]]
];
const COSM = { 'served:3': 'logo-star', 'earned:3': 'logo-crown', 'level:3': 'theme-diner', 'level:5': 'theme-cafe', 'perfect:2': 'logo-flame', 'critics:1': 'logo-heart' };

export const ACH = [];
for (const [key, label, tiers] of G) {
  tiers.forEach(([goal, name], i) => {
    const reward = { cash: Math.round(100 * Math.pow(3.4, i)) };
    if (COSM[key + ':' + i]) reward.cosmetic = COSM[key + ':' + i];
    ACH.push({ id: key + i, key, name, label, goal, reward });
  });
}
export const AMAP = Object.fromEntries(ACH.map((a) => [a.id, a]));

export function getStat(g, key) {
  switch (key) {
    case 'served': return g.stats.served;
    case 'earned': return g.stats.lifetime;
    case 'level': return g.level;
    case 'perfect': return g.stats.perfect;
    case 'recipes': return Object.keys(g.recipes).filter((k) => g.recipes[k]).length;
    case 'staff': return Object.values(g.staff).reduce((a, s) => a + (s.n || 0), 0);
    case 'upgrades': return Object.values(g.up).reduce((a, n) => a + (n || 0), 0);
    case 'rating': return g.rating;
    case 'franchises': return g.franchise.count;
    case 'combo': return g.stats.bestCombo;
    case 'critics': return g.stats.critics;
    default: return 0;
  }
}
