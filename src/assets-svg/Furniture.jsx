import { memo } from 'react';

const INK = '#3b2312';
const S = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
const WOOD = '#8a5a35';
const STEEL = '#b8b0a4';
const DARK = '#4d3523';
const wrap = (label, size, kids) => <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={label}>{kids}</svg>;

export const GrillArt = memo(function GrillArt({ size = 64 }) {
  return wrap('Grill station', size, <g>
    <rect x="6" y="26" width="52" height="26" rx="5" fill={DARK} {...S} />
    <path d="M12 34 H52 M12 40 H52 M12 46 H52" stroke={STEEL} strokeWidth="2" />
    <path d="M22 22 q-3 -6 1 -10 q1 5 5 6 q2 -4 -1 -8 q8 4 6 12 z" fill="#ff8a1f" {...S} strokeWidth="1.5" />
    <rect x="10" y="52" width="6" height="6" fill={DARK} {...S} />
    <rect x="48" y="52" width="6" height="6" fill={DARK} {...S} />
  </g>);
});

export const FryerArt = memo(function FryerArt({ size = 64 }) {
  return wrap('Fryer', size, <g>
    <rect x="8" y="28" width="48" height="26" rx="5" fill={STEEL} {...S} />
    <rect x="14" y="32" width="36" height="12" rx="3" fill="#ffc83d" {...S} strokeWidth="1.5" />
    <path d="M44 28 L54 12" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <circle cx="16" cy="49" r="2" fill="#e5392b" />
    <circle cx="24" cy="49" r="2" fill="#4cc36b" />
  </g>);
});

export const DrinkArt = memo(function DrinkArt({ size = 64 }) {
  return wrap('Drink station', size, <g>
    <rect x="14" y="8" width="36" height="46" rx="6" fill="#c24a2a" {...S} />
    <rect x="20" y="14" width="24" height="12" rx="3" fill="#fff3e2" {...S} strokeWidth="1.5" />
    <rect x="26" y="30" width="12" height="4" rx="1" fill={DARK} {...S} strokeWidth="1.5" />
    <path d="M24 54 H40 L38 44 H26 Z" fill="#fff3e2" {...S} strokeWidth="1.5" />
  </g>);
});

export const CounterArt = memo(function CounterArt({ size = 64 }) {
  return wrap('Counter and register', size, <g>
    <rect x="4" y="32" width="56" height="24" rx="4" fill={WOOD} {...S} />
    <rect x="2" y="28" width="60" height="6" rx="3" fill="#c9ab8a" {...S} />
    <rect x="34" y="14" width="20" height="14" rx="2" fill={DARK} {...S} />
    <rect x="37" y="17" width="14" height="6" fill="#4cc36b" opacity=".85" />
    <path d="M10 28 h10 l-2 -8 h-6 z" fill="#ffc83d" {...S} strokeWidth="1.5" />
  </g>);
});

export const TableArt = memo(function TableArt({ size = 64 }) {
  return wrap('Dining table', size, <g>
    <rect x="4" y="30" width="10" height="16" rx="4" fill={DARK} {...S} />
    <rect x="50" y="30" width="10" height="16" rx="4" fill={DARK} {...S} />
    <ellipse cx="32" cy="32" rx="22" ry="9" fill={WOOD} {...S} />
    <path d="M32 40 V56 M22 58 H42" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="32" cy="30" rx="6" ry="2.5" fill="#fff3e2" {...S} strokeWidth="1.5" />
  </g>);
});

export const PlantArt = memo(function PlantArt({ size = 64 }) {
  return wrap('Potted plant', size, <g>
    <path d="M32 40 C20 34 20 16 30 10 C34 20 40 28 32 40 Z" fill="#5fb85a" {...S} />
    <path d="M32 40 C44 34 46 20 38 14 C34 24 28 30 32 40 Z" fill="#4cc36b" {...S} />
    <path d="M18 40 H46 L42 58 H22 Z" fill="#c9714b" {...S} />
  </g>);
});
