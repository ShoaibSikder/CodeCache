import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SearchBox from '../components/SearchBox.jsx';
import { EmptyState, ErrorNote, Skeleton } from '../components/Skeleton.jsx';
import { contentAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setRes(null);
    setErr('');
    setPageTitle('Search results');
    if (!q) return;
    if (q.trim().length < 2) {
      setErr('Enter at least 2 characters to search.');
      return;
    }
    let current = true;
    contentAPI
      .search(q.trim())
      .then((result) => {
        if (current) setRes(result);
      })
      .catch((error) => {
        if (current) setErr(errorMessage(error));
      });
    return () => {
      current = false;
    };
  }, [q]);
  const total = res ? res.languages.length + res.topics.length + res.snippets.length : 0;
  const Group = ({ title, children }) => (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <ul className="divide-y divide-line border-y border-line">{children}</ul>
    </section>
  );
  const Row = ({ to, title, meta, body, section }) => (
    <li>
      <Link to={to} state={{ section }} className="block py-4 hover:text-brand">
        <span className="font-semibold">{title}</span>
        <span className="ml-2 text-xs text-muted">{meta}</span>
        {body && <span className="mt-1 block truncate font-mono text-xs text-muted">{body}</span>}
      </Link>
    </li>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="page-title">{q ? `Results for “${q}”` : 'Search'}</h1>
      <div className="mt-4">
        <SearchBox key={q} initial={q} autoFocus={!q} />
      </div>
      <div aria-live="polite">
        {q && !res && !err && (
          <div className="mt-8 space-y-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}
        {err && (
          <div className="mt-8">
            <ErrorNote message={err} />
          </div>
        )}
        {res && total === 0 && (
          <div className="mt-8">
            <EmptyState
              title={`Nothing found for “${q}”`}
              hint="Check the spelling, or try a shorter keyword like “loop” or “array”."
            />
          </div>
        )}
        {res && total > 0 && <p className="mt-4 text-sm text-muted">{total} results</p>}
      </div>
      {res?.languages.length > 0 && (
        <Group title="Languages">
          {res.languages.map((l) => (
            <Row key={l.slug} to={`/language/${l.slug}`} title={l.name} body={l.description} />
          ))}
        </Group>
      )}
      {res?.topics.length > 0 && (
        <Group title="Topics">
          {res.topics.map((t) => (
            <Row
              key={t.id}
              to={`/language/${t.slug}#${t.id}`}
              title={t.title}
              meta={`${t.language} · ${t.section}`}
            />
          ))}
        </Group>
      )}
      {res?.snippets.length > 0 && (
        <Group title="Snippets">
          {res.snippets.map((s) => (
            <Row
              key={s.id}
              section={s.section}
              to={`/language/${s.slug}${s.topicId ? '#' + s.topicId : ''}`}
              title={s.title}
              meta={`${s.language} · ${s.topic}`}
              body={s.preview}
            />
          ))}
        </Group>
      )}
    </div>
  );
}
