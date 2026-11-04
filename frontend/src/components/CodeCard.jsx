import { useEffect, useRef, useState } from 'react';
import { Bookmark, BookmarkCheck, Check, Copy, Pencil, Play, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { highlight } from '../lib/highlight.jsx';
import { learnAPI, toolsAPI, errorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function CodeCard({ id, title, code, language = 'text', saved = false, onSavedChange }) {
  const { user } = useAuth(); const nav = useNavigate();
  const [text, setText] = useState(code); const [edit, setEdit] = useState(false);
  const [copied, setCopied] = useState(false); const [busy, setBusy] = useState(false); const [out, setOut] = useState(null);
  const [isSaved, setIsSaved] = useState(saved); const timer = useRef();
  useEffect(() => setIsSaved(saved), [saved]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); toast.success('Copied to clipboard'); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 1800); }
    catch { toast.error('Copy failed. Select the code and press Ctrl+C.'); }
  };
  const run = async () => { setBusy(true); setOut(null); try { setOut(await toolsAPI.run(language, text)); } catch (e) { setOut({ status: 'Error', stderr: errorMessage(e) }); } finally { setBusy(false); } };
  const bookmark = async () => {
    if (!user) { toast('Sign in to save snippets', { action: { label: 'Sign in', onClick: () => nav('/login') } }); return; }
    try { const r = await learnAPI.toggleSaved(id); setIsSaved(r.saved); onSavedChange?.(id, r.saved); toast.success(r.saved ? 'Saved' : 'Removed from saved'); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  return (
    <figure className="overflow-hidden rounded-card border border-line bg-code text-[#e6eaf2]">
      <figcaption className="flex items-center justify-between gap-2 border-b border-white/10 py-1 pl-4 pr-2">
        <span className="min-w-0 truncate text-sm"><span className="font-medium">{title}</span> <span className="ml-2 font-mono text-xs text-[#9aa7bd]">{language}</span></span>
        <span className="flex shrink-0">
          {[
            [edit ? 'Stop editing' : 'Edit snippet', edit ? Check : Pencil, () => setEdit(e => !e)],
            ...(text !== code ? [['Reset to original', RotateCcw, () => setText(code)]] : []),
            [copied ? 'Copied' : 'Copy code', copied ? Check : Copy, copy],
            ...(id ? [[isSaved ? 'Remove from saved' : 'Save snippet', isSaved ? BookmarkCheck : Bookmark, bookmark]] : []),
          ].map(([label, Icon, fn]) => (
            <button key={label} onClick={fn} aria-label={label} title={label} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#b4c0d4] hover:bg-white/10 hover:text-white"><Icon size={17} /></button>
          ))}
          <button onClick={run} disabled={busy} className="ml-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-[#86e0a8] hover:bg-white/10 disabled:opacity-50"><Play size={15} aria-hidden="true" />{busy ? 'Running…' : 'Run'}</button>
        </span>
      </figcaption>
      {edit
        ? <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} aria-label={`Edit ${title}`} rows={Math.min(16, text.split('\n').length + 1)} className="block w-full resize-y bg-transparent p-4 font-mono text-sm leading-6 outline-none" />
        : <pre className="overflow-x-auto p-4 font-mono text-sm leading-6" tabIndex={0}><code>{highlight(text)}</code></pre>}
      {edit && <p className="border-t border-white/10 px-4 py-2 text-xs text-[#9aa7bd]">Local edit. The lesson is unchanged.</p>}
      {out && (
        <div className="border-t border-white/10 bg-black/30 p-4 font-mono text-sm" role="status" aria-live="polite">
          <p className="mb-1 text-xs text-[#9aa7bd]">{out.status}{out.time && ` · ${out.time}s`}{out.memory && ` · ${out.memory} KB`}</p>
          {out.stdout && <pre className="whitespace-pre-wrap">{out.stdout}</pre>}
          {out.stderr && <pre className="whitespace-pre-wrap text-[#ff9b9b]">{out.stderr}</pre>}
        </div>
      )}
    </figure>
  );
}
