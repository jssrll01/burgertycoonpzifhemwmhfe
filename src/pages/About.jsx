import { Info } from 'lucide-react';
import { setSetting } from '../store/play.js';
import { toast } from '../store/ui.js';
import { Button } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';

const HOW = [
  'Customers arrive and place orders. Open the Kitchen tab and tap Cook to prepare each step.',
  'Tap while the timing marker is in the green zone for perfect steps and combos.',
  'Buy ingredients in the Shop before they run out. Low stock slows orders and annoys customers.',
  'Spend money on Upgrades, new recipes and Employees to automate the restaurant.',
  'Claim daily goals, the login bonus and achievements. Your restaurant keeps earning while the app is closed.'
];
const LOG = [
  ['1.0.0', ['First release', 'Full restaurant simulation with 16 recipes and 6 customer types', 'Employees, upgrades, franchise prestige, achievements and daily challenges', 'Offline earnings, installable app, offline support']]
];

export default function About() {
  return (
    <>
      <PageHead icon={Info} title="About" sub="Burger Tycoon 1.0.0" />
      <div className="card sec">
        <h3>How to play</h3>
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {HOW.map((t) => <li key={t} className="muted">{t}</li>)}
        </ol>
        <Button onClick={() => { setSetting('tutorialDone', false); toast('Tutorial restarted', 'accent'); }}>Replay tutorial</Button>
      </div>
      <div className="card sec">
        <h3>Changelog</h3>
        {LOG.map(([v, items]) => (
          <div key={v}>
            <strong>{v}</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>{items.map((i) => <li key={i} className="muted">{i}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="card sec">
        <h3>Good to know</h3>
        <p className="small muted">Burger Tycoon uses virtual currency only. There are no payments, ads or gambling. Progress is stored on this device in local storage.</p>
        <p className="small muted">Right-click, text selection and developer shortcuts are disabled as a deterrent only. They cannot fully prevent inspection or save editing.</p>
      </div>
    </>
  );
}
