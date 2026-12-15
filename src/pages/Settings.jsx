import { useRef, useState } from 'react';
import { Settings as Cog, Download, Upload, Save, Trash2, RotateCcw, Copy, Smartphone } from 'lucide-react';
import { G, useG } from '../store/core.js';
import { setSetting, saveNow, importSave, resetProgress, resetAll } from '../store/play.js';
import { toast, ask } from '../store/ui.js';
import { pack, usage } from '../lib/storage.js';
import { LOGOS, AVATARS, THEMES, CURRENCIES } from '../lib/branding.js';
import { HOME_STATS, DEFAULT_HOME } from '../lib/homeStats.js';
import { useInstall } from '../hooks/useInstall.js';
import { Bar, Button, Segmented, Select, Slider, Toggle } from '../components/ui.jsx';
import PageHead from '../components/PageHead.jsx';

function Row({ label, hint, children }) {
  return (
    <div className="setrow">
      <div className="lab"><div>{label}</div>{hint && <div className="small muted">{hint}</div>}</div>
      {children}
    </div>
  );
}

function Tog({ k, label, hint }) {
  const on = useG((g) => !!g.settings[k]);
  return <Row label={label} hint={hint}><Toggle on={on} label={label} onChange={(v) => setSetting(k, v)} /></Row>;
}

function Text({ k, label, max }) {
  const v = useG((g) => g.settings[k] || '');
  return (
    <label className="field">
      <span className="small muted">{label}</span>
      <input className="inp" value={v} maxLength={max} aria-label={label} autoComplete="off" onChange={(e) => setSetting(k, e.target.value)} />
    </label>
  );
}

function Seg({ k, label, options }) {
  const v = useG((g) => g.settings[k]);
  return <div className="field"><span className="small muted">{label}</span><Segmented value={v} label={label} options={options} onChange={(x) => setSetting(k, x)} /></div>;
}

