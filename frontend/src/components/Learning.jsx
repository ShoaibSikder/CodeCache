import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlockSkeleton, ErrorNote } from './Skeleton.jsx';
import { ListChecks, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { learnAPI, toolsAPI, errorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const day = () => new Date().toISOString().slice(0, 10);
const SignInHint = ({ what }) => (
  <p className="text-sm text-muted">
    <Link to="/login" className="font-semibold text-brand underline">
      Sign in
    </Link>{' '}
    to {what}.
  </p>
);

async function award(kind, key, language) {
  try {
    const r = await learnAPI.activity(kind, key, language);
    toast.success(r.xp_awarded ? `+${r.xp_awarded} XP` : 'Already counted');
  } catch (e) {
    toast.error(errorMessage(e));
  }
}

/* ---------- AI Quiz (FR21) with local fallback ---------- */
const FALLBACK = [
  {
    q: 'Which keyword declares a constant in JavaScript?',
    options: ['var', 'const', 'def', 'final'],
    answer: 1,
    why: 'const creates a binding that cannot be reassigned.',
  },
  {
    q: 'What does a list comprehension return in Python?',
    options: ['A tuple', 'A generator', 'A list', 'A set'],
    answer: 2,
    why: 'Square brackets build a new list.',
  },
  {
    q: 'Which operator prints to the console in C++ streams?',
    options: ['<<', '>>', '::', '->'],
    answer: 0,
    why: 'std::cout << value inserts into the output stream.',
  },
  {
    q: 'Which is safest when you need a value that never changes?',
    options: ['Global variable', 'Constant', 'Magic number', 'Comment'],
    answer: 1,
    why: 'Named constants document intent and prevent edits.',
  },
];
export function Quiz({ language, topic }) {
  const { user } = useAuth();
  const [qs, setQs] = useState(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fellBack, setFellBack] = useState(false);
  const start = async () => {
    setLoading(true);
    setI(0);
    setPick(null);
    setScore(0);
    setFellBack(false);
    try {
      const r = await toolsAPI.quiz(language, topic);
      setQs(
        r.questions.map((x) => ({
          q: x.question,
          options: x.options,
          answer: x.correctIndex ?? x.correct_index ?? x.answer,
          why: x.explanation,
        })),
      );
    } catch {
      setQs(FALLBACK);
      setFellBack(true);
    } finally {
      setLoading(false);
    }
  };
  const done = qs && i >= qs.length;
  useEffect(() => {
    if (done && user) award('quiz', `${language}:${topic || 'all'}:${day()}`, language);
  }, [done]); // eslint-disable-line
  if (loading) return <BlockSkeleton label="Loading quiz" rows={5} />;
  if (!qs)
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted">4 questions · 75 XP</p>
        <button className="btn-primary" onClick={start} disabled={loading}>
          <ListChecks size={16} aria-hidden="true" />
          {loading ? 'Generating…' : 'Start quiz'}
        </button>
      </div>
    );
  if (done)
    return (
      <div role="status" className="space-y-3">
        <h3 className="text-xl font-bold">
          You scored {score} of {qs.length}
        </h3>
        {!user && <SignInHint what="record XP for quizzes" />}
        <button className="btn-ghost" onClick={start}>
          New quiz
        </button>
      </div>
    );
  const cur = qs[i];
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted" aria-live="polite">
        Question {i + 1} of {qs.length}
        {fellBack && ' · offline questions (AI unavailable)'}
      </p>
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">{cur.q}</legend>
        <div className="grid gap-2">
          {cur.options.map((o, k) => {
            const shown = pick !== null;
            const right = k === cur.answer;
            return (
              <button
                key={o}
                disabled={shown}
                onClick={() => {
                  setPick(k);
                  if (right) setScore((s) => s + 1);
                }}
                className={`min-h-[44px] rounded-lg border px-4 text-left text-sm ${shown && right ? 'border-ok bg-ok/10' : shown && k === pick ? 'border-danger bg-danger/10' : 'border-line bg-surface hover:border-brand'}`}
              >
                {o}
                {shown && right && <span className="ml-2 font-semibold text-ok">Correct</span>}
                {shown && !right && k === pick && (
                  <span className="ml-2 font-semibold text-danger">Not quite</span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>
      {pick !== null && (
        <div role="status">
          <p className="mb-3 text-sm">{cur.why}</p>
          <button
            className="btn-primary"
            onClick={() => {
              setI(i + 1);
              setPick(null);
            }}
          >
            {i + 1 === qs.length ? 'See score' : 'Next question'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Personal notes with debounced autosave (FR13) ---------- */
export function Notes({ slug }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [state, setState] = useState('idle');
  const t = useRef();
  const [pending, setPending] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    if (user && pending)
      learnAPI
        .note(slug)
        .then((r) => {
          if (current) setText(r.content || '');
        })
        .catch(() => {
          if (current) setFailed(true);
        })
        .finally(() => {
          if (current) setPending(false);
        });
    return () => {
      current = false;
    };
  }, [slug, user, pending]);
  if (!user) return <SignInHint what="keep private notes for this language" />;
  if (pending) return <BlockSkeleton label="Loading notes" />;
  if (failed)
    return (
      <ErrorNote
        message="Couldn’t load your notes."
        onRetry={() => {
          setFailed(false);
          setPending(true);
        }}
      />
    );
  const change = (v) => {
    setText(v);
    setState('saving');
    clearTimeout(t.current);
    t.current = setTimeout(async () => {
      try {
        const r = await learnAPI.saveNote(slug, v);
        setState('saved');
        if (r.xp_awarded) toast.success(`+${r.xp_awarded} XP for your first note`);
      } catch (e) {
        setState('error');
        toast.error(errorMessage(e));
      }
    }, 800);
  };
  return (
    <div>
      <label htmlFor="notes" className="mb-1 block text-sm font-medium">
        Notes
      </label>
      <textarea
        id="notes"
        value={text}
        onChange={(e) => change(e.target.value)}
        rows={6}
        className="input py-2"
        placeholder="Write a note…"
      />
      <p className="mt-1 text-xs text-muted" role="status">
        {state === 'saving'
          ? 'Saving…'
          : state === 'saved'
            ? 'Saved'
            : state === 'error'
              ? 'Could not save. Your text is kept here.'
              : 'Autosaves'}
      </p>
    </div>
  );
}

/* ---------- AI Code Doctor (FR20) ---------- */
export function CodeDoctor({ language, initial = '' }) {
  const [code, setCode] = useState(initial);
  const [res, setRes] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    if (!code.trim()) {
      setErr('Paste some code first.');
      return;
    }
    setBusy(true);
    setErr('');
    setRes('');
    try {
      setRes((await toolsAPI.doctor(language, code)).result);
    } catch (e) {
      setErr(errorMessage(e, 'The AI review is unavailable right now.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-3">
      <label htmlFor="doc-code" className="block text-sm font-medium">
        Code to review ({language})
      </label>
      <textarea
        id="doc-code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={7}
        spellCheck={false}
        className="input py-2 font-mono"
        placeholder="Paste code with a bug…"
        aria-invalid={!!err}
      />
      {err && (
        <p role="alert" className="text-sm text-danger">
          {err}
        </p>
      )}
      <button className="btn-primary" onClick={go} disabled={busy}>
        <Stethoscope size={16} aria-hidden="true" />
        {busy ? 'Reviewing…' : 'Review my code'}
      </button>
      {busy && <BlockSkeleton label="Reviewing code" />}
      {res && (
        <pre role="status" className="card whitespace-pre-wrap p-4 font-sans text-sm">
          {res}
        </pre>
      )}
    </div>
  );
}

/* ---------- Practice: daily challenge (90 XP) + bug fix (60 XP) ---------- */
const DAILY = {
  python: { prompt: 'evens = [x for x in range(6)\n         if x % 2 == 0]\nprint(len(evens))', out: '3' },
  javascript: { prompt: 'console.log([1,2,3].map(n => n * 2).join("-"))', out: '2-4-6' },
  cpp: { prompt: 'std::cout << (7 / 2);', out: '3' },
};
export function DailyChallenge({ slug = 'python' }) {
  const { user } = useAuth();
  const c = DAILY[slug] || DAILY.python;
  const [v, setV] = useState('');
  const [res, setRes] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    const ok = v.trim() === c.out;
    setRes(ok);
    if (ok && user) await award('daily', `${slug}:${day()}`, slug);
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm">What does this print?</p>
      <pre className="overflow-x-auto rounded-lg bg-code p-3 font-mono text-sm text-[#e6eaf2]">
        {c.prompt}
      </pre>
      <label htmlFor="daily" className="sr-only">
        Your predicted output
      </label>
      <div className="flex gap-2">
        <input
          id="daily"
          className="input font-mono"
          value={v}
          onChange={(e) => setV(e.target.value)}
          placeholder="Type the output"
        />
        <button className="btn-primary">Check</button>
      </div>
      {res !== null && (
        <p role="status" className={res ? 'text-ok' : 'text-danger'}>
          {res ? 'Correct.' : 'Not yet. Trace it line by line and try again.'}
        </p>
      )}
      {!user && <SignInHint what="earn XP and keep a streak" />}
    </form>
  );
}
const BUG = {
  code: 'for i in range(3)\n    print(i)',
  opts: ['Add a colon after range(3)', 'Replace print with echo', 'Indent with tabs only'],
  right: 0,
  why: 'Python needs a colon at the end of a for statement.',
};
export function BugFix() {
  const { user } = useAuth();
  const [p, setP] = useState(null);
  return (
    <div className="space-y-3">
      <p className="text-sm">This code fails. Which fix works?</p>
      <pre className="overflow-x-auto rounded-lg bg-code p-3 font-mono text-sm text-[#e6eaf2]">
        {BUG.code}
      </pre>
      <div className="grid gap-2">
        {BUG.opts.map((o, k) => (
          <button
            key={o}
            onClick={() => {
              setP(k);
              if (k === BUG.right && user) award('bug_fix', 'py-colon', 'python');
            }}
            className="min-h-[44px] rounded-lg border border-line bg-surface px-4 text-left text-sm hover:border-brand"
          >
            {o}
          </button>
        ))}
      </div>
      {p !== null && (
        <p role="status" className={p === BUG.right ? 'text-ok' : 'text-danger'}>
          {p === BUG.right ? `Correct. ${BUG.why}` : 'Not quite. Read the error line again.'}
        </p>
      )}
    </div>
  );
}
