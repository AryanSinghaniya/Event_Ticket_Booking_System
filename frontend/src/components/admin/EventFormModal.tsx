import { AlertCircle, Loader2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError } from '../../api/client';
import { eventsApi } from '../../api/events.api';
import type { Event, EventCategory } from '../../types/api';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import {
  validateEventForm,
  type EventFormErrors,
  type EventFormValues,
} from '../../utils/eventValidation';
import { toDateTimeLocalValue } from '../../utils/format';
import { FormInput } from '../auth/FormInput';
import { Modal } from '../ui/Modal';

interface EventFormModalProps {
  event: Event | null;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORIES: EventCategory[] = ['concert', 'conference', 'sports', 'theatre'];

function buildInitialValues(event: Event | null): EventFormValues {
  if (!event) {
    return {
      code: '',
      name: '',
      venue: '',
      category: 'concert',
      startsAtLocal: '',
      priceRupees: '',
      seatsAvailable: '',
    };
  }

  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAtLocal: toDateTimeLocalValue(event.startsAt),
    priceRupees: String(event.price / 100),
    seatsAvailable: String(event.seatsAvailable),
  };
}

export function EventFormModal({ event, onClose, onSaved }: EventFormModalProps) {
  const isEditing = event !== null;
  const [values, setValues] = useState<EventFormValues>(() => buildInitialValues(event));
  const [fieldErrors, setFieldErrors] = useState<EventFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const updateField = <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) {
      return;
    }

    setApiError(null);
    const { errors, payload } = validateEventForm(values);
    setFieldErrors(errors);
    if (!payload) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      if (isEditing) {
        await eventsApi.update(event.id, payload);
        toast.success(`Updated "${payload.name}"`);
      } else {
        await eventsApi.create(payload);
        toast.success(`Created "${payload.name}"`);
      }
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'DUPLICATE_EVENT_CODE') {
        setFieldErrors((prev) => ({ ...prev, code: err.message }));
        toast.error(err.message);
      } else {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Could not save event. Please try again.';
        setApiError(message);
        toast.error(message);
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title={isEditing ? 'Edit event' : 'Create event'}
      titleId="event-form-modal-title"
      onClose={onClose}
      disableClose={isSubmitting}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {apiError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{apiError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            id="event-code"
            label="Event code"
            placeholder="CONF-2026"
            value={values.code}
            error={fieldErrors.code}
            onChange={(e) => updateField('code', e.target.value.toUpperCase())}
          />

          <div>
            <label
              htmlFor="event-category"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Category
            </label>
            <select
              id="event-category"
              value={values.category}
              aria-invalid={Boolean(fieldErrors.category)}
              onChange={(e) => updateField('category', e.target.value as EventCategory)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_THEMES[cat].label}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {fieldErrors.category}
              </p>
            )}
          </div>
        </div>

        <FormInput
          id="event-name"
          label="Event name"
          placeholder="TypeScript India Summit"
          value={values.name}
          error={fieldErrors.name}
          onChange={(e) => updateField('name', e.target.value)}
        />

        <FormInput
          id="event-venue"
          label="Venue"
          placeholder="Palace Grounds, Bengaluru"
          value={values.venue}
          error={fieldErrors.venue}
          onChange={(e) => updateField('venue', e.target.value)}
        />

        <FormInput
          id="event-starts-at"
          label="Date & time (local)"
          type="datetime-local"
          value={values.startsAtLocal}
          error={fieldErrors.startsAtLocal}
          onChange={(e) => updateField('startsAtLocal', e.target.value)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            id="event-price"
            label="Price (₹)"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="1499"
            value={values.priceRupees}
            error={fieldErrors.priceRupees}
            onChange={(e) => updateField('priceRupees', e.target.value)}
          />

          <FormInput
            id="event-seats"
            label="Seats available"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="100"
            value={values.seatsAvailable}
            error={fieldErrors.seatsAvailable}
            onChange={(e) => updateField('seatsAvailable', e.target.value)}
          />
        </div>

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
            <span>
              {isSubmitting
                ? isEditing
                  ? 'Saving...'
                  : 'Creating...'
                : isEditing
                  ? 'Save changes'
                  : 'Create event'}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
