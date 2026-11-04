import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { contentAPI } from '../services/api.js';

// ARIA combobox: keyboard (arrows/enter/esc), "/" shortcut, debounced suggestions.
export default function SearchBox({ size = 'md', autoFocus = false }) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef(null); const nav = useNavigate(); const listId = useId();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setItems([]); return; }
    const t = setTimeout(() => contentAPI.suggestions(q.trim()).then(setItems).catch(() => setItems([])), 200);
    return () => clearTimeout(t);
  }, [q]);

  const submit = (e) => { e.preventDefault(); if (q.trim().length >= 2) { setOpen(false); nav(`/search?q=${encodeURIComponent(q.trim())}`); } };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); setOpen(false); nav(items[active].to); }
  };

  return (
    <form role="search" onSubmit={submit} className="relative w-full" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <label htmlFor={listId + 'i'} className="sr-only">Search languages, topics and snippets</label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input id={listId + 'i'} ref={ref} value={q} autoFocus={autoFocus} autoComplete="off"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
        role="combobox" aria-expanded={open && items.length > 0} aria-controls={listId} aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        placeholder="Search a topic or snippet…" className={`input pl-9 pr-10 ${size === 'lg' ? 'min-h-[52px] text-base' : ''}`} />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 font-mono text-xs text-muted sm:block" aria-hidden="true">/</kbd>
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="card absolute z-30 mt-1 w-full overflow-hidden shadow-lg">
          {items.map((it, i) => (
            <li key={it.to + it.label} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpen(false); nav(it.to); }}
                className={`flex min-h-[44px] w-full items-center justify-between px-3 text-left text-sm ${i === active ? 'bg-brand/10' : 'hover:bg-bg'}`}>
                <span>{it.label}</span><span className="text-xs text-muted">{it.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
