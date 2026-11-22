import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { categories } from '../lib/catalogCategories.js';
import * as Tabs from '@radix-ui/react-tabs';
import SearchBox from '../components/SearchBox.jsx';
import CodeCard from '../components/CodeCard.jsx';
import { ErrorNote, Skeleton } from '../components/Skeleton.jsx';
import { contentAPI, errorMessage } from '../services/api.js';
import { SITE, setPageTitle } from '../lib/site.js';


const DEMOS = {
  python: { label: 'Python', code: 'def greet(name="world"):\n    return "Hello, {}".format(name)\n\nprint(greet("CodeCache"))' },
  javascript: { label: 'JavaScript', code: 'const greet = (name = "world") => `Hello, ${name}`;\nconsole.log(greet("CodeCache"));' },
  cpp: { label: 'C++', code: '#include <iostream>\nint main() {\n  std::cout << "Hello, CodeCache" << std::endl;\n}' },
};

export default function Home() {
  const [langs, setLangs] = useState(null); const [err, setErr] = useState(''); const [demo, setDemo] = useState('python');
  const load = () => { setErr(''); contentAPI.languages().then(setLangs).catch(e => setErr(errorMessage(e))); };
  useEffect(() => { setPageTitle('Home'); load(); }, []);

  const groups = Object.fromEntries(categories.map(({ id }) => [id, []]));
  for (const item of langs || []) groups[item.category].push(item);

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-20">
          <div className="min-w-0">
            <h1 className="text-[clamp(2.25rem,6.5vw,3.75rem)] font-bold leading-[1.05] text-balance">{SITE.tagline}</h1>
            <p className="mt-4 max-w-[40ch] text-lg text-muted">Curated, editable snippets. Copy, run, ship.</p>
            <div className="mt-6 max-w-lg"><SearchBox size="lg" /></div>
          </div>
          <div className="min-w-0">
            <div role="tablist" aria-label="Example language" className="no-scrollbar mb-2 flex gap-1 overflow-x-auto">
              {Object.entries(DEMOS).map(([k, v]) => (
                <button key={k} role="tab" aria-selected={demo === k} onClick={() => setDemo(k)}
                  className={`min-h-[44px] shrink-0 rounded-lg px-4 text-sm font-medium ${demo === k ? 'bg-ink text-bg' : 'text-muted hover:text-ink'}`}>{v.label}</button>
              ))}
            </div>
            <CodeCard key={demo} title="hello" code={DEMOS[demo].code} language={demo} />
          </div>
        </div>
      </section>

      <section id="languages" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14" aria-labelledby="langs">
        <h2 id="langs" className="text-2xl font-bold">Browse the library</h2>
        <Tabs.Root defaultValue="language" className="mt-5">
          <Tabs.List aria-label="Library categories" className="flex overflow-x-auto border-b border-line">
            {categories.map(({ id, label, icon: Icon }) => (
              <Tabs.Trigger key={id} value={id} className="group flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-3 text-sm font-semibold text-muted hover:text-ink focus-visible:outline-offset-[-3px] data-[state=active]:border-brand data-[state=active]:text-brand sm:px-4">
                <Icon size={17} aria-hidden="true" />{label}
                <span className="rounded-full bg-surface px-2 text-xs tabular-nums group-data-[state=active]:bg-brand/10">{langs ? groups[id].length : '–'}</span>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        {err && <div className="mt-5"><ErrorNote message={err} onRetry={load} /></div>}
        {categories.map(({ id, label }) => <Tabs.Content value={id} key={id} aria-busy={!langs && !err}>
          {langs && !groups[id].length && <p className="py-8 text-sm text-muted">No {label.toLowerCase()} published yet.</p>}
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {!langs && !err && [0, 1, 2].map(i => <li key={i}><Skeleton className="h-20" /></li>)}
          {groups[id].map(l => (
            <li key={l.slug}>
              <Link to={`/language/${l.slug}`} className="card group flex min-h-[80px] items-center justify-between gap-3 p-5 transition-colors hover:border-brand">
                <span><span className="block font-display text-xl font-bold">{l.name}</span><span className="text-sm text-muted">{l.topic_count} sections</span></span>
                <ChevronRight size={20} aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" />
              </Link>
            </li>
          ))}
          </ul>
        </Tabs.Content>)}
        </Tabs.Root>
      </section>
    </>
  );
}
