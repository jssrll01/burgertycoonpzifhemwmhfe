import { memo } from 'react';
import { ING } from '../data/ingredients.js';

const INK = '#3b2312';
const S = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
const HT = { patty: 12, chicken: 12, veggie: 12, cheese: 5, lettuce: 7, tomato: 7, onion: 5, pickle: 5, bacon: 5, sauce: 4, mushroom: 8, egg: 6, jalapeno: 4 };

function Layer({ id, y, h, i }) {
  const c = ING[id] ? ING[id].color : '#999';
  const st = { animationDelay: i * 70 + 'ms' };
  let body;
  if (id === 'lettuce') {
    body = <path d={'M12 ' + (y + 3) + ' q8 -' + (h + 2) + ' 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 v' + (h - 2) + ' h-96 z'} fill={c} {...S} />;
  } else if (id === 'cheese') {
    body = <path d={'M12 ' + y + ' H108 V' + (y + h * 0.6) + ' L96 ' + (y + h * 1.7) + ' L84 ' + (y + h * 0.6) + ' H12 Z'} fill={c} {...S} />;
  } else if (id === 'pickle' || id === 'jalapeno') {
    body = <g>{[24, 42, 60, 78, 96].map((x) => <circle key={x} cx={x} cy={y + h / 2} r={h / 2 + 1.5} fill={c} {...S} strokeWidth="1.5" />)}</g>;
  } else if (id === 'bacon') {
    body = (
      <g>
        <rect x="12" y={y} width="96" height={h} rx="2" fill={c} {...S} />
        <path d={'M30 ' + y + ' l-6 ' + h + ' M54 ' + y + ' l-6 ' + h + ' M78 ' + y + ' l-6 ' + h + ' M102 ' + y + ' l-6 ' + h} {...S} stroke="#e8967a" strokeWidth="2" />
      </g>
    );
  } else if (id === 'egg') {
    body = (
      <g>
        <ellipse cx="60" cy={y + h / 2} rx="44" ry={h / 2 + 1} fill={c} {...S} />
        <circle cx="60" cy={y + h / 2} r={h / 2 - 0.5} fill="#ffc83d" {...S} strokeWidth="1.5" />
      </g>
    );
  } else if (id === 'mushroom') {
    body = <g>{[26, 50, 74, 96].map((x) => <ellipse key={x} cx={x} cy={y + h / 2} rx="11" ry={h / 2 + 1} fill={c} {...S} strokeWidth="1.5" />)}</g>;
  } else if (id === 'sauce') {
    body = <rect x="12" y={y} width="96" height={h} rx={h / 2} fill={c} {...S} />;
  } else if (id === 'patty' || id === 'chicken' || id === 'veggie') {
    body = <rect x="12" y={y} width="96" height={h} rx="6" fill={c} {...S} />;
  } else {
    body = <rect x="12" y={y} width="96" height={h} rx="2" fill={c} {...S} />;
  }
  return <g className="ly" style={st}>{body}</g>;
}

export const BurgerArt = memo(function BurgerArt({ layers = [], size = 120, label = 'Burger' }) {
  let y = 98;
  const items = [];
  layers.forEach((id, i) => {
    const h = HT[id] || 6;
    y -= h;
    items.push(<Layer key={i + id} id={id} y={y} h={h} i={i + 1} />);
  });
  const yb = y;
  const bun = ING.bun.color;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={label}>
      <ellipse cx="60" cy="114" rx="46" ry="4" fill="rgba(0,0,0,.25)" />
      <g className="ly">
        <path d="M12 98 H108 V106 Q108 114 98 114 H22 Q12 114 12 106 Z" fill={bun} {...S} />
      </g>
      {items}
      <g className="ly" style={{ animationDelay: (layers.length + 1) * 70 + 'ms' }}>
        <path d={'M12 ' + yb + ' C12 ' + (yb - 32) + ' 108 ' + (yb - 32) + ' 108 ' + yb + ' Z'} fill={bun} {...S} />
        {[[44, -14], [60, -19], [76, -14], [52, -8], [68, -8]].map(([dx, dy], k) => (
          <ellipse key={k} cx={dx} cy={yb + dy} rx="3" ry="1.6" fill="#fff3e2" transform={'rotate(' + (k * 30 - 30) + ' ' + dx + ' ' + (yb + dy) + ')'} />
        ))}
      </g>
    </svg>
  );
});

