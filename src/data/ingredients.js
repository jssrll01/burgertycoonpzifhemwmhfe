export const INGREDIENTS = [
  { id: 'bun', name: 'Buns', cost: 2, shape: 'dome', color: '#d9983f' },
  { id: 'patty', name: 'Patties', cost: 5, shape: 'slab', color: '#7a3f1d', perish: true },
  { id: 'cheese', name: 'Cheese', cost: 1.5, shape: 'slice', color: '#ffc83d' },
  { id: 'lettuce', name: 'Lettuce', cost: 0.8, shape: 'wave', color: '#5fb85a', perish: true },
  { id: 'tomato', name: 'Tomato', cost: 1, shape: 'disc', color: '#e5392b', perish: true },
  { id: 'onion', name: 'Onion', cost: 0.7, shape: 'ring', color: '#f1e0c0' },
  { id: 'pickle', name: 'Pickles', cost: 0.6, shape: 'dots', color: '#7aa83a' },
  { id: 'bacon', name: 'Bacon', cost: 3, shape: 'strip', color: '#b5452b', perish: true },
  { id: 'sauce', name: 'Sauce', cost: 0.5, shape: 'drop', color: '#c8321f' },
  { id: 'potato', name: 'Potatoes', cost: 1.2, shape: 'stick', color: '#e8b84a' },
  { id: 'drink', name: 'Soda Syrup', cost: 1, shape: 'cup', color: '#c24a2a' },
  { id: 'chicken', name: 'Chicken', cost: 4.5, shape: 'slab', color: '#d99a45', perish: true },
  { id: 'veggie', name: 'Veggie Patty', cost: 4, shape: 'slab', color: '#8a7a3a' },
  { id: 'mushroom', name: 'Mushrooms', cost: 2, shape: 'cap', color: '#c9a77c', perish: true },
  { id: 'egg', name: 'Eggs', cost: 1.5, shape: 'egg', color: '#fff3e2', perish: true },
  { id: 'cream', name: 'Ice Cream', cost: 2, shape: 'swirl', color: '#fff0d6', perish: true },
  { id: 'jalapeno', name: 'Jalapenos', cost: 1, shape: 'dots', color: '#3f9a3a' }
];
export const ING = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));
export const BASE_CAP = 40;
