export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="h-32 animate-pulse bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-4 p-5">
        <div className="h-6 w-3/4 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <div className="h-4 w-2/3 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-1/2 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-2 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
