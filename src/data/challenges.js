import { rng, hashStr } from '../lib/util.js';

const T = [
  { key: 'served', goal: (l) => Math.round(10 + l * 2.5), reward: (g, l) => Math.round(g * (12 + 3 * l)) },
  { key: 'earned', goal: (l) => Math.max(100, Math.round((200 * Math.pow(1.35, l - 1)) / 10) * 10), reward: (g) => Math.round(g * 0.6) },
  { key: 'perfect', goal: (l) => 3 + Math.floor(l / 2), reward: (g, l) => g * (60 + 20 * l) },
  { key: 'rating', goal: (l) => (l < 5 ? 3.5 : l < 12 ? 4 : 4.5), reward: (g, l) => Math.round(250 * (1 + l * 0.5)) },
  { key: 'tips', goal: (l) => Math.round(50 * Math.pow(1.3, l - 1)), reward: (g) => g * 2 }
];

export function getDailyChallenges(date, level) {
  const R = rng(hashStr('daily' + date));
  const pool = T.slice();
  const out = [];
  while (out.length < 3 && pool.length) {
    const t = pool.splice(Math.floor(R() * pool.length), 1)[0];
    const goal = t.goal(level);
    out.push({ id: date + ':' + t.key, key: t.key, goal, reward: Math.round(t.reward(goal, level)) });
  }
  return out;
}

export function challengeText(c, fmt) {
  switch (c.key) {
    case 'served': return 'Serve ' + c.goal + ' customers';
    case 'earned': return 'Earn ' + fmt(c.goal) + ' in sales';
    case 'perfect': return 'Make ' + c.goal + ' perfect burgers';
    case 'rating': return 'Reach a ' + c.goal + ' star rating';
    case 'tips': return 'Collect ' + fmt(c.goal) + ' in tips';
    default: return 'Daily goal';
  }
}

const MULT = [1, 1.2, 1.5, 2, 2.5, 3, 5];
export const loginReward = (i, level) => Math.round((100 + level * 60) * MULT[((i % 7) + 7) % 7]);
