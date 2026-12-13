import { AlertCircle, Calendar, Loader2, MapPin, Minus, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { bookingsApi } from '../../api/bookings.api';
import { ApiError } from '../../api/client';
import type { Event } from '../../types/api';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { formatLocalDateTime, formatRupees } from '../../utils/format';
import { Modal } from '../ui/Modal';

interface BookEventModalProps {
  event: Event;
  onClose: () => void;
  onSuccess: (eventId: string, ticketsBooked: number) => void;
  onRefreshEvents?: () => void;
}

export function BookEventModal({
  event,
  onClose,
  onSuccess,
  onRefreshEvents,
}: BookEventModalProps) {
  const [tickets, setTickets] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  const category = CATEGORY_THEMES[event.category];
  const CategoryIcon = category.icon;
  const maxTickets = Math.max(1, event.seatsAvailable);
  const totalPaise = event.price * tickets;

  const decreaseTickets = () => {
    setError(null);
    setTickets((prev) => Math.max(1, prev - 1));
  };

  const increaseTickets = () => {
    setError(null);
    setTickets((prev) => Math.min(maxTickets, prev + 1));
  };

  const handleConfirm = async () => {
    if (submitLockRef.current || isSubmitting || event.seatsAvailable < 1) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      await bookingsApi.bookEvent(event.id, tickets);
      const unitWord = tickets === 1 ? 'ticket' : 'tickets';
      toast.success(`Booked ${tickets} ${unitWord} for ${event.name}`);
      onSuccess(event.id, tickets);
      onClose();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not complete booking. Please try again.';
      setError(message);
      toast.error(message);

      if (err instanceof ApiError && err.code === 'INSUFFICIENT_SEATS') {
        onRefreshEvents?.();
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title="Confirm your booking"
      titleId="book-event-modal-title"
      onClose={onClose}
      disableClose={isSubmitting}
    >
      <div className="space-y-5">
        <div
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${category.headerGradient} p-4 text-white`}
        >
          <CategoryIcon
            className="pointer-events-none absolute -right-2 -bottom-2 h-20 w-20 rotate-12 text-white/20"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${category.badgeClasses}`}
            >
              <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{category.label}</span>
            </span>
            <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-xs">
              {event.code}
            </span>
          </div>
          <h3 className="relative z-10 mt-2.5 text-lg font-bold">{event.name}</h3>
          <div className="relative z-10 mt-2 space-y-1 text-xs text-white/90">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatLocalDateTime(event.startsAt)}</span>
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Number of tickets
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatRupees(event.price)} each &bull; {event.seatsAvailable} available
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={decreaseTickets}
              disabled={tickets <= 1 || isSubmitting}
              aria-label="Decrease tickets"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <span
              aria-live="polite"
              aria-label={`${tickets} tickets selected`}
              className="min-w-[2.5rem] text-center text-base font-bold text-slate-900 dark:text-white"
            >
              {tickets}
            </span>

            <button
              type="button"
              onClick={increaseTickets}
              disabled={tickets >= event.seatsAvailable || isSubmitting}
              aria-label="Increase tickets"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Total price
          </span>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {formatRupees(totalPaise)}
          </span>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isSubmitting || event.seatsAvailable < 1}
            onClick={() => void handleConfirm()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Booking...' : 'Confirm booking'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
