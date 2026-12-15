# Burger Tycoon

A mobile-first burger restaurant tycoon game built with React and Vite. Build and manage a virtual burger restaurant: cook and serve customers, buy ingredients, upgrade kitchen equipment, hire staff, unlock recipes, expand the dining room, and earn money even while the app is closed.

Virtual currency only. No payments, no ads, no gambling mechanics. All progress is stored in the browser with localStorage.

## Features

- Interactive restaurant layout that grows with tables, decor, outdoor seating and drive-thru lanes
- Tap-to-cook kitchen with a perfect-timing bar, combo meter and auto-cook by staff
- 16 recipes, 17 ingredients, 15 upgrades, 6 staff roles, 6 customer types
- Customer patience, tips, food critic events, rush hour, double income boosts, lucky drops, market price events
- 5-star satisfaction rating built from wait time, accuracy, quality, cleanliness and ambience
- Offline earnings with a configurable cap, efficiency and clock-tamper protection
- 38 achievements with rewards, daily challenges, 7-day login calendar, streaks
- Statistics with SVG charts, expense and profit report, activity log
- Franchise prestige system with a permanent income multiplier
- Settings: theme, number format, animation level, density, left-handed layout, sound, haptics, autosave, export and import with checksum
- Installable PWA that works fully offline (all art is inline SVG, all audio is synthesized)

## Quick start
npm install
npm run dev

Other commands:

npm run selftest   # economy and save-system simulation
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run deploy     # deploy to Cloudflare Workers

## Project structure

src/
pages/        one file per page (Home, Kitchen, Menu, Inventory, Upgrades, Employees,
Customers, Statistics, Achievements, Daily, Settings, About, More)
components/   shared UI controls, overlays, charts, error boundary, skeletons
assets-svg/   food, character and furniture illustrations (inline SVG)
layout/       app shell, top bar, bottom navigation
hooks/        game loop, number formatting, install prompt
lib/          economy, engine, actions, storage, audio, router, helpers
store/        game state, UI state, effects, quick actions
data/         recipes, ingredients, equipment, employees, customers, achievements, challenges
styles/       design tokens, UI, animations, page styles
public/         manifest, service worker, icons, headers
tools/          selftest.mjs and make_icons.py

## Economy formulas

| Item | Formula |
| --- | --- |
| Recipe price | round(sum(ingredient cost x qty) x 2.6 x (1 + 0.03 x unlock level) + 0.5 x prep seconds) |
| Item price | price x price slider x daily special (1.2) x sale multiplier |
| Demand | popularity x trend x price slider^-1.6 x special (1.5) |
| Arrivals per second | (0.09 + 0.008 x level) x (0.6 + 0.2 x rating) x marketing x place x tables x rush |
| Upgrade cost | round(base x growth^level) |
| XP to next level | round(40 x 1.32^(level - 1)) |
| Hire cost | round(hire x 1.7^count) |
| Training cost | round(train x 1.55^(level - 1)) |
| Wage per minute | wage x (1 + 0.15 x (level - 1)) |
| Satisfaction | 5 x (0.4 patience + 0.2 accuracy + 0.2 quality + 0.1 cleanliness + 0.1 ambience) |
| Offline earnings | min(away, cap) x min(demand, staff capacity) x efficiency, limited by stock |
| Franchise gain | floor(sqrt(run earnings / 50000)) points, each +15% income |

`npm run selftest` simulates 30 minutes of play and verifies pricing, inventory consumption, satisfaction, offline earnings, number formatting and save validation.

## Save system

The save is versioned, checksummed JSON in localStorage. Every load is validated and migrated, a rolling backup is kept, and corrupt or missing data falls back to defaults. Autosave runs on an interval and on `visibilitychange` and `pagehide`. Export and import use the same checksummed format.

## Cloudflare Workers deployment

`wrangler.jsonc`:

```jsonc
{
  "name": "burgertycoonxcl",
  "compatibility_date": "2025-06-01",
  "assets": { "directory": "./dist", "not_found_handling": "single-page-application" }
}

Dashboard settings for Workers Builds (Workers & Pages, Create, Import a repository):

SettingValue
Repositoryjssrll01/burgertycoonpzifhemwmhfe
Production branchmain
Root directory/
Build commandnpm run build
Deploy commandnpx wrangler deploy
Environment variableNODE_VERSION = 20

The Worker name in the dashboard must match the name in wrangler.jsonc (burgertycoonxcl).

Routing and caching notes:

• The app uses hash routes (/#/kitchen), so refreshing any page never returns a 404. not_found_handling is set to single-page-application as a second safety net.
• public/_headers serves sw.js and the manifest with no-cache and fingerprinted assets as immutable.
• The service worker is registered at /sw.js with scope /. It only caches network responses; saves live in localStorage and are never touched.
• Bump the V constant in public/sw.js when you want to force an update flow.

Troubleshooting

ProblemFix
Build fails: output not foundConfirm vite build writes to dist and assets.directory is ./dist
Deploy fails: no configMake sure wrangler.jsonc is committed at the repository root
Name mismatch warningMatch the dashboard Worker name to name in wrangler.jsonc
Wrong Node versionSet NODE_VERSION=20 or keep the .node-version file
Install fails: lockfileCommit package-lock.json and use npm install locally to refresh it
Old version after deployBump V in public/sw.js, redeploy, then accept the update bar
Blank icons in install dialogRun python3 tools/make_icons.py and commit public/icons

Interaction restrictions

Right-click, text selection, developer-tool shortcuts and pinch zoom are disabled. These are deterrents only. They cannot fully prevent inspection, and saves can still be edited by determined users.

Keyboard shortcuts

1 to 5 switch tabs, Space cooks, Enter serves, Q quick-buys an upgrade, R restocks, C cleans, S saves.
