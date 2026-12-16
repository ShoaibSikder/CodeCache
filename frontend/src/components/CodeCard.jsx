import { useEffect, useRef, useState } from 'react';
import { BlockSkeleton } from './Skeleton.jsx';
import LanguageMark from './LanguageMark.jsx';
import { ChevronDown, Bookmark, BookmarkCheck, Check, Copy, Pencil, Play, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { highlight } from '../lib/highlight.jsx';
import { learnAPI, toolsAPI, errorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function CodeCard({
  id,
  title,
  code,
  language = 'text',
  saved = false,
  onSavedChange,
  choices,
  onSelect,
}) {
  const { user } = useAuth();
  const nav = useNavigate();
  const [text, setText] = useState(code || '');
  const [edit, setEdit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [isSaved, setIsSaved] = useState(saved);
  const timer = useRef();
  useEffect(() => setIsSaved(saved), [saved]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Copied to clipboard');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Copy failed. Select the code and press Ctrl+C.');
    }
  };
  const run = async () => {
    setBusy(true);
    setOut(null);
    try {
      setOut(await toolsAPI.run(language, text));
    } catch (e) {
      setOut({ status: 'Error', stderr: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };
  const bookmark = async () => {
    if (!user) {
      toast('Sign in to save snippets', {
        action: {
          label: 'Sign in',
          onClick: () => nav('/login', { state: { from: location.pathname + '#' + id } }),
        },
      });
      return;
    }
    try {
      const r = await learnAPI.toggleSaved(id);
      setIsSaved(r.saved);
      onSavedChange?.(id, r.saved);
      toast.success(r.saved ? 'Saved' : 'Removed from saved');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <figure
      id={id}
      className="scroll-mt-16 overflow-hidden lg:scroll-mt-0 rounded-card bg-code text-[#f2f1fb]"
    >
      <figcaption className="flex min-h-14 items-center justify-between gap-2 border-b border-white/10 px-4 sm:px-5">
        {choices ? (
          <>
            <span className="flex gap-[7px]" aria-hidden="true">
              {['#ff7773', '#ffca60', '#5ed6a0'].map((c) => (
                <span key={c} className="h-[11px] w-[11px] rounded-full" style={{ background: c }} />
              ))}
            </span>
            <label className="relative flex min-h-11 focus-within:outline focus-within:outline-offset-2 cursor-pointer items-center gap-2 text-sm font-medium">
              <LanguageMark slug={language} size={18} />
              {title}
              <ChevronDown size={15} />
              <select
                className="absolute inset-0 w-full cursor-pointer opacity-0"
                aria-label="Example language"
                value={language}
                onChange={(e) => onSelect(e.target.value)}
              >
                {Object.entries(choices).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <span className="min-w-0 truncate text-sm font-semibold">
            {title}
            <span className="ml-3 font-mono text-xs font-normal text-[#bab9d2]">{language}</span>
          </span>
        )}
        <button
          onClick={copy}
          className="flex min-h-11 shrink-0 items-center gap-2 text-sm text-[#cccbe0] hover:text-white"
          aria-label="Copy code"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      {edit ? (
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          aria-label={'Edit ' + title}
          rows={Math.min(16, text.split('\n').length)}
          className="block w-full resize-y bg-transparent p-4 font-mono text-sm leading-6 focus-visible:outline-offset-[-3px]"
        />
      ) : (
        <pre
          className="overflow-x-auto px-3 py-5 font-mono text-sm leading-6 focus-visible:outline-offset-[-3px] sm:px-6"
          tabIndex={0}
        >
          <code>
            {text.split('\n').map((line, i) => (
              <span key={i} className="block">
                <span
                  aria-hidden="true"
                  className="mr-4 inline-block min-w-[2ch] select-none text-right text-[#9998b5] sm:mr-6"
                >
                  {i + 1}
                </span>
                {highlight(line)}
              </span>
            ))}
          </code>
        </pre>
      )}
      <div className="flex min-h-[64px] items-center gap-1 border-t border-white/10 px-3 sm:px-5">
        <button
          onClick={() => setEdit(!edit)}
          className="btn px-1 text-[#cccbe0] hover:text-white"
          title="Edits are local"
        >
          {edit ? (
            <>
              <Check size={16} />
              Done
            </>
          ) : (
            <>
              <Pencil size={16} />
              Edit
            </>
          )}
        </button>
        {text !== code && (
          <button
            onClick={() => setText(code)}
            className="btn-icon text-white hover:bg-white/10 hover:text-white"
            aria-label="Reset to original"
          >
            <RotateCcw size={16} />
          </button>
        )}
        {id && (
          <button
            onClick={bookmark}
            aria-label={isSaved ? 'Remove from saved' : 'Save snippet'}
            className="btn-icon text-white hover:bg-white/10 hover:text-white"
          >
            {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        )}
        <button
          onClick={run}
          disabled={busy || !text.trim()}
          className="btn ml-auto min-h-10 bg-[#c4b6ff] text-[#241b49] hover:bg-[#d8ceff]"
        >
          <Play size={15} fill="currentColor" />
          {busy ? 'Running…' : 'Run code'}
        </button>
      </div>
      {(busy || out) && (
        <div role="status" className="dark border-t border-white/10 bg-black/20 px-5 py-3 font-mono text-sm">
          {busy ? (
            <BlockSkeleton label="Running code" rows={1} />
          ) : (
            <>
              <p className="mb-1 text-xs text-[#bab9d2]">
                {out.status}
                {out.time && ' · ' + out.time + 's'}
                {out.memory && ' · ' + out.memory + ' KB'}
              </p>
              {out.stdout && <pre className="whitespace-pre-wrap">{out.stdout}</pre>}
              {out.stderr && <pre className="whitespace-pre-wrap text-[#ffaaaa]">{out.stderr}</pre>}
            </>
          )}
        </div>
      )}
    </figure>
  );
}
