import { Suspense, useRef, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const Skeleton = ({ className = 'h-4 w-full' }) => (
  <div className={'skeleton ' + className} aria-hidden="true" />
);

export function BlockSkeleton({ label = 'Loading section', rows = 3 }) {
  return (
    <div role="status" aria-label={label} className="space-y-3 py-3">
      <Skeleton className="h-5 w-2/5" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={i === rows - 1 ? 'h-4 w-3/4' : 'h-4 w-full'} />
      ))}
    </div>
  );
}

export function Deferred({ children, fallback = <BlockSkeleton /> }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref}>{visible ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}</div>;
}

export function PageSkeleton() {
  const { pathname } = useLocation();
  const auth = ['/login', '/register', '/admin/login'].includes(pathname);
  const split = pathname === '/' || pathname === '/playground';
  const reader = pathname.startsWith('/language/');
  return (
    <div
      className={(auth ? 'mx-auto max-w-md px-5' : 'wrap') + ' space-y-6 py-12'}
      role="status"
      aria-label="Loading page"
    >
      <div
        className={
          split
            ? 'grid items-center gap-8 lg:grid-cols-2'
            : reader
              ? 'grid gap-8 lg:grid-cols-[240px_1fr]'
              : ''
        }
      >
        {reader && (
          <div className="hidden lg:block">
            <BlockSkeleton rows={8} />
          </div>
        )}
        <div className="space-y-5">
          <Skeleton className={pathname === '/' ? 'h-32 w-4/5' : 'h-10 w-2/5'} />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-12" />
          {auth && (
            <>
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </>
          )}
        </div>
        {split && <Skeleton className="h-80" />}
      </div>
      {!auth && <BlockSkeleton rows={5} />}
    </div>
  );
}

export function EmptyState({ title, hint, action }) {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-muted">{hint}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export const ErrorNote = ({ message, onRetry }) => (
  <div
    role="alert"
    className="card flex flex-wrap items-center justify-between gap-3 border-danger/40 p-4 text-sm"
  >
    <span className="text-danger">{message}</span>
    {onRetry && (
      <button onClick={onRetry} className="btn-ghost">
        Try again
      </button>
    )}
  </div>
);
