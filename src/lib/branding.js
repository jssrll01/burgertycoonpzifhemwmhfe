import { Sandwich, ChefHat, Beef, Utensils, Store, Flame, Star, Crown, Heart, Smile, Glasses, Coffee } from 'lucide-react';

export const LOGOS = [
  { v: 'sandwich', label: 'Sandwich', icon: Sandwich },
  { v: 'chef', label: 'Chef hat', icon: ChefHat },
  { v: 'beef', label: 'Patty', icon: Beef },
  { v: 'utensils', label: 'Utensils', icon: Utensils },
  { v: 'store', label: 'Storefront', icon: Store },
  { v: 'logo-flame', label: 'Flame', icon: Flame, cosm: 'logo-flame' },
  { v: 'logo-star', label: 'Star', icon: Star, cosm: 'logo-star' },
  { v: 'logo-crown', label: 'Crown', icon: Crown, cosm: 'logo-crown' },
  { v: 'logo-heart', label: 'Heart', icon: Heart, cosm: 'logo-heart' }
];

export const AVATARS = [
  { v: 'chef', label: 'Chef', icon: ChefHat },
  { v: 'smile', label: 'Smile', icon: Smile },
  { v: 'cool', label: 'Cool', icon: Glasses },
  { v: 'coffee', label: 'Coffee', icon: Coffee },
  { v: 'beef', label: 'Patty', icon: Beef }
];

export const THEMES = [
  { v: 'classic', label: 'Classic' },
  { v: 'diner', label: 'Diner', cosm: 'theme-diner' },
  { v: 'cafe', label: 'Cafe', cosm: 'theme-cafe' }
];

export const CURRENCIES = [
  { v: '$', label: '$ Dollars', name: 'Dollars' },
  { v: '\u20AC', label: '\u20AC Euros', name: 'Euros' },
  { v: '\u00A3', label: '\u00A3 Pounds', name: 'Pounds' },
  { v: '\u00A5', label: '\u00A5 Yen', name: 'Yen' },
  { v: '\u20B1', label: '\u20B1 Pesos', name: 'Pesos' },
  { v: '\u20B9', label: '\u20B9 Rupees', name: 'Rupees' }
];

export const COSM_LABEL = {
  'logo-star': 'Star logo', 'logo-crown': 'Crown logo', 'logo-flame': 'Flame logo', 'logo-heart': 'Heart logo',
  'theme-diner': 'Diner theme', 'theme-cafe': 'Cafe theme'
};
