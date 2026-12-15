import { lazy } from 'react';
import { PAGES } from './pages.js';

const mods = import.meta.glob('../pages/*.jsx');

function Pending() {
  return (
    <div className="empty">
      <div>
        <h3>Page not installed yet</h3>
        <p className="muted small">This page is delivered in Phase 2.</p>
      </div>
    </div>
  );
}

export const LAZY = Object.fromEntries(
  PAGES.map((p) => {
    const key = '../pages/' + p.file + '.jsx';
    return [p.id, lazy(() => (mods[key] ? mods[key]() : Promise.resolve({ default: Pending })))];
  })
);
