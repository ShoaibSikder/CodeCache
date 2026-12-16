import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { categories } from '../lib/catalogCategories.js';
import { contentAPI, errorMessage } from '../services/api.js';
import LanguageMark from './LanguageMark.jsx';
import { Skeleton, ErrorNote } from './Skeleton.jsx';

export default function Catalog() {
  const [langs, setLangs] = useState(null);
  const [error, setError] = useState('');
  const [list, setList] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let current = true;
    contentAPI
      .languages()
      .then((data) => {
        if (current) setLangs(data);
      })
      .catch((e) => {
        if (current) setError(errorMessage(e));
      });
    return () => {
      current = false;
    };
  }, [attempt]);
  const groups = categories.map((cat) => ({
    ...cat,
    items: langs?.filter((l) => (l.category || 'language') === cat.id),
  }));
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[28px] font-bold tracking-[-.035em] sm:text-[32px]">Browse the library</h2>
        <div
          role="group"
          aria-label="Library view"
          className="flex rounded-[10px] border border-line bg-surface p-0.5"
        >
          {[LayoutGrid, List].map((Icon, i) => (
            <button
              key={i}
              className={'btn-icon h-10 w-10 ' + (list === !!i ? 'bg-brand/10 text-brand' : '')}
              onClick={() => setList(!!i)}
              aria-label={i ? 'List view' : 'Grid view'}
              aria-pressed={list === !!i}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
      </div>
      <Tabs.Root defaultValue="language" className="mt-4">
        <Tabs.List
          aria-label="Categories"
          className="no-scrollbar flex gap-6 overflow-x-auto border-b border-line sm:gap-9"
        >
          {groups.map(({ id, icon: Icon, label, items }) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="group flex min-h-[52px] shrink-0 items-center gap-2 border-b-2 border-transparent text-sm font-semibold text-muted hover:text-ink focus-visible:outline-offset-[-3px] data-[state=active]:border-brand data-[state=active]:text-brand sm:text-[15px]"
            >
              <Icon size={18} />
              {label}
              {items && (
                <span className="rounded-md bg-line/60 px-2 py-0.5 text-xs tabular-nums group-data-[state=active]:bg-brand/10">
                  {items.length}
                </span>
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {error ? (
          <div className="mt-5">
            <ErrorNote
              message={error}
              onRetry={() => {
                setError('');
                retry((n) => n + 1);
              }}
            />
          </div>
        ) : (
          groups.map(({ id, label, items }) => (
            <Tabs.Content key={id} value={id} aria-busy={!items}>
              {items?.length === 0 && (
                <p className="py-10 text-muted">No {label.toLowerCase()} published yet.</p>
              )}
              <ul
                className={
                  'mt-6 ' + (list ? 'divide-y divide-line' : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3')
                }
              >
                {!items &&
                  [1, 2, 3].map((i) => (
                    <li key={i}>
                      <Skeleton className="h-24" />
                    </li>
                  ))}
                {items?.map((l) => (
                  <li key={l.slug}>
                    <Link
                      to={'/language/' + l.slug}
                      className={
                        'catalog-link group flex items-center gap-4 ' +
                        (list ? 'py-4' : 'card min-h-[104px] p-5')
                      }
                    >
                      <LanguageMark slug={l.slug} />
                      <span
                        className={
                          'min-w-0 flex-1 ' +
                          (list ? 'flex flex-wrap items-center justify-between gap-2' : '')
                        }
                      >
                        <span className="block break-words text-lg font-bold tracking-tight group-hover:text-brand">
                          {l.name}
                        </span>
                        <span className="text-sm text-muted">
                          {l.topic_count} {l.topic_count === 1 ? 'section' : 'sections'}
                        </span>
                      </span>
                      <ArrowUpRight size={19} className="shrink-0 text-muted group-hover:text-brand" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Tabs.Content>
          ))
        )}
      </Tabs.Root>
    </>
  );
}
