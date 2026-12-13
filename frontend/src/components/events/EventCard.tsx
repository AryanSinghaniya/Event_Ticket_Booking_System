import { Calendar, MapPin } from 'lucide-react';
import type { Event } from '../../types/api';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { formatLocalDateTime, formatRupees } from '../../utils/format';

interface EventCardProps {
  event: Event;
  isStarted?: boolean;
  onBook?: (event: Event) => void;
}

function getSeatIndicator(seatsAvailable: number) {
  if (seatsAvailable === 0) {
    return {
      text: 'Sold out',
      textClass: 'text-red-600 dark:text-red-400',
      barClass: 'bg-red-500',
      percent: 0,
    };
  }

  if (seatsAvailable < 10) {
    return {
      text: `Only ${seatsAvailable} left`,
      textClass: 'text-amber-600 dark:text-amber-400',
      barClass: 'bg-amber-500',
      percent: Math.max(8, seatsAvailable * 5),
    };
  }

  return {
    text: `${seatsAvailable} seats available`,
    textClass: 'text-slate-600 dark:text-slate-300',
    barClass: 'bg-gradient-to-r from-indigo-600 to-violet-600',
    percent: Math.min(100, Math.max(20, Math.round((seatsAvailable / 200) * 100))),
  };
}

export function EventCard({ event, isStarted = false, onBook }: EventCardProps) {
  const category = CATEGORY_THEMES[event.category];
  const CategoryIcon = category.icon;
  const seats = getSeatIndicator(event.seatsAvailable);
  const isSoldOut = event.seatsAvailable === 0;
  const isDisabled = isSoldOut || isStarted;
  const buttonLabel = isSoldOut ? 'Sold out' : isStarted ? 'Started' : 'Book tickets';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div
        className={`relative flex h-32 flex-col justify-between overflow-hidden bg-gradient-to-br ${category.headerGradient} p-4 text-white`}
      >
        <CategoryIcon
          className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 rotate-12 text-white/20"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-xs ${category.badgeClasses}`}
          >
            <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{category.label}</span>
          </span>
          <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-xs font-medium text-white/95">
            {event.code}
          </span>
        </div>

        <p className="relative z-10 text-xl font-extrabold tracking-tight">
          {event.price === 0 ? 'Free' : formatRupees(event.price)}
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div>
          <h2 className="line-clamp-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {event.name}
          </h2>

          <dl className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <dt className="sr-only">Venue</dt>
              <dd className="line-clamp-1">{event.venue}</dd>
            </div>
            <div className="flex items-start gap-2">
              <Calendar
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <dt className="sr-only">Date and time</dt>
              <dd>{formatLocalDateTime(event.startsAt)}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span className={seats.textClass}>{seats.text}</span>
            </div>
            <div
              role="progressbar"
              aria-label="Seat availability"
              aria-valuenow={seats.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <div
                className={`h-full rounded-full transition-all duration-150 ${seats.barClass}`}
                style={{ width: `${seats.percent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onBook?.(event)}
            className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 text-sm font-semibold transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
              isDisabled
                ? 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:opacity-95'
            }`}
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
