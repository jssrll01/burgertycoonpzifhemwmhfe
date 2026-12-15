import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useUI } from '../store/ui.js';
import { useFmt } from '../hooks/useFmt.js';
import { formatDur } from '../lib/format.js';
import { applyUpdate } from '../lib/pwa.js';
import { Button } from './ui.jsx';

function useEsc(open, fn) {
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') fn(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, fn]);
}

export function Sheet({ open, title, onClose, children }) {
  useEsc(open, onClose);
  if (!open) return null;
  return (
    <div className="back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <h2>{title}</h2>
        <div className="sbody">{children}</div>
      </div>
    </div>
  );
}

export function Modal({ open, title, onClose, children }) {
  useEsc(open, onClose);
  if (!open) return null;
  return (
    <div className="back mid" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <div className="sbody">{children}</div>
      </div>
    </div>
  );
}

export function ToastHost() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className={'toast ' + t.kind}>{t.text}</div>)}
    </div>
  );
}

export function FloatHost() {
  const floats = useUI((s) => s.floats);
  return (
    <div className="floats" aria-hidden="true">
      {floats.map((f) => <span key={f.id} className={'float ' + f.kind} style={{ left: f.x + '%' }}>{f.text}</span>)}
    </div>
  );
}

export function ConfirmHost() {
  const c = useUI((s) => s.confirm);
  const answer = useUI((s) => s.answer);
  return (
    <Modal open={!!c} title={c ? c.title : ''} onClose={() => answer(false)}>
      {c && c.body && <p className="muted">{c.body}</p>}
      <div className="row between">
        <Button onClick={() => answer(false)}>Cancel</Button>
        <Button variant={c && c.danger ? 'danger' : 'primary'} onClick={() => answer(true)}>{(c && c.confirm) || 'Confirm'}</Button>
      </div>
    </Modal>
  );
}

export function OfflineHost() {
  const o = useUI((s) => s.offline);
  const close = useUI((s) => s.closeOffline);
  const f = useFmt();
  if (!o) return null;
  const rows = [
    ['Time away', formatDur(o.away)],
    ['Time counted', formatDur(o.eff)],
    ['Orders served', f.n(o.orders)],
    ['Sales', f.m(o.revenue)],
    ['Wages', '-' + f.m(o.wages)],
    ['Restocked', '-' + f.m(o.paid)]
  ];
  if (o.levels > 0) rows.push(['Levels gained', '+' + o.levels]);
  return (
    <Modal open title="Welcome back" onClose={close}>
      <div>
        {rows.map((r, i) => (
          <div key={r[0]} className="mrow rise" style={{ '--i': i }}>
            <span className="muted">{r[0]}</span>
            <span className="num">{r[1]}</span>
          </div>
        ))}
        <div className="mrow rise" style={{ '--i': rows.length }}>
          <strong>Net earned</strong>
          <strong className="gold num">{f.m(o.net)}</strong>
        </div>
      </div>
      <Button variant="primary" className="full" onClick={close}>Continue</Button>
    </Modal>
  );
}

export function UpdateBar() {
  const u = useUI((s) => s.update);
  if (!u) return null;
  return (
    <div className="upd" role="status">
      <span>A new version is ready</span>
      <Button variant="primary" onClick={applyUpdate}><RefreshCw size={16} />Update</Button>
    </div>
  );
}
