import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import type { BookingWithEvent } from '../../types/api';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { formatLocalDateTime, formatRupees } from '../../utils/format';

interface BookingItemProps {
  booking: BookingWithEvent;
  nowMs: number;
  onRequestCancel: (booking: BookingWithEvent) => void;
}

export function BookingItem({ booking, nowMs, onRequestCancel }: BookingItemProps) {
  const category = CATEGORY_THEMES[booking.event.category];
  const CategoryIcon = category.icon;
  const isConfirmed = booking.status === 'confirmed';
  const hasNotStarted = new Date(booking.event.startsAt).getTime() > nowMs;
  const canCancel = isConfirmed && hasNotStarted;

  return (
    <article
      className={`flex flex-col gap-4 rounded-2xl border p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:gap-6 ${
        isConfirmed
          ? 'border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900'
          : 'border-slate-200/80 bg-slate-100/70 opacity-75 dark:border-slate-800/80 dark:bg-slate-900/50'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${category.headerGradient} text-white shadow-xs sm:inline-flex`}
        >
          <CategoryIcon className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="break-words text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {booking.event.name}
            </h2>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                isConfirmed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {booking.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{booking.event.venue}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{formatLocalDateTime(booking.event.startsAt)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
              </span>
            </span>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Booked on {formatLocalDateTime(booking.bookedAt)}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:shrink-0 lg:border-t-0 lg:pt-0 dark:border-slate-800">
        <div className="lg:text-right">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isConfirmed ? 'Total paid' : 'Total'}
          </p>
          <p className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {formatRupees(booking.totalPrice)}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => onRequestCancel(booking)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-600 transition-colors duration-150 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/50 dark:focus-visible:ring-offset-slate-900"
          >
            Cancel booking
          </button>
        )}
      </div>
    </article>
  );
}
