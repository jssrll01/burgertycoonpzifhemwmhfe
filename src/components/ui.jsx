import { useRef, useState, useEffect } from 'react';
import { ChevronDown, Minus, Plus, Check } from 'lucide-react';
import { clamp } from '../lib/util.js';

export function Button({ variant = '', className = '', onClick, children, disabled, ...rest }) {
  const [rips, setRips] = useState([]);
  const down = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Math.random();
    setRips((a) => a.slice(-2).concat({ id, x: e.clientX - r.left, y: e.clientY - r.top }));
    setTimeout(() => setRips((a) => a.filter((x) => x.id !== id)), 520);
  };
  const cls = 'btn' + (variant ? ' btn-' + variant : '') + (className ? ' ' + className : '');
  return (
    <button type="button" {...rest} className={cls} disabled={disabled} onPointerDown={down} onClick={onClick}>
      {children}
      {rips.map((r) => <span key={r.id} className="rip" style={{ left: r.x, top: r.y }} />)}
    </button>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!on} aria-label={label} className={'tog' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <i />
    </button>
  );
}

export function Segmented({ value, options, onChange, label }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={o.v === value} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ value, min = 0, max = 99, step = 1, onChange, label }) {
  return (
    <div className="stp" role="group" aria-label={label}>
      <Button aria-label="Decrease" disabled={value <= min} onClick={() => onChange(clamp(value - step, min, max))}><Minus size={16} /></Button>
      <output>{value}</output>
      <Button aria-label="Increase" disabled={value >= max} onClick={() => onChange(clamp(value + step, min, max))}><Plus size={16} /></Button>
    </div>
  );
}

export function Slider({ value, min = 0, max = 1, step = 0.05, onChange, label }) {
  const ref = useRef(null);
  const p = max > min ? clamp((value - min) / (max - min), 0, 1) : 0;
  const set = (cx) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const q = clamp((cx - r.left) / Math.max(1, r.width), 0, 1);
    let v = min + q * (max - min);
    v = clamp(Number((Math.round(v / step) * step).toFixed(4)), min, max);
    if (v !== value) onChange(v);
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX); };
  const move = (e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) set(e.clientX); };
  const key = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(clamp(Number((value + step).toFixed(4)), min, max)); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(clamp(Number((value - step).toFixed(4)), min, max)); }
  };
  return (
    <div ref={ref} className="sld" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} onPointerDown={down} onPointerMove={move} onKeyDown={key}>
      <i style={{ transform: 'scaleX(' + p + ')' }} />
      <b style={{ left: p * 100 + '%' }} />
    </div>
  );
}

export function Select({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', h);
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', k); };
  }, [open]);
  const cur = options.find((o) => o.v === value) || options[0];
  return (
    <div className="sel" ref={ref}>
      <button type="button" className="selb" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span>{cur ? cur.label : ''}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="selm" role="listbox">
          {options.map((o) => (
            <button key={String(o.v)} type="button" role="option" aria-selected={o.v === value} onClick={() => { onChange(o.v); setOpen(false); }}>
              <span>{o.label}</span>
              {o.v === value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Bar({ value = 0, tone = '' }) {
  return <div className={'bar ' + tone} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamp(value, 0, 1) * 100)}><i style={{ transform: 'scaleX(' + clamp(value, 0, 1) + ')' }} /></div>;
}

export function Tag({ tone = '', children }) {
  return <span className={'tag ' + tone}>{children}</span>;
}

export function Card({ alert = false, className = '', children, ...rest }) {
  return <div {...rest} className={'card' + (alert ? ' alert' : '') + (className ? ' ' + className : '')}>{children}</div>;
}

export function Empty({ icon: Icon, title, text }) {
  return (
    <div className="empty">
      <div>
        {Icon && <Icon size={32} className="muted" />}
        <h3>{title}</h3>
        {text && <p className="muted small">{text}</p>}
      </div>
    </div>
  );
}