export const FriesArt = memo(function FriesArt({ size = 120 }) {
  const sticks = [[34, 34, 44], [44, 26, 52], [54, 32, 46], [64, 24, 54], [74, 30, 48], [84, 36, 42]];
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Fries">
      <ellipse cx="60" cy="114" rx="40" ry="4" fill="rgba(0,0,0,.25)" />
      {sticks.map(([x, y, h], i) => <rect key={i} x={x} y={y} width="9" height={h} rx="2" fill="#e8b84a" {...S} strokeWidth="1.5" transform={'rotate(' + (i * 4 - 10) + ' ' + (x + 4) + ' ' + (y + h) + ')'} />)}
      <path className="ly" d="M28 68 H92 L86 112 H34 Z" fill="#e5392b" {...S} />
      <path d="M31 84 H89 L87 98 H33 Z" fill="#fff3e2" {...S} strokeWidth="1.5" />
    </svg>
  );
});

export const ColaArt = memo(function ColaArt({ size = 120 }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Cola">
      <ellipse cx="60" cy="114" rx="34" ry="4" fill="rgba(0,0,0,.25)" />
      <path d="M62 12 L70 12 L68 40" fill="none" {...S} strokeWidth="3" stroke="#e5392b" />
      <path className="ly" d="M34 42 H86 L80 110 H40 Z" fill="#c24a2a" {...S} />
      <path d="M36 62 H84 L82 84 H38 Z" fill="#fff3e2" {...S} strokeWidth="1.5" />
      <rect x="30" y="34" width="60" height="10" rx="5" fill="#fff3e2" {...S} />
    </svg>
  );
});

export const LemonadeArt = memo(function LemonadeArt({ size = 120 }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Lemonade">
      <ellipse cx="60" cy="114" rx="34" ry="4" fill="rgba(0,0,0,.25)" />
      <path d="M62 14 L72 14 L66 44" fill="none" stroke="#ffc83d" strokeWidth="3" strokeLinecap="round" />
      <path className="ly" d="M34 36 H86 L80 110 H40 Z" fill="#ffe27a" {...S} />
      <path d="M36 52 H84 L82 70 H38 Z" fill="#fff3e2" opacity=".7" />
      <circle cx="86" cy="40" r="14" fill="#ffc83d" {...S} />
      <path d="M86 26 V54 M72 40 H100 M76 30 L96 50 M96 30 L76 50" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
});

export const RingsArt = memo(function RingsArt({ size = 120 }) {
  const ring = (cx, cy) => <path fillRule="evenodd" d={'M' + (cx - 26) + ' ' + cy + ' a26 16 0 1 0 52 0 a26 16 0 1 0 -52 0 Z M' + (cx - 12) + ' ' + cy + ' a12 7 0 1 0 24 0 a12 7 0 1 0 -24 0 Z'} fill="#e8b84a" {...S} />;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Onion rings">
      <ellipse cx="60" cy="114" rx="44" ry="4" fill="rgba(0,0,0,.25)" />
      <g className="ly">{ring(60, 92)}</g>
      <g className="ly" style={{ animationDelay: '80ms' }}>{ring(60, 70)}</g>
      <g className="ly" style={{ animationDelay: '160ms' }}>{ring(60, 48)}</g>
    </svg>
  );
});

export const ShakeArt = memo(function ShakeArt({ size = 120 }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Milkshake">
      <ellipse cx="60" cy="114" rx="30" ry="4" fill="rgba(0,0,0,.25)" />
      <path className="ly" d="M32 52 H88 L80 110 H40 Z" fill="#fff0d6" {...S} />
      <path d="M35 72 H85 L83 90 H37 Z" fill="#e0a85c" opacity=".55" />
      <path d="M30 52 Q30 34 46 34 Q50 20 62 22 Q76 20 80 34 Q92 36 90 52 Z" fill="#fff3e2" {...S} />
      <circle cx="62" cy="16" r="6" fill="#e5392b" {...S} strokeWidth="1.5" />
    </svg>
  );
});

