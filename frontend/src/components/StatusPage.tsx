import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface StatusPageProps {
  codeLabel: string;
  title: string;
  description: string;
  icon: LucideIcon;
  actionLabel?: string;
  actionTo?: string;
}

export function StatusPage({
  codeLabel,
  title,
  description,
  icon: Icon,
  actionLabel = 'Back to Events',
  actionTo = '/',
}: StatusPageProps) {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold tracking-widest text-fuchsia-600 uppercase dark:text-fuchsia-400">
        {codeLabel}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{description}</p>
      <Link
        to={actionTo}
        className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{actionLabel}</span>
      </Link>
    </section>
  );
}
