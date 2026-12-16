import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CodeCard from '../components/CodeCard.jsx';
import { EmptyState, ErrorNote, Skeleton } from '../components/Skeleton.jsx';
import { learnAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

export default function SavedItems() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setPageTitle('Saved');
    learnAPI
      .saved()
      .then(setItems)
      .catch((e) => setErr(errorMessage(e)));
  }, []);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="page-title">Saved snippets</h1>
      {err && (
        <div className="mt-6">
          <ErrorNote message={err} />
        </div>
      )}
      {!items && !err && (
        <div className="mt-6 space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      )}
      {items?.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title="Nothing saved yet"
            hint="Bookmark a snippet to find it here."
            action={
              <Link to="/" className="btn-primary">
                Browse languages
              </Link>
            }
          />
        </div>
      )}
      <ul className="mt-6 space-y-9">
        {items?.map((i) => (
          <li key={i.id}>
            <p className="mb-2 text-sm capitalize text-muted">
              <Link
                className="font-medium text-brand underline"
                state={{ section: i.category }}
                to={`/language/${i.slug}#${i.id}`}
              >
                {i.language}
              </Link>{' '}
              · {i.category}
            </p>
            <CodeCard
              id={i.id}
              title={i.title}
              code={i.code}
              language={i.slug}
              saved
              onSavedChange={(id, on) => !on && setItems((v) => v.filter((x) => x.id !== id))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
