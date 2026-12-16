import { lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Zap, CheckCircle2 } from 'lucide-react';
import LanguageMark from '../components/LanguageMark.jsx';
import { ErrorNote, BlockSkeleton, Deferred } from '../components/Skeleton.jsx';
import { contentAPI, learnAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

const DailyChallenge = lazy(() =>
  import('../components/Learning.jsx').then((m) => ({ default: m.DailyChallenge })),
);
const BugFix = lazy(() => import('../components/Learning.jsx').then((m) => ({ default: m.BugFix })));

export default function LearningPath() {
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    setPageTitle('Learning path');
    let current = true;
    async function load() {
      const [overview, languages] = await Promise.all([learnAPI.overview(), contentAPI.languages()]);
      if (!current) return;
      setStats(overview);
      const results = await Promise.all(
        languages.map(async (language) => {
          const outline = await contentAPI.outline(language.slug);
          const topics = outline.sections.flatMap((s) => s.subsections);
          const pending = topics.filter((t) => !overview.completed.includes(t.id));
          return {
            ...language,
            total: topics.length,
            completed: topics.length - pending.length,
            next: pending[0],
          };
        }),
      );
      if (current) setCourses(results);
    }
    load().catch((e) => {
      if (current) setError(errorMessage(e));
    });
    return () => {
      current = false;
    };
  }, [attempt]);
  const next =
    courses?.find((c) => c.next && c.slug === (stats.last_language_slug || stats.last_language)) ||
    courses?.find((c) => c.next);
  const hasTopics = courses?.some((c) => c.total);
  return (
    <div className="wrap py-10">
      <h1 className="page-title">Your learning path</h1>
      {stats ? (
        <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3 text-sm">
          {[
            [Zap, stats.xp, 'XP'],
            [Flame, stats.streak, 'day streak'],
            [CheckCircle2, stats.completed.length, 'topics completed'],
          ].map(([Icon, value, label]) => (
            <span key={label} className="flex items-center gap-2 text-muted">
              <Icon size={18} className="text-brand" />
              <strong className="text-lg text-ink">{value}</strong>
              {label}
            </span>
          ))}
        </div>
      ) : (
        !error && <BlockSkeleton label="Loading progress" rows={1} />
      )}
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          {error ? (
            <ErrorNote
              message={error}
              onRetry={() => {
                setError('');
                retry((n) => n + 1);
              }}
            />
          ) : !courses ? (
            <BlockSkeleton label="Loading topics" rows={7} />
          ) : (
            <>
              <section className="flex flex-wrap items-center justify-between gap-5 rounded-card bg-[rgb(var(--paper))] p-6">
                <div>
                  <h2 className="text-xl font-bold">
                    {next ? 'Up next' : hasTopics ? 'All topics complete' : 'No topics yet'}
                  </h2>
                  <p className="mt-1 text-muted">
                    {next ? next.name + ' · ' + next.next.title : 'Try a practice challenge.'}
                  </p>
                </div>
                {next && (
                  <Link className="btn-primary" to={'/language/' + next.slug + '#' + next.next.id}>
                    Continue <ArrowRight size={17} />
                  </Link>
                )}
              </section>
              <h2 className="mt-9 border-b border-line pb-4 text-xl font-bold">Progress by language</h2>
              <ul className="divide-y divide-line">
                {courses.map((c) => (
                  <li key={c.slug}>
                    <Link
                      to={'/language/' + c.slug}
                      className="flex items-center gap-4 py-5 hover:text-brand"
                    >
                      <LanguageMark slug={c.slug} size={28} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong>{c.name}</strong>
                          <span className="text-sm text-muted">
                            {c.completed} of {c.total} topics
                          </span>
                        </div>
                        <progress
                          aria-label={c.name + ' progress'}
                          className="mt-2 block h-2 w-full overflow-hidden rounded-full"
                          max={c.total || 1}
                          value={c.completed}
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <section className="min-w-0 space-y-5" aria-label="Practice">
          {[
            [DailyChallenge, 'Daily challenge', 90],
            [BugFix, 'Bug fix', 60],
          ].map(([Challenge, name, xp]) => (
            <div className="card p-5" key={name}>
              <h2 className="mb-4 flex items-center justify-between text-lg font-bold">
                {name}
                <span className="text-sm font-semibold text-brand">{xp} XP</span>
              </h2>
              <Deferred>
                <Challenge />
              </Deferred>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
