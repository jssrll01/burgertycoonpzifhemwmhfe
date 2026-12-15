import { memo } from 'react';

const INK = '#3b2312';
const S = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
const SKIN = ['#f2c9a0', '#d9a273', '#a8744a', '#7a4f33'];
const HAIR = ['#3b2312', '#7a4a22', '#1f130b', '#c9922e'];
const SHIRT = { regular: '#8fb58a', student: '#e8b84a', office: '#6b7a8f', family: '#c9714b', critic: '#3b2312', vip: '#ffc83d' };
const NAME = { regular: 'Regular customer', student: 'Student', office: 'Office worker', family: 'Family', critic: 'Food critic', vip: 'VIP guest' };

function Person({ type, mood, seed }) {
  const sk = SKIN[seed % 4];
  const hr = HAIR[(seed >> 1) % 4];
  const mouth = mood === 'happy' ? 'M25 35 q7 7 14 0' : mood === 'angry' ? 'M25 39 q7 -6 14 0' : 'M26 37 h12';
  return (
    <g>
      <rect x="14" y="44" width="36" height="34" rx="12" fill={SHIRT[type] || SHIRT.regular} {...S} />
      {type === 'office' && <path d="M32 46 l-4 6 4 16 4 -16 z" fill="#e5392b" {...S} strokeWidth="1.5" />}
      {type === 'vip' && <path d="M24 49 l8 4 8 -4 v8 l-8 -4 -8 4 z" fill="#e5392b" {...S} strokeWidth="1.5" />}
      {type === 'student' && <path d="M21 46 v22 M43 46 v22" stroke={INK} strokeWidth="3" strokeLinecap="round" />}
      <circle cx="32" cy="29" r="14" fill={sk} {...S} />
      {type === 'student' && <path d="M18 27 a14 14 0 0 1 28 0 z" fill="#c9714b" {...S} />}
      {type === 'critic' && <g><rect x="16" y="14" width="32" height="5" rx="2" fill={INK} {...S} /><path d="M22 14 v-8 h20 v8 z" fill={INK} {...S} /></g>}
      {type === 'vip' && <path d="M20 18 l4 -10 l8 7 l8 -7 l4 10 z" fill="#ffc83d" {...S} />}
      {(type === 'regular' || type === 'office' || type === 'family') && <path d="M18 27 a14 14 0 0 1 28 0 q-14 -8 -28 0 z" fill={hr} {...S} />}
      <circle cx="26" cy="30" r="2" fill={INK} />
      <circle cx="38" cy="30" r="2" fill={INK} />
      {type === 'critic' && <g fill="none" stroke={INK} strokeWidth="1.5"><circle cx="26" cy="30" r="5" /><circle cx="38" cy="30" r="5" /><path d="M31 30 h2" /></g>}
      <path d={mouth} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export const CustomerArt = memo(function CustomerArt({ type = 'regular', mood = 'ok', seed = 0, size = 64 }) {
  const fam = type === 'family';
  return (
    <svg viewBox={fam ? '0 0 96 80' : '0 0 64 80'} width={fam ? size * 1.5 : size} height={size * 1.25} role="img" aria-label={NAME[type] || 'Customer'}>
      <ellipse cx={fam ? 48 : 32} cy="78" rx={fam ? 40 : 22} ry="2.5" fill="rgba(0,0,0,.25)" />
      <Person type={type} mood={mood} seed={seed} />
      {fam && <g transform="translate(58 30) scale(.55)"><Person type="student" mood={mood} seed={seed + 1} /></g>}
    </svg>
  );
});

export const ChefArt = memo(function ChefArt({ size = 64, seed = 1 }) {
  return (
    <svg viewBox="0 0 64 80" width={size} height={size * 1.25} role="img" aria-label="Chef">
      <ellipse cx="32" cy="78" rx="22" ry="2.5" fill="rgba(0,0,0,.25)" />
      <rect x="14" y="44" width="36" height="34" rx="12" fill="#fff3e2" {...S} />
      <path d="M24 50 h16 v20 h-16 z" fill="#ff8a1f" {...S} strokeWidth="1.5" />
      <circle cx="32" cy="29" r="14" fill={SKIN[seed % 4]} {...S} />
      <path d="M18 22 q-6 -12 6 -14 q4 -8 14 -2 q10 -2 10 8 q4 4 -2 8 z" fill="#fff3e2" {...S} />
      <rect x="18" y="20" width="28" height="6" fill="#fff3e2" {...S} />
      <circle cx="26" cy="31" r="2" fill={INK} />
      <circle cx="38" cy="31" r="2" fill={INK} />
      <path d="M25 36 q7 7 14 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
});
