import { AlertCircle, Calendar, Loader2, MapPin } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '../../api/client';
import { eventsApi } from '../../api/events.api';
import type { Event } from '../../types/api';
import { formatLocalDateTime } from '../../utils/format';
import { Modal } from '../ui/Modal';

interface DeleteEventModalProps {
  event: Event;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteEventModal({
  event,
  onClose,
  onDeleted,
}: DeleteEventModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  const handleConfirmDelete = async () => {
    if (submitLockRef.current || isSubmitting) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      await eventsApi.remove(event.id);
      toast.success(`Deleted "${event.name}"`);
      onDeleted();
      onClose();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not delete event. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title="Delete event?"
      titleId="delete-event-modal-title"
      onClose={onClose}
      disableClose={isSubmitting}
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          This permanently removes the event. Events with existing bookings cannot be
          deleted.
        </p>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-slate-900 dark:text-white">{event.name}</p>
            <span className="rounded-md bg-slate-200 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {event.code}
            </span>
          </div>
          <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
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

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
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
            disabled={isSubmitting}
            onClick={() => void handleConfirmDelete()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Deleting...' : 'Delete event'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