export default function Settings() {
  useG((g) => JSON.stringify(g.settings) + '|' + Object.keys(g.cosmetics).join(','));
  const s = G.settings;
  const own = G.cosmetics;
  const inst = useInstall();
  const fileRef = useRef(null);
  const [paste, setPaste] = useState('');
  const hs = (s.homeStats || DEFAULT_HOME).split(',').filter(Boolean);
  const use = usage();

  const toggleStat = (id, on) => {
    let next = on ? hs.concat(id) : hs.filter((x) => x !== id);
    if (next.length < 1 || next.length > 6) { toast('Pick between 1 and 6 stats', 'bad'); return; }
    setSetting('homeStats', next.join(','));
  };

  const exportSave = () => {
    saveNow();
    const blob = new Blob([pack(G)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'burger-tycoon-save.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Save file exported', 'gold');
  };
  const copySave = async () => {
    try { await navigator.clipboard.writeText(pack(G)); toast('Save copied to clipboard', 'gold'); }
    catch (e) { toast('Copy is blocked. Use Export instead.', 'bad'); }
  };
  const doImport = async (text) => {
    const ok = await ask({ title: 'Import this save?', body: 'It replaces your current progress.', confirm: 'Import', danger: true });
    if (!ok) return;
    const r = importSave(text);
    if (r.ok) { toast('Save imported', 'gold'); setPaste(''); } else toast('Import failed: ' + r.reason, 'bad');
  };
  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { await doImport(await file.text()); } catch (err) { toast('Could not read that file', 'bad'); }
  };
  const doReset = async () => {
    if (await ask({ title: 'Reset progress?', body: 'Restaurant progress is erased. Settings and cosmetics are kept.', confirm: 'Reset', danger: true })) { resetProgress(); toast('Progress reset', 'accent'); }
  };
  const doResetAll = async () => {
    if (await ask({ title: 'Reset everything?', body: 'All progress, settings and cosmetics are erased.', confirm: 'Erase all', danger: true })) { resetAll(); toast('Everything reset', 'accent'); }
  };

  return (
    <>
      <PageHead icon={Cog} title="Settings" sub="Customize and manage your game" />

      <div className="card sec">
        <h3>Restaurant</h3>
        <Text k="name" label="Restaurant name" max={24} />
        <Text k="owner" label="Owner name" max={20} />
        <div className="field"><span className="small muted">Logo</span>
          <Select value={s.logo} label="Logo" onChange={(v) => setSetting('logo', v)} options={LOGOS.filter((l) => !l.cosm || own[l.cosm]).map((l) => ({ v: l.v, label: l.label }))} />
        </div>
        <div className="field"><span className="small muted">Owner avatar</span>
          <Select value={s.avatar} label="Avatar" onChange={(v) => setSetting('avatar', v)} options={AVATARS.map((a) => ({ v: a.v, label: a.label }))} />
        </div>
        <div className="field"><span className="small muted">Currency</span>
          <Select value={s.sym} label="Currency" onChange={(v) => { const c = CURRENCIES.find((x) => x.v === v); setSetting('sym', v); if (c) setSetting('currency', c.name); }} options={CURRENCIES.map((c) => ({ v: c.v, label: c.label }))} />
        </div>
      </div>

      <div className="card sec">
        <h3>Appearance</h3>
        <Seg k="theme" label="Theme" options={THEMES.filter((t) => !t.cosm || own[t.cosm]).map((t) => ({ v: t.v, label: t.label }))} />
        <Seg k="numStyle" label="Number format" options={[{ v: 'short', label: 'Short' }, { v: 'scientific', label: 'Scientific' }, { v: 'full', label: 'Full' }]} />
        <Seg k="anim" label="Animation intensity" options={[{ v: 'off', label: 'Off' }, { v: 'reduced', label: 'Reduced' }, { v: 'normal', label: 'Normal' }]} />
        <Seg k="density" label="Density" options={[{ v: 'comfortable', label: 'Comfortable' }, { v: 'compact', label: 'Compact' }]} />
        <Seg k="cardLayout" label="Card layout" options={[{ v: 'list', label: 'List' }, { v: 'grid', label: 'Grid' }]} />
        <Tog k="leftHanded" label="Left-handed layout" hint="Mirrors the bottom navigation" />
        <p className="small muted">Extra themes and logos unlock through achievements.</p>
      </div>

      <div className="card sec">
        <h3>Home screen stats</h3>
        {HOME_STATS.map((h) => <Row key={h.id} label={h.label}><Toggle on={hs.indexOf(h.id) >= 0} label={h.label} onChange={(v) => toggleStat(h.id, v)} /></Row>)}
      </div>

      <div className="card sec">
        <h3>Gameplay</h3>
        <Tog k="autoServe" label="Auto-serve" hint="Staff serve ready orders" />
        <Tog k="autoBuyCheapest" label="Auto-buy cheapest upgrade" />
        <Tog k="autoRestock" label="Auto-restock" hint="Needs the Auto-Restock upgrade" />
        <Tog k="spoilage" label="Ingredient spoilage" hint="Fresh items slowly spoil" />
        <Tog k="confirmBuy" label="Confirm large purchases" />
        <Tog k="confirmFranchise" label="Confirm before franchise" />
      </div>

      <div className="card sec">
        <h3>Feedback</h3>
        <Tog k="custAnim" label="Customer animation" />
        <Tog k="floatText" label="Floating text" />
        <Tog k="haptics" label="Haptic feedback" />
        <Tog k="sound" label="Sound effects" />
        <Row label="Volume"><div style={{ width: 150 }}><Slider value={s.volume} min={0} max={1} step={0.05} label="Volume" onChange={(v) => setSetting('volume', v)} /></div></Row>
        <Tog k="notif" label="Event notifications" />
        <Tog k="offlineSummary" label="Offline summary" hint="Show the welcome back report" />
        <Tog k="hints" label="Tutorial hints" />
      </div>

      <div className="card sec">
        <h3>Saving</h3>
        <Row label="Autosave interval"><Select value={s.autosave} label="Autosave interval" onChange={(v) => setSetting('autosave', v)} options={[{ v: 5, label: '5 seconds' }, { v: 15, label: '15 seconds' }, { v: 30, label: '30 seconds' }, { v: 60, label: '60 seconds' }]} /></Row>
        <Button variant="primary" onClick={() => { saveNow(); toast('Game saved', 'accent'); }}><Save size={16} /> Save now</Button>
        <div className="row between small"><span className="muted">Storage used</span><span className="num">{(use.bytes / 1024).toFixed(1)} KB of {(use.limit / 1048576).toFixed(0)} MB</span></div>
        <Bar value={use.bytes / use.limit} />
      </div>

      <div className="card sec">
        <h3>Data</h3>
        <div className="row wrapf">
          <Button onClick={exportSave}><Download size={16} /> Export</Button>
          <Button onClick={copySave}><Copy size={16} /> Copy</Button>
          <Button onClick={() => fileRef.current && fileRef.current.click()}><Upload size={16} /> Import file</Button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr" tabIndex={-1} aria-hidden="true" onChange={onFile} />
        <label className="field">
          <span className="small muted">Or paste save text</span>
          <textarea className="inp" value={paste} aria-label="Paste save text" onChange={(e) => setPaste(e.target.value)} />
        </label>
        <Button disabled={!paste.trim()} onClick={() => doImport(paste.trim())}><Upload size={16} /> Import pasted save</Button>
        <div className="row wrapf">
          <Button variant="danger" onClick={doReset}><RotateCcw size={16} /> Reset progress</Button>
          <Button variant="danger" onClick={doResetAll}><Trash2 size={16} /> Reset all</Button>
        </div>
      </div>

      <div className="card sec">
        <h3>Install app</h3>
        {inst.installed ? <p className="small muted">Burger Tycoon is installed on this device.</p>
          : inst.canInstall ? <Button variant="primary" onClick={() => inst.install()}><Smartphone size={16} /> Install Burger Tycoon</Button>
          : inst.ios ? <p className="small muted">On iPhone or iPad: tap the Share button in Safari, then choose Add to Home Screen.</p>
          : <p className="small muted">Use your browser menu and choose Install app or Add to Home screen.</p>}
      </div>

      <div className="card sec">
        <h3>Keyboard shortcuts</h3>
        {[['1 to 5', 'Switch tabs'], ['Space', 'Cook next step'], ['Enter', 'Serve a ready order'], ['Q', 'Quick buy upgrade'], ['R', 'Restock low items'], ['C', 'Clean'], ['S', 'Save']].map(([k, v]) => (
          <div key={k} className="mrow"><b className="num">{k}</b><span className="muted">{v}</span></div>
        ))}
      </div>
    </>
  );
}
