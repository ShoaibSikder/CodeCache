import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { CodeDoctor } from '../components/Learning.jsx';
import { toolsAPI, errorMessage } from '../services/api.js';
import { setPageTitle } from '../lib/site.js';

const STARTER = { python: 'print("Hello, CodeCache")', javascript: 'console.log("Hello, CodeCache");', cpp: '#include <iostream>\nint main() { std::cout << "Hello"; }' };
const LABEL = { cpp: 'C++', javascript: 'JavaScript', python: 'Python' };

export default function Playground() {
  const [langs, setLangs] = useState(['python', 'javascript', 'cpp']); const [lang, setLang] = useState('python');
  const [code, setCode] = useState(STARTER.python); const [stdin, setStdin] = useState(''); const [out, setOut] = useState(null); const [busy, setBusy] = useState(false);
  useEffect(() => { setPageTitle('Playground'); toolsAPI.runtimes().then(setLangs).catch(() => {}); }, []);

  const run = async () => {
    setBusy(true); setOut(null);
    try { setOut(await toolsAPI.run(lang, code, stdin)); } catch (e) { setOut({ status: 'Error', stderr: errorMessage(e, 'The runner is unavailable. Try again in a moment.') }); } finally { setBusy(false); }
  };
  const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run(); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="text-3xl font-bold">Playground</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="flex-1"><label htmlFor="lang" className="mb-1 block text-sm font-medium">Language</label>
              <select id="lang" className="input" value={lang} onChange={(e) => { setLang(e.target.value); if (STARTER[e.target.value] && code === STARTER[lang]) setCode(STARTER[e.target.value]); }}>
                {langs.map(l => <option key={l} value={l}>{LABEL[l] || l}</option>)}</select></div>
            <button className="btn-primary" onClick={run} disabled={busy}><Play size={16} aria-hidden="true" />{busy ? 'Running…' : 'Run'}</button>
          </div>
          <label htmlFor="src" className="sr-only">Source code</label>
          <textarea id="src" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={onKey} spellCheck={false} rows={14} className="block w-full rounded-card border border-line bg-code p-4 font-mono text-sm leading-6 text-[#e6eaf2]" />
          <p className="hidden text-xs text-muted sm:block">Ctrl/⌘ + Enter to run</p>
          <label htmlFor="stdin" className="block text-sm font-medium">Standard input (optional)</label>
          <textarea id="stdin" value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} className="input py-2 font-mono" />
        </div>
        <div className="space-y-6">
          <section aria-labelledby="out"><h2 id="out" className="mb-2 text-lg font-semibold">Output</h2>
            <div role="status" aria-live="polite" className="min-h-[140px] rounded-card border border-line bg-code p-4 font-mono text-sm text-[#e6eaf2]">
              {busy && 'Running…'}{!busy && !out && <span className="text-[#9aa7bd]">Run your code to see output here.</span>}
              {out && <><p className="mb-2 text-xs text-[#9aa7bd]">{out.status}{out.time && ` · ${out.time}s`}{out.memory && ` · ${out.memory} KB`}</p>{out.stdout && <pre className="whitespace-pre-wrap">{out.stdout}</pre>}{out.stderr && <pre className="whitespace-pre-wrap text-[#ff9b9b]">{out.stderr}</pre>}</>}
            </div></section>
          <section className="card p-5"><h2 className="mb-3 text-lg font-semibold">Code Doctor</h2><CodeDoctor key={lang} language={lang} initial="" /></section>
        </div>
      </div>
    </div>
  );
}
