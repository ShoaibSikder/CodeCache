import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { contentAPI } from '../services/api.js';
import { BlockSkeleton } from './Skeleton.jsx';

export default function SearchBox({ initial = '', autoFocus = false }) {
  const [q, setQ] = useState(initial);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef(null);
  const nav = useNavigate();
  const listId = useId();
  const query = q.trim();
  const show = open && query.length >= 2;

  useEffect(() => {
    const focus = (e) => {
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
        !e.target.isContentEditable
      ) {
        e.preventDefault();
        ref.current.focus();
        ref.current.select();
      }
    };
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, []);

  useEffect(() => {
    if (!show) return;
    let current = true;
    const timer = setTimeout(
      () =>
        contentAPI
          .suggestions(query)
          .then((data) => {
            if (current) setItems(data);
          })
          .catch(() => {
            if (current) setItems([]);
          }),
      200,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, show]);

  function go(to) {
    setOpen(false);
    setActive(-1);
    ref.current.blur();
    nav(to);
  }
  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
    if (!show || !items?.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, items.length - 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    }
  }
  return (
    <form
      role="search"
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        go(items?.[active]?.to || '/search?q=' + encodeURIComponent(query));
      }}
    >
      <div className="flex h-[58px] items-center gap-3 rounded-xl border border-line bg-surface pl-4 pr-2 shadow-[0_3px_12px_#26145e0b] focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
        <Search className="shrink-0 text-muted" size={21} aria-hidden="true" />
        <input
          aria-label="Search languages, topics and snippets"
          ref={ref}
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          required
          pattern=".*\S.*\S.*"
          title="Enter at least two characters"
          onChange={(e) => {
            if (e.target.value.trim() !== query) setItems(null);
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={show && !!items?.length}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && items?.[active] ? listId + '-' + active : undefined}
          placeholder="Search topics or snippets…"
          className="h-full flex-1 bg-transparent text-base placeholder:text-muted focus:outline-none"
        />
        {!q && (
          <kbd
            className="hidden rounded-md border border-line bg-bg px-2 text-sm text-muted sm:block"
            aria-hidden="true"
          >
            /
          </kbd>
        )}
        <button aria-label="Search" className="btn-primary h-10 min-h-10 w-10 px-0">
          <ArrowRight size={20} />
        </button>
      </div>
      {show && (!items || items.length > 0) && (
        <div className="card absolute z-30 mt-2 w-full overflow-hidden shadow-lg">
          {!items ? (
            <div className="px-4">
              <BlockSkeleton label="Searching" rows={2} />
            </div>
          ) : (
            <ul id={listId} role="listbox" aria-label="Suggestions">
              {items.map((it, i) => (
                <li
                  key={i}
                  id={listId + '-' + i}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(it.to)}
                  className={
                    'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 text-sm ' +
                    (i === active ? 'bg-brand/10' : 'hover:bg-bg')
                  }
                >
                  <span>{it.label}</span>
                  <span className="text-xs text-muted">{it.kind}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
