import { lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'sonner';
import ContentRenderer from '../components/ContentRenderer.jsx';
import LanguageMark from '../components/LanguageMark.jsx';
import * as Tabs from '@radix-ui/react-tabs';
import { EmptyState, ErrorNote, PageSkeleton, BlockSkeleton, Deferred } from '../components/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { contentAPI, learnAPI, errorMessage } from '../services/api.js';
import { breadcrumbSchema, setPageSEO } from '../lib/site.js';

const Practice = lazy(() =>
  import('../components/Learning.jsx').then(({ Quiz, Notes, CodeDoctor }) => ({
    default: ({ slug, tab }) =>
      tab === 'quiz' ? (
        <Quiz language={slug} />
      ) : tab === 'notes' ? (
        <Notes slug={slug} />
      ) : (
        <CodeDoctor language={slug} />
      ),
  })),
);
const TABS = [
  ['quiz', 'Quiz'],
  ['notes', 'Notes'],
  ['doctor', 'Code Doctor'],
];

function LessonSection({ section, slug, saved, setSaved, done, complete, requested }) {
  const root = useRef(null);
  const [items, setItems] = useState(section.items);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const inline = section.subsections.every((topic) => Array.isArray(topic.items));

  useEffect(() => {
    if (items || inline) return;
    let current = true;
    const load = () =>
      contentAPI
        .sectionItems(slug, section.id)
        .then((data) => {
          if (current) setItems(data);
        })
        .catch((e) => {
          if (current) setError(errorMessage(e));
        });
    if (requested || !('IntersectionObserver' in window)) {
      load();
      return () => {
        current = false;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(root.current);
    return () => {
      current = false;
      observer.disconnect();
    };
  }, [slug, section.id, items, inline, attempt, requested]);

  const grouped = useMemo(() => {
    const groups = new Map();
    for (const item of items || []) {
      if (!groups.has(item.subsection_id)) groups.set(item.subsection_id, []);
      groups.get(item.subsection_id).push(item);
    }
    return groups;
  }, [items]);

  return (
    <section ref={root} className="mb-12" aria-labelledby={`h-${section.id}`}>
      <h2 id={`h-${section.id}`} className="mb-5 border-b border-line pb-2 text-2xl font-bold">
        {section.title}
      </h2>
      {error && (
        <ErrorNote
          message={error}
          onRetry={() => {
            setError('');
            setAttempt((n) => n + 1);
          }}
        />
      )}
      <div className="space-y-12">
        {section.subsections.map((topic) => (
          <article key={topic.id} id={topic.id} className="scroll-mt-16 space-y-4 lg:scroll-mt-1">
            <h3 className="text-xl font-semibold">{topic.title}</h3>
            {items || inline ? (
              <>
                {(topic.items || grouped.get(topic.id) || []).map((item) => (
                  <ContentRenderer
                    key={item.id}
                    item={item}
                    language={slug}
                    savedIds={saved}
                    onSavedChange={(id, on) => setSaved((v) => (on ? [...v, id] : v.filter((x) => x !== id)))}
                  />
                ))}
                <button
                  onClick={() => complete(topic.id)}
                  disabled={done.includes(topic.id)}
                  className="btn-ghost"
                >
                  {done.includes(topic.id) ? (
                    <>
                      <CheckCircle2 size={16} className="text-ok" aria-hidden="true" />
                      Completed
                    </>
                  ) : (
                    'Mark complete'
                  )}
                </button>
              </>
            ) : (
              !error && <BlockSkeleton label="Loading lesson" />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function LanguagePage() {
  const { hash, state } = useLocation();
  const navigate = useNavigate();
  const { slug } = useParams();
  const { user } = useAuth();
  const [progressPending, setProgressPending] = useState(false);
  const [lang, setLang] = useState(null);
  const [err, setErr] = useState(null);
  const [done, setDone] = useState([]);
  const [saved, setSaved] = useState([]);
  const [tab, setTab] = useState('quiz');
  const [active, setActive] = useState('');

  useEffect(() => {
    let current = true;
    setLang(null);
    setErr(null);
    contentAPI
      .outline(slug, true)
      .then((result) => {
        if (current) setLang(result);
      })
      .catch((error) => {
        if (current) setErr(error);
      });
    return () => {
      current = false;
    };
  }, [slug]);
  useEffect(() => {
    if (!lang) return;
    const descriptionSource = lang.description?.replace(/\s+/g, ' ').trim();
    const description = descriptionSource
      ? descriptionSource.length <= 155 ? descriptionSource : `${descriptionSource.slice(0, 152).trimEnd()}...`
      : `Explore ${lang.name} topics, explanations, and code examples in the CodeCache programming reference.`;
    const fullTitle = `${lang.name} Tutorials & Examples | CodeCache`;
    const title = fullTitle.length <= 60 ? fullTitle : `${lang.name} | CodeCache`;
    const path = `/language/${slug}`;
    setPageSEO({
      title,
      description,
      path,
      schema: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: lang.name, path }]),
    });
  }, [lang, slug]);
  useEffect(() => {
    if (!user) {
      setDone([]);
      setSaved([]);
      return;
    }
    let current = true;
    setProgressPending(true);
    learnAPI
      .overview()
      .then((o) => {
        if (current) {
          setDone(o.completed);
          setSaved(o.saved);
        }
      })
      .catch(() => {
        if (current) toast.error('Couldn’t load progress.');
      })
      .finally(() => {
        if (current) setProgressPending(false);
      });
    learnAPI.lastLanguage(slug).catch(() => {});
    return () => {
      current = false;
    };
  }, [user, slug]);

  // Scroll-spy: highlight the topic currently in view
  useEffect(() => {
    if (!lang || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-90px 0px -65% 0px' },
    );
    document.querySelectorAll('article[id]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang]);
  useEffect(() => {
    if (!lang || !hash) return;
    const target = hash.slice(1);
    const scroll = () => {
      const element = document.getElementById(target);
      element?.scrollIntoView();
      return !!element;
    };
    if (scroll()) return;
    // A saved snippet can belong to a section whose items aren't mounted yet.
    const observer = new MutationObserver(() => {
      if (scroll()) observer.disconnect();
    });
    observer.observe(document.getElementById('main'), { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [lang, hash]);

  const complete = async (id) => {
    if (!user)
      return toast('Sign in to track topics', {
        action: {
          label: 'Sign in',
          onClick: () => navigate('/login', { state: { from: '/language/' + slug + '#' + id } }),
        },
      });
    try {
      const r = await learnAPI.complete(id);
      setDone((d) => [...new Set([...d, id])]);
      toast.success(r.xp_awarded ? `Topic complete · +${r.xp_awarded} XP` : 'Already complete');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  if (err)
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        {err.response?.status === 404 ? (
          <EmptyState
            title="Language not found"
            hint="It may have been renamed or removed."
            action={
              <Link className="btn-primary" to="/">
                Browse languages
              </Link>
            }
          />
        ) : (
          <ErrorNote message={errorMessage(err)} />
        )}
      </div>
    );
  if (!lang) return <PageSkeleton />;

  const subs = lang.sections.flatMap((s) => s.subsections);
  const pct = subs.length
    ? Math.round((subs.filter((s) => done.includes(s.id)).length / subs.length) * 100)
    : 0;
  const chip = (id) =>
    `flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm ${active === id ? 'border-brand bg-brand/10 font-semibold text-brand' : 'border-line bg-surface text-muted'}`;

  return (
    <>
      <nav
        aria-label="Topics"
        className="sticky top-16 md:top-[74px] z-30 border-b border-line bg-bg/95 backdrop-blur lg:hidden"
      >
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2 sm:px-6">
          {subs.map((s) => (
            <a key={s.id} id={`chip-${s.id}`} href={`#${s.id}`} className={chip(s.id)}>
              {done.includes(s.id) && <CheckCircle2 size={14} className="text-ok" aria-label="Completed" />}
              {s.title}
            </a>
          ))}
        </div>
      </nav>

      <div className="wrap grid gap-12 py-10 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden border-r border-line pr-4 lg:block" aria-label="Topics">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2">
            <Link
              className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
              to="/#languages"
            >
              Back to library
            </Link>
            {user && progressPending && <BlockSkeleton label="Loading progress" rows={1} />}
            {user && !progressPending && (
              <div className="mb-4">
                <div
                  className="h-2 overflow-hidden rounded-full bg-line"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progress"
                >
                  <div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">{pct}% complete</p>
              </div>
            )}
            <nav className="space-y-5">
              {lang.sections.map((s) => (
                <div key={s.id}>
                  <p className="mb-1 text-sm font-semibold">{s.title}</p>
                  <ul className="border-l border-line">
                    {s.subsections.map((ss) => (
                      <li key={ss.id}>
                        <a
                          href={`#${ss.id}`}
                          aria-current={active === ss.id ? 'location' : undefined}
                          className={`-ml-px flex min-h-[40px] items-center gap-2 border-l-2 pl-3 text-sm ${active === ss.id ? 'border-brand font-semibold text-brand' : 'border-transparent text-muted hover:text-ink'}`}
                        >
                          {done.includes(ss.id) ? (
                            <CheckCircle2 size={14} className="shrink-0 text-ok" aria-label="Completed" />
                          ) : (
                            <Circle size={14} className="shrink-0" aria-hidden="true" />
                          )}
                          {ss.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <a className="mt-6 inline-block font-semibold text-brand" href="#tools">
              Practice
            </a>
          </div>
        </aside>

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-muted">
            <Link className="hover:text-brand hover:underline" to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-ink">{lang.name}</span>
          </nav>
          <h1 className="page-title mb-9 flex items-center gap-4">
            <LanguageMark slug={slug} />
            {lang.name} reference and examples
          </h1>
          {!subs.length && (
            <EmptyState
              title="No topics published yet"
              hint="Check back later or explore the library."
              action={
                <Link to="/" className="btn-primary">
                  Library
                </Link>
              }
            />
          )}

          {lang.sections.map((section) => (
            <LessonSection
              requested={!!hash && section.title === state?.section}
              key={section.id}
              section={section}
              slug={slug}
              saved={saved}
              setSaved={setSaved}
              done={done}
              complete={complete}
            />
          ))}

          <section className="card p-4 sm:p-5" aria-labelledby="tools">
            <h2 id="tools" className="scroll-mt-16 lg:scroll-mt-1 mb-3 text-xl font-bold">
              Practice
            </h2>
            <Tabs.Root value={tab} onValueChange={setTab}>
              <Tabs.List
                aria-label="Practice"
                className="no-scrollbar mb-4 flex gap-1 overflow-x-auto border-b border-line"
              >
                {TABS.map(([k, l]) => (
                  <Tabs.Trigger
                    key={k}
                    value={k}
                    className={`min-h-[44px] shrink-0 border-b-2 px-4 text-sm font-medium ${tab === k ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}
                  >
                    {l}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <Tabs.Content value={tab}>
                <Deferred>
                  <Practice tab={tab} slug={lang.slug} key={slug} />
                </Deferred>
              </Tabs.Content>
            </Tabs.Root>
          </section>
        </div>
      </div>
    </>
  );
}
