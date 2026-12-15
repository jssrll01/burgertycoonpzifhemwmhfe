import { useState } from 'react';
import { ChefHat, Timer, ShoppingBasket, Wrench, Gift } from 'lucide-react';
import { useG } from '../store/core.js';
import { setSetting } from '../store/play.js';
import { Sheet } from './overlay.jsx';
import { Button } from './ui.jsx';

const STEPS = [
  { icon: ChefHat, title: 'Cook and serve', text: 'Customers place orders. Open the Kitchen tab and tap Cook to prepare each step, then serve the order.' },
  { icon: Timer, title: 'Perfect timing', text: 'Tap when the marker is in the green zone. Perfect taps build a combo that raises every sale.' },
  { icon: ShoppingBasket, title: 'Keep stocked', text: 'Buy ingredients in the Shop. Low stock slows orders and makes customers leave.' },
  { icon: Wrench, title: 'Grow the business', text: 'Buy upgrades, unlock recipes and hire staff so the restaurant runs itself.' },
  { icon: Gift, title: 'Come back daily', text: 'Claim daily goals and the login bonus. You also earn while the app is closed.' }
];

export default function Onboarding() {
  const done = useG((g) => !!g.settings.tutorialDone);
  const [i, setI] = useState(0);
  const finish = () => { setSetting('tutorialDone', true); setI(0); };
  const s = STEPS[i];
  const I = s.icon;
  return (
    <Sheet open={!done} title="Welcome to Burger Tycoon" onClose={finish}>
      <div className="row" style={{ gap: 12, alignItems: 'flex-start', minHeight: 96 }}>
        <span className="ico"><I size={22} /></span>
        <div><h3>{s.title}</h3><p className="muted" style={{ marginTop: 6 }}>{s.text}</p></div>
      </div>
      <div className="steps">{STEPS.map((x, k) => <i key={x.title} className={k === i ? 'on' : ''} />)}</div>
      <div className="row between">
        <Button onClick={finish}>Skip</Button>
        {i < STEPS.length - 1 ? <Button variant="primary" onClick={() => setI(i + 1)}>Next</Button> : <Button variant="primary" onClick={finish}>Start playing</Button>}
      </div>
    </Sheet>
  );
}
