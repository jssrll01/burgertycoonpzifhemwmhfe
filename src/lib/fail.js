const T = {
  money: 'Not enough money', level: 'Level too low', max: 'Already at the maximum', space: 'Storage is full',
  stock: 'Out of stock', owned: 'Already unlocked', gone: 'That customer left', done: 'Already finished', nope: 'Not available right now'
};
export const failText = (r) => T[r] || 'Action failed';
