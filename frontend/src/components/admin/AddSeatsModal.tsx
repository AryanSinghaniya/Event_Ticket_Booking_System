import { AlertCircle, Loader2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError } from '../../api/client';
import { eventsApi } from '../../api/events.api';
import type { Event } from '../../types/api';
import { validateAddSeats } from '../../utils/eventValidation';
import { FormInput } from '../auth/FormInput';
import { Modal } from '../ui/Modal';

interface AddSeatsModalProps {
  event: Event;
  onClose: () => void;
  onAdded: () => void;
}

export function AddSeatsModal({ event, onClose, onAdded }: AddSeatsModalProps) {
  const [seatsInput, setSeatsInput] = useState('10');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) {
      return;
    }

    setApiError(null);
    const { error, seats } = validateAddSeats(seatsInput);
    setFieldError(error);
    if (!seats) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const data = await eventsApi.addSeats(event.id, seats);
      toast.success(
        `Added ${seats} seats to "${event.name}" (now ${data.event.seatsAvailable})`
      );
      onAdded();
      onClose();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not add seats. Please try again.';
      setApiError(message);
      toast.error(message);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title="Add seats"
      titleId="add-seats-modal-title"
      onClose={onClose}
      disableClose={isSubmitting}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <p className="font-bold text-slate-900 dark:text-white">{event.name}</p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Code: <span className="font-mono font-semibold">{event.code}</span> &bull;
            Current seats:{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {event.seatsAvailable}
            </span>
          </p>
        </div>

        {apiError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{apiError}</span>
          </div>
        )}

        <FormInput
          id="add-seats-count"
          label="Seats to add"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          placeholder="10"
          value={seatsInput}
          error={fieldError}
          onChange={(e) => {
            setSeatsInput(e.target.value);
            if (fieldError) {
              setFieldError(undefined);
            }
          }}
        />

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
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Adding...' : 'Add seats'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
