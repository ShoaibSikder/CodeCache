import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'sonner';
import ContentRenderer from '../components/ContentRenderer.jsx';
import { Quiz, Notes, CodeDoctor } from '../components/Learning.jsx';
import { EmptyState, ErrorNote, PageSkeleton } from '../components/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { contentAPI, learnAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

const TABS = [['quiz', 'Quiz'], ['notes', 'Notes'], ['doctor', 'Code Doctor']];

export default function LanguagePage() {
  const { slug } = useParams(); const { user } = useAuth();
  const [lang, setLang] = useState(null); const [err, setErr] = useState(null);
  const [done, setDone] = useState([]); const [saved, setSaved] = useState([]); const [tab, setTab] = useState('quiz'); const [active, setActive] = useState('');

  useEffect(() => { setLang(null); setErr(null); contentAPI.language(slug).then(setLang).catch(setErr); }, [slug]);
  useEffect(() => { if (lang) setPageTitle(lang.name); }, [lang]);
  useEffect(() => {
    if (!user) { setDone([]); setSaved([]); return; }
    learnAPI.overview().then(o => { setDone(o.completed); setSaved(o.saved); }).catch(() => {});
    learnAPI.lastLanguage(slug).catch(() => {});
  }, [user, slug]);

  // Scroll-spy: highlight the topic currently in view
  useEffect(() => {
    if (!lang) return;
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-90px 0px -65% 0px' });
    document.querySelectorAll('article[id]').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [lang]);
  useEffect(() => { document.getElementById(`chip-${active}`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [active]);

  const complete = async (id) => {
    if (!user) return toast('Sign in to track topics');
    try { const r = await learnAPI.complete(id); setDone(d => [...new Set([...d, id])]); toast.success(r.xp_awarded ? `Topic complete · +${r.xp_awarded} XP` : 'Already complete'); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  if (err) return <div className="mx-auto max-w-xl px-4 py-16">{err.response?.status === 404 ? <EmptyState title="Language not found" hint="It may have been renamed or removed." action={<Link className="btn-primary" to="/">Browse languages</Link>} /> : <ErrorNote message={errorMessage(err)} />}</div>;
  if (!lang) return <PageSkeleton />;

  const subs = lang.sections.flatMap(s => s.subsections);
  const pct = subs.length ? Math.round((subs.filter(s => done.includes(s.id)).length / subs.length) * 100) : 0;
  const chip = (id) => `flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm ${active === id ? 'border-brand bg-brand/10 font-semibold text-brand' : 'border-line bg-surface text-muted'}`;

  return (
    <>
      <nav aria-label="Topics" className="sticky top-16 z-30 border-b border-line bg-bg/95 backdrop-blur lg:hidden">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2 sm:px-6">
          {subs.map(s => <a key={s.id} id={`chip-${s.id}`} href={`#${s.id}`} className={chip(s.id)}>{done.includes(s.id) && <CheckCircle2 size={14} className="text-ok" aria-label="Completed" />}{s.title}</a>)}
        </div>
      </nav>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Topics">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2">
            {user && <div className="mb-4"><div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress"><div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} /></div><p className="mt-1 text-xs text-muted">{pct}% complete</p></div>}
            <nav className="space-y-5">{lang.sections.map(s => (
              <div key={s.id}><p className="mb-1 text-sm font-semibold">{s.title}</p>
                <ul className="border-l border-line">{s.subsections.map(ss => (
                  <li key={ss.id}><a href={`#${ss.id}`} aria-current={active === ss.id ? 'location' : undefined} className={`-ml-px flex min-h-[40px] items-center gap-2 border-l-2 pl-3 text-sm ${active === ss.id ? 'border-brand font-semibold text-brand' : 'border-transparent text-muted hover:text-ink'}`}>
                    {done.includes(ss.id) ? <CheckCircle2 size={14} className="shrink-0 text-ok" aria-label="Completed" /> : <Circle size={14} className="shrink-0" aria-hidden="true" />}{ss.title}</a></li>))}</ul></div>))}</nav>
          </div>
        </aside>

        <div className="min-w-0">
          <h1 className="mb-8 text-[clamp(2rem,5vw,2.75rem)] font-bold">{lang.name}</h1>
          {lang.sections.map(s => (
            <section key={s.id} className="mb-12" aria-labelledby={`h-${s.id}`}>
              <h2 id={`h-${s.id}`} className="mb-5 border-b border-line pb-2 text-2xl font-bold">{s.title}</h2>
              <div className="space-y-12">{s.subsections.map(ss => (
                <article key={ss.id} id={ss.id} className="scroll-mt-36 space-y-4 lg:scroll-mt-24">
                  <h3 className="text-xl font-semibold">{ss.title}</h3>
                  {ss.items.map(it => <ContentRenderer key={it.id} item={it} language={lang.slug} savedIds={saved} onSavedChange={(id, on) => setSaved(v => on ? [...v, id] : v.filter(x => x !== id))} />)}
                  <button onClick={() => complete(ss.id)} disabled={done.includes(ss.id)} className="btn-ghost">{done.includes(ss.id) ? <><CheckCircle2 size={16} className="text-ok" aria-hidden="true" />Completed</> : 'Mark complete'}</button>
                </article>))}</div>
            </section>
          ))}

          <section className="card p-4 sm:p-5" aria-labelledby="tools">
            <h2 id="tools" className="mb-3 text-xl font-bold">Practice</h2>
            <div role="tablist" className="no-scrollbar mb-4 flex gap-1 overflow-x-auto border-b border-line">
              {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[44px] shrink-0 border-b-2 px-4 text-sm font-medium ${tab === k ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}>{l}</button>)}
            </div>
            <div role="tabpanel">{tab === 'quiz' ? <Quiz language={lang.slug} /> : tab === 'notes' ? <Notes slug={lang.slug} /> : <CodeDoctor language={lang.slug} />}</div>
          </section>
        </div>
      </div>
    </>
  );
}
