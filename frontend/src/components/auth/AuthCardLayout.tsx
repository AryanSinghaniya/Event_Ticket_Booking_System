import { Ticket } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthCardLayoutProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkTo: string;
  children: ReactNode;
}

export function AuthCardLayout({
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkTo,
  children,
}: AuthCardLayoutProps) {
  return (
    <div className="flex min-h-[calc(100vh-11rem)] items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 px-4 py-10 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950/40">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        {children}

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          {footerText}{' '}
          <Link
            to={footerLinkTo}
            className="font-semibold text-indigo-600 transition-colors duration-150 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-sm dark:text-indigo-400 dark:hover:text-violet-400 dark:focus-visible:ring-offset-slate-900"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </section>
    </div>
  );
}