export const IngredientArt = memo(function IngredientArt({ id, size = 40 }) {
  const ing = ING[id];
  if (!ing) return null;
  const c = ing.color;
  let g;
  switch (ing.shape) {
    case 'dome': g = <g><path d="M6 30 C6 8 42 8 42 30 Z" fill={c} {...S} /><rect x="6" y="32" width="36" height="8" rx="4" fill={c} {...S} /></g>; break;
    case 'slab': g = <rect x="6" y="14" width="36" height="20" rx="9" fill={c} {...S} />; break;
    case 'slice': g = <path d="M8 12 H40 V28 L32 38 L24 28 H8 Z" fill={c} {...S} />; break;
    case 'wave': g = <path d="M6 28 q6 -14 12 0 t12 0 t12 0 v6 h-36 z" fill={c} {...S} />; break;
    case 'disc': g = <g><circle cx="24" cy="24" r="16" fill={c} {...S} /><path d="M24 8 V40 M10 16 L38 32 M38 16 L10 32" stroke={INK} strokeWidth="1.2" /></g>; break;
    case 'ring': g = <path fillRule="evenodd" d="M24 8 a16 16 0 1 0 0.01 0 Z M24 17 a7 7 0 1 1 -0.01 0 Z" fill={c} {...S} />; break;
    case 'dots': g = <g><circle cx="14" cy="26" r="8" fill={c} {...S} /><circle cx="30" cy="20" r="8" fill={c} {...S} /><circle cx="28" cy="36" r="7" fill={c} {...S} /></g>; break;
    case 'strip': g = <path d="M6 16 q9 -8 18 0 t18 0 v8 q-9 -8 -18 0 t-18 0 z" fill={c} {...S} />; break;
    case 'drop': g = <path d="M24 6 C24 6 10 22 10 31 a14 14 0 0 0 28 0 C38 22 24 6 24 6 Z" fill={c} {...S} />; break;
    case 'stick': g = <g>{[10, 20, 30].map((x, i) => <rect key={x} x={x} y={8 + i * 2} width="8" height="32" rx="2" fill={c} {...S} transform={'rotate(' + (i * 6 - 6) + ' ' + (x + 4) + ' 24)'} />)}</g>; break;
    case 'cup': g = <g><path d="M12 14 H36 L33 42 H15 Z" fill={c} {...S} /><rect x="9" y="8" width="30" height="7" rx="3" fill="#fff3e2" {...S} /></g>; break;
    case 'cap': g = <g><path d="M6 26 C6 8 42 8 42 26 Z" fill={c} {...S} /><rect x="19" y="26" width="10" height="13" rx="3" fill="#fff3e2" {...S} /></g>; break;
    case 'egg': g = <g><ellipse cx="24" cy="24" rx="18" ry="14" fill={c} {...S} /><circle cx="24" cy="24" r="7" fill="#ffc83d" {...S} strokeWidth="1.5" /></g>; break;
    case 'swirl': g = <g><path d="M12 42 H36 L33 28 H15 Z" fill="#e8b84a" {...S} /><circle cx="24" cy="24" r="10" fill={c} {...S} /><circle cx="24" cy="13" r="6" fill={c} {...S} /></g>; break;
    default: g = <circle cx="24" cy="24" r="14" fill={c} {...S} />;
  }
  return <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false">{g}</svg>;
});

export const RecipeArt = memo(function RecipeArt({ recipe, size = 96 }) {
  if (!recipe) return null;
  if (recipe.layers) return <BurgerArt layers={recipe.layers} size={size} label={recipe.name} />;
  switch (recipe.art) {
    case 'fries': return <FriesArt size={size} />;
    case 'cola': return <ColaArt size={size} />;
    case 'lemonade': return <LemonadeArt size={size} />;
    case 'rings': return <RingsArt size={size} />;
    case 'shake': return <ShakeArt size={size} />;
    default: return null;
  }
});
