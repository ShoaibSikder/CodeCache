import { lazy, Suspense, useEffect, useState } from 'react';
import { Play, Stethoscope, Terminal, SquareCode } from 'lucide-react';
import { BlockSkeleton, Skeleton } from '../components/Skeleton.jsx';
import LanguageMark from '../components/LanguageMark.jsx';
import { toolsAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

const Doctor = lazy(() => import('../components/Learning.jsx').then((m) => ({ default: m.CodeDoctor })));
const STARTER = {
  python: 'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("CodeCache"))',
  javascript: 'console.log("Hello, CodeCache");',
  cpp: '#include <iostream>\nint main() { std::cout << "Hello"; }',
};
const LABEL = { cpp: 'C++', javascript: 'JavaScript', python: 'Python', java: 'Java', c: 'C', go: 'Go' };

export default function Playground() {
  const [langs, setLangs] = useState(null);
  const [lang, setLang] = useState('python');
  const [drafts, setDrafts] = useState(STARTER);
  const [stdin, setStdin] = useState('');
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const [doctor, setDoctor] = useState(false);
  const [fallback, setFallback] = useState(false);
  const code = drafts[lang] || '';
  useEffect(() => {
    setPageTitle('Playground');
    toolsAPI
      .runtimes()
      .then((data) => {
        if (!data.length) throw Error();
        setLangs(data);
        if (!data.includes('python')) setLang(data[0]);
      })
      .catch(() => {
        setLangs(Object.keys(STARTER));
        setFallback(true);
      });
  }, []);
  async function run() {
    if (busy || !langs || !code.trim()) return;
    setBusy(true);
    setOut(null);
    try {
      setOut(await toolsAPI.run(lang, code, stdin));
    } catch (e) {
      setOut({
        status: 'Error',
        stderr: errorMessage(e, 'The runner is unavailable. Try again in a moment.'),
      });
    } finally {
      setBusy(false);
    }
  }
  function shortcut(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  }
  return (
    <div className="wrap py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Playground</h1>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted sm:block">Ctrl / ⌘ + Enter</span>
          <button className="btn-primary" disabled={busy || !langs || !code.trim()} onClick={run}>
            <Play size={15} fill="currentColor" />
            {busy ? 'Running…' : 'Run code'}
          </button>
        </div>
      </div>
      {fallback && (
        <p role="status" className="mb-3 text-sm text-muted">
          Couldn’t load runtimes. Showing the default languages.
        </p>
      )}
      <div onKeyDown={shortcut} className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section
          className="flex min-w-0 flex-col overflow-hidden rounded-card bg-code text-[#eceafa]"
          aria-label="Editor"
        >
          <div className="flex min-h-16 items-center justify-between gap-2 border-b border-white/10 px-5 text-sm">
            <h2 className="flex items-center gap-2 font-semibold">
              <SquareCode size={18} />
              Source code
            </h2>
            {langs ? (
              <label className="flex items-center gap-2">
                <LanguageMark slug={lang} size={20} />
                <select
                  aria-label="Language"
                  className="h-11 max-w-[140px] bg-code font-medium"
                  value={lang}
                  disabled={busy}
                  onChange={(e) => {
                    setLang(e.target.value);
                    setOut(null);
                  }}
                >
                  {langs.map((l) => (
                    <option key={l} value={l}>
                      {LABEL[l] || l}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="dark">
                <Skeleton className="h-8 w-24" />
              </div>
            )}
          </div>
          <textarea
            aria-label="Source code"
            value={code}
            onChange={(e) => setDrafts({ ...drafts, [lang]: e.target.value })}
            spellCheck={false}
            rows={12}
            className="block min-h-[260px] w-full flex-1 resize-y bg-transparent p-5 font-mono text-[15px] leading-7 focus-visible:outline-offset-[-4px]"
          />
        </section>
        <div className="flex min-w-0 flex-col gap-5">
          <div className="card p-5">
            <label htmlFor="stdin" className="block text-sm font-semibold">
              Standard input <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="stdin"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={2}
              placeholder="Input for your program"
              className="input mt-3 block bg-bg py-3 font-mono"
            />
          </div>
          <section aria-labelledby="out" className="card min-h-[220px] flex-1">
            <h2 id="out" className="flex items-center gap-2 border-b border-line p-5 font-semibold">
              <Terminal size={18} />
              Output
            </h2>
            <div role="status" className="p-5 text-sm">
              {busy ? (
                <BlockSkeleton label="Running code" />
              ) : !out ? (
                <p className="text-muted">Run your code to see the output here.</p>
              ) : (
                <>
                  <p className="mb-3 text-xs text-muted">
                    {out.status}
                    {out.time && ' · ' + out.time + 's'}
                    {out.memory && ' · ' + out.memory + ' KB'}
                  </p>
                  <pre className="whitespace-pre-wrap">{out.stdout}</pre>
                  <pre className="whitespace-pre-wrap text-danger">{out.stderr}</pre>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
      <section className="card mt-5 px-5">
        <button
          className="flex min-h-16 w-full items-center gap-3 text-left font-semibold"
          aria-expanded={doctor}
          onClick={() => setDoctor(!doctor)}
        >
          <Stethoscope size={19} className="text-brand" />
          Code Doctor<span className="ml-auto text-sm text-brand">{doctor ? 'Close' : 'Review code'}</span>
        </button>
        {doctor && (
          <div className="pb-5">
            <Suspense fallback={<BlockSkeleton />}>
              <Doctor key={lang} language={lang} initial={code} />
            </Suspense>
          </div>
        )}
      </section>
    </div>
  );
}
