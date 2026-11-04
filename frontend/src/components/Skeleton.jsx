export const Skeleton = ({ className = 'h-4 w-full' }) => <div className={`skeleton ${className}`} aria-hidden="true" />;

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-12" role="status" aria-label="Loading page">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <div className="grid gap-4 pt-6 sm:grid-cols-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-32" />)}</div>
    </div>
  );
}

export function EmptyState({ title, hint, action }) {
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const ErrorNote = ({ message, onRetry }) => (
  <div role="alert" className="card flex flex-wrap items-center justify-between gap-3 border-danger/40 p-4 text-sm">
    <span className="text-danger">{message}</span>
    {onRetry && <button onClick={onRetry} className="btn-ghost">Try again</button>}
  </div>
);
