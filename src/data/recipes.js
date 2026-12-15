export const RECIPES = [
  { id: 'classic', name: 'Classic Burger', kind: 'burger', ing: { bun: 1, patty: 1, lettuce: 1, tomato: 1, sauce: 1 }, layers: ['patty', 'lettuce', 'tomato', 'sauce'], prep: 6, lvl: 1, unlock: 0, pop: 1 },
  { id: 'cheese', name: 'Cheeseburger', kind: 'burger', ing: { bun: 1, patty: 1, cheese: 1, pickle: 1, sauce: 1 }, layers: ['patty', 'cheese', 'pickle', 'sauce'], prep: 7, lvl: 1, unlock: 0, pop: 0.95 },
  { id: 'fries', name: 'Fries', kind: 'side', ing: { potato: 2 }, art: 'fries', prep: 5, lvl: 1, unlock: 0, pop: 0.9 },
  { id: 'cola', name: 'Cola', kind: 'drink', ing: { drink: 1 }, art: 'cola', prep: 3, lvl: 1, unlock: 0, pop: 0.9 },
  { id: 'bacon', name: 'Bacon Burger', kind: 'burger', ing: { bun: 1, patty: 1, bacon: 1, cheese: 1, sauce: 1 }, layers: ['patty', 'bacon', 'cheese', 'sauce'], prep: 8, lvl: 2, unlock: 150, pop: 0.9 },
  { id: 'chickenb', name: 'Chicken Burger', kind: 'burger', ing: { bun: 1, chicken: 1, lettuce: 1, tomato: 1, sauce: 1 }, layers: ['chicken', 'lettuce', 'tomato', 'sauce'], prep: 8, lvl: 3, unlock: 400, pop: 0.9 },
  { id: 'lemonade', name: 'Lemonade', kind: 'drink', ing: { drink: 2 }, art: 'lemonade', prep: 3, lvl: 3, unlock: 300, pop: 0.8 },
  { id: 'veggieb', name: 'Veggie Burger', kind: 'burger', ing: { bun: 1, veggie: 1, lettuce: 1, tomato: 1, onion: 1 }, layers: ['veggie', 'lettuce', 'tomato', 'onion'], prep: 8, lvl: 4, unlock: 900, pop: 0.75 },
  { id: 'rings', name: 'Onion Rings', kind: 'side', ing: { onion: 2, sauce: 1 }, art: 'rings', prep: 6, lvl: 4, unlock: 700, pop: 0.8 },
  { id: 'shake', name: 'Milkshake', kind: 'drink', ing: { cream: 2 }, art: 'shake', prep: 5, lvl: 5, unlock: 1500, pop: 0.85 },
  { id: 'double', name: 'Double Stack', kind: 'burger', ing: { bun: 1, patty: 2, cheese: 2, pickle: 1, sauce: 1 }, layers: ['patty', 'cheese', 'patty', 'cheese', 'pickle', 'sauce'], prep: 10, lvl: 6, unlock: 3000, pop: 0.9 },
  { id: 'spicy', name: 'Spicy Burger', kind: 'burger', ing: { bun: 1, patty: 1, jalapeno: 2, cheese: 1, sauce: 1 }, layers: ['patty', 'jalapeno', 'cheese', 'sauce'], prep: 9, lvl: 7, unlock: 6000, pop: 0.8 },
  { id: 'bbq', name: 'BBQ Burger', kind: 'burger', ing: { bun: 1, patty: 1, bacon: 1, onion: 1, sauce: 2 }, layers: ['patty', 'bacon', 'onion', 'sauce'], prep: 10, lvl: 8, unlock: 12000, pop: 0.85 },
  { id: 'swiss', name: 'Mushroom Swiss', kind: 'burger', ing: { bun: 1, patty: 1, mushroom: 2, cheese: 2 }, layers: ['patty', 'mushroom', 'cheese'], prep: 10, lvl: 9, unlock: 25000, pop: 0.8 },
  { id: 'breakfast', name: 'Breakfast Burger', kind: 'burger', ing: { bun: 1, patty: 1, egg: 1, bacon: 1, cheese: 1 }, layers: ['patty', 'egg', 'bacon', 'cheese'], prep: 11, lvl: 10, unlock: 50000, pop: 0.75 },
  { id: 'deluxe', name: 'Deluxe Burger', kind: 'burger', ing: { bun: 1, patty: 2, bacon: 1, cheese: 1, lettuce: 1, tomato: 1, onion: 1, pickle: 1, sauce: 1 }, layers: ['patty', 'cheese', 'patty', 'bacon', 'lettuce', 'tomato', 'onion', 'pickle', 'sauce'], prep: 14, lvl: 12, unlock: 120000, pop: 0.8 }
];
export const RC = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
