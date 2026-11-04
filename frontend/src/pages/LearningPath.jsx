import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Zap } from 'lucide-react';
import { DailyChallenge, BugFix } from '../components/Learning.jsx';
import { ErrorNote, PageSkeleton } from '../components/Skeleton.jsx';
import { contentAPI, learnAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

export default function LearningPath() {
  const [o, setO] = useState(null); const [langs, setLangs] = useState([]); const [trees, setTrees] = useState({}); const [err, setErr] = useState('');
  useEffect(() => {
    setPageTitle('Learning path');
    Promise.all([learnAPI.overview(), contentAPI.languages()]).then(async ([ov, ls]) => {
      setO(ov); setLangs(ls);
      const t = {}; for (const l of ls) t[l.slug] = await contentAPI.language(l.slug); setTrees(t);
    }).catch(e => setErr(errorMessage(e)));
  }, []);
  if (err) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorNote message={err} /></div>;
  if (!o) return <PageSkeleton />;

  const next = langs.map(l => ({ l, subs: trees[l.slug]?.sections.flatMap(s => s.subsections) || [] }));
  const nextTopic = next.flatMap(({ l, subs }) => subs.filter(s => !o.completed.includes(s.id)).map(s => ({ l, s })))[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Your learning path</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><p className="flex items-center gap-2 text-sm text-muted"><Zap size={16} className="text-xp" aria-hidden="true" />Total XP</p><p className="mt-1 font-display text-3xl font-bold">{o.xp}</p></div>
        <div className="card p-5"><p className="flex items-center gap-2 text-sm text-muted"><Flame size={16} className="text-xp" aria-hidden="true" />Day streak</p><p className="mt-1 font-display text-3xl font-bold">{o.streak}</p></div>
        <div className="card p-5"><p className="text-sm text-muted">Topics completed</p><p className="mt-1 font-display text-3xl font-bold">{o.completed.length}</p></div>
      </div>

      <section className="card mt-6 flex flex-wrap items-center justify-between gap-3 p-5">
        <div><h2 className="font-semibold">{nextTopic ? 'Up next' : 'All topics complete'}</h2><p className="text-sm text-muted">{nextTopic ? `${nextTopic.l.name}: ${nextTopic.s.title}` : 'Try a challenge to keep your streak.'}</p></div>
        {nextTopic && <Link className="btn-primary" to={`/language/${nextTopic.l.slug}#${nextTopic.s.id}`}>Continue</Link>}
      </section>

      <section className="mt-8" aria-labelledby="prog"><h2 id="prog" className="mb-3 text-xl font-bold">Progress by language</h2>
        <ul className="space-y-3">{next.map(({ l, subs }) => { const n = subs.filter(s => o.completed.includes(s.id)).length; const pct = subs.length ? Math.round(n / subs.length * 100) : 0; return (
          <li key={l.slug} className="card p-4"><div className="flex items-center justify-between"><Link to={`/language/${l.slug}`} className="font-semibold hover:text-brand">{l.name}</Link><span className="text-sm text-muted">{n} of {subs.length} topics</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${l.name} progress`}><div className="h-full bg-brand" style={{ width: `${pct}%` }} /></div></li>); })}</ul></section>

      <section className="mt-8 grid gap-6 md:grid-cols-2" aria-label="Practice">
        <div className="card p-5"><h2 className="mb-3 text-lg font-bold">Daily challenge <span className="text-sm font-normal text-muted">90 XP</span></h2><DailyChallenge slug="python" /></div>
        <div className="card p-5"><h2 className="mb-3 text-lg font-bold">Bug fix <span className="text-sm font-normal text-muted">60 XP</span></h2><BugFix /></div>
      </section>
    </div>
  );
}
