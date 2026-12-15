import { Store, ChefHat, ShoppingBasket, Wrench, Menu as MenuIcon, BookOpen, Users, UserRound, BarChart3, Trophy, CalendarCheck, Settings, Info } from 'lucide-react';

export const PAGES = [
  { id: 'home', file: 'Home', title: 'Restaurant', icon: Store, tab: 'home' },
  { id: 'kitchen', file: 'Kitchen', title: 'Kitchen', icon: ChefHat, tab: 'kitchen' },
  { id: 'shop', file: 'Inventory', title: 'Shop', icon: ShoppingBasket, tab: 'shop' },
  { id: 'upgrades', file: 'Upgrades', title: 'Upgrades', icon: Wrench, tab: 'upgrades' },
  { id: 'more', file: 'More', title: 'More', icon: MenuIcon, tab: 'more' },
  { id: 'menu', file: 'Menu', title: 'Menu', icon: BookOpen, tab: 'more' },
  { id: 'employees', file: 'Employees', title: 'Employees', icon: Users, tab: 'more' },
  { id: 'customers', file: 'Customers', title: 'Customers', icon: UserRound, tab: 'more' },
  { id: 'stats', file: 'Statistics', title: 'Statistics', icon: BarChart3, tab: 'more' },
  { id: 'achievements', file: 'Achievements', title: 'Achievements', icon: Trophy, tab: 'more' },
  { id: 'daily', file: 'Daily', title: 'Daily Challenges', icon: CalendarCheck, tab: 'more' },
  { id: 'settings', file: 'Settings', title: 'Settings', icon: Settings, tab: 'more' },
  { id: 'about', file: 'About', title: 'About', icon: Info, tab: 'more' }
];
export const TABS = PAGES.filter((p) => p.id === p.tab);
