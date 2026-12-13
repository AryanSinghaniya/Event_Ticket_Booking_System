import {
  AlertCircle,
  Calendar,
  CalendarPlus,
  Edit2,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/events.api';
import { AddSeatsModal } from '../components/admin/AddSeatsModal';
import { DeleteEventModal } from '../components/admin/DeleteEventModal';
import { EventFormModal } from '../components/admin/EventFormModal';
import type { Event } from '../types/api';
import { usePageTitle } from '../hooks/usePageTitle';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import { formatLocalDateTime, formatRupees } from '../utils/format';
import { FOCUS_RING } from '../utils/styles';

interface AdminEventsState {
  reloadKey: number;
  events: Event[];
  error: string | null;
}

function AdminSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading events" className="space-y-3">
      {Array.from({ length: 5 }, (_, idx) => (
        <div
          key={idx}
          className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        />
      ))}
    </div>
  );
}

export function AdminPage() {
  usePageTitle('Admin Console');
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<AdminEventsState | null>(null);
  const [formTarget, setFormTarget] = useState<{ open: boolean; event: Event | null }>({
    open: false,
    event: null,
  });
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<Event | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchEvents = async () => {
      try {
        const data = await eventsApi.listUpcoming();
        if (!cancelled) {
          setState({ reloadKey, events: data.events, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not load events. Please try again.';
          setState({ reloadKey, events: [], error: message });
        }
      }
    };

    void fetchEvents();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refreshEvents = () => {
    setReloadKey((prev) => prev + 1);
  };

  const loading = state?.reloadKey !== reloadKey;
  const error = state?.reloadKey === reloadKey ? state.error : null;
  const events = state?.reloadKey === reloadKey ? state.events : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create, edit, delete, and manage seat inventory for upcoming events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormTarget({ open: true, event: null })}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 sm:self-auto ${FOCUS_RING}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create event</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/60 dark:bg-slate-900"
        >
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Failed to load events
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={refreshEvents}
            className={`mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${FOCUS_RING}`}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <CalendarPlus className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            No upcoming events
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Create your first upcoming event to start accepting bookings.
          </p>
          <button
            type="button"
            onClick={() => setFormTarget({ open: true, event: null })}
            className={`mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 ${FOCUS_RING}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create event</span>
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Code
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Event
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Category
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Starts at
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Price
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Seats
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {events.map((event) => {
                    const category = CATEGORY_THEMES[event.category];
                    const CategoryIcon = category.icon;
                    return (
                      <tr
                        key={event.id}
                        className="transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {event.code}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-900 dark:text-white">
                            {event.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {event.venue}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${category.headerGradient} px-2.5 py-1 text-xs font-semibold text-white`}
                          >
                            <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{category.label}</span>
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {formatLocalDateTime(event.startsAt)}
                        </td>
                        <td className="px-5 py-4 font-semibold whitespace-nowrap text-slate-900 dark:text-white">
                          {formatRupees(event.price)}
                        </td>
                        <td className="px-5 py-4 font-semibold whitespace-nowrap">
                          {event.seatsAvailable === 0 ? (
                            <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300">
                              Sold out
                            </span>
                          ) : event.seatsAvailable < 10 ? (
                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300">
                              Only {event.seatsAvailable} left
                            </span>
                          ) : (
                            <span className="text-slate-900 dark:text-white">
                              {event.seatsAvailable}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSeatsTarget(event)}
                              aria-label={`Add seats to ${event.name}`}
                              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Add seats</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormTarget({ open: true, event })}
                              aria-label={`Edit ${event.name}`}
                              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                            >
                              <Edit2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(event)}
                              aria-label={`Delete ${event.name}`}
                              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 transition-colors duration-150 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/50 ${FOCUS_RING}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile stacked cards */}
          <div className="space-y-4 lg:hidden">
            {events.map((event) => {
              const category = CATEGORY_THEMES[event.category];
              const CategoryIcon = category.icon;
              return (
                <article
                  key={event.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${category.headerGradient} px-2.5 py-1 text-xs font-semibold text-white`}
                    >
                      <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{category.label}</span>
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {event.code}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                    {event.name}
                  </h2>

                  <div className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>{event.venue}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>{formatLocalDateTime(event.startsAt)}</span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm dark:border-slate-800">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatRupees(event.price)}
                    </span>
                    <span
                      className={`font-semibold ${
                        event.seatsAvailable === 0
                          ? 'text-red-600 dark:text-red-400'
                          : event.seatsAvailable < 10
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {event.seatsAvailable} seats
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSeatsTarget(event)}
                      className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Seats</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormTarget({ open: true, event })}
                      className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(event)}
                      className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-red-200 bg-white px-2 text-xs font-semibold text-red-600 transition-colors duration-150 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/50 ${FOCUS_RING}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {formTarget.open && (
        <EventFormModal
          key={formTarget.event?.id ?? 'new-event'}
          event={formTarget.event}
          onClose={() => setFormTarget({ open: false, event: null })}
          onSaved={refreshEvents}
        />
      )}

      {deleteTarget && (
        <DeleteEventModal
          key={deleteTarget.id}
          event={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={refreshEvents}
        />
      )}

      {seatsTarget && (
        <AddSeatsModal
          key={seatsTarget.id}
          event={seatsTarget}
          onClose={() => setSeatsTarget(null)}
          onAdded={refreshEvents}
        />
      )}
    </div>
  );
}
