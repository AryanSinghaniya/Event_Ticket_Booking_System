import { AlertCircle, CalendarX, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/events.api';
import { BookEventModal } from '../components/events/BookEventModal';
import { EventCard } from '../components/events/EventCard';
import { EventCardSkeleton } from '../components/events/EventCardSkeleton';
import { EventFilters } from '../components/events/EventFilters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Event } from '../types/api';
import {
  buildApiSearchParams,
  getActiveFilterChips,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
  type EventFilterState,
} from '../utils/eventSearchParams';

const SKELETON_COUNT = 6;

interface SearchResultState {
  requestKey: string;
  events: Event[];
  error: string | null;
  nowMs: number;
}

export function EventsPage() {
  usePageTitle('Events');
  const [searchParams, setSearchParams] = useSearchParams();
  const urlFilters = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  // Local state keeps text/number inputs responsive while debouncing URL & API updates
  const [draftInputs, setDraftInputs] = useState({
    name: urlFilters.name,
    venue: urlFilters.venue,
    minPriceRupees: urlFilters.minPriceRupees,
    maxPriceRupees: urlFilters.maxPriceRupees,
  });

  const debouncedTextInputs = useDebouncedValue(draftInputs, 400);

  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<SearchResultState | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const liveFilters: EventFilterState = {
    ...urlFilters,
    ...draftInputs,
  };

  const committedFilters: EventFilterState = useMemo(
    () => ({
      ...urlFilters,
      ...debouncedTextInputs,
    }),
    [urlFilters, debouncedTextInputs]
  );

  // Keep URL query string synced with debounced text/price values
  useEffect(() => {
    const nextParams = serializeFiltersToSearchParams(committedFilters);
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [committedFilters, searchParams, setSearchParams]);

  const { apiParams, validationError } = useMemo(
    () => buildApiSearchParams(committedFilters),
    [committedFilters]
  );

  const requestKey = useMemo(
    () => `${JSON.stringify(apiParams)}::${reloadToken}`,
    [apiParams, reloadToken]
  );

  useEffect(() => {
    if (validationError) {
      return;
    }

    let cancelled = false;

    const fetchEvents = async () => {
      try {
        const data = await eventsApi.searchUpcoming(apiParams);
        if (!cancelled) {
          setResult({
            requestKey,
            events: data.events,
            error: null,
            nowMs: Date.now(),
          });
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not load upcoming events. Please try again.';
          setResult({
            requestKey,
            events: [],
            error: message,
            nowMs: Date.now(),
          });
        }
      }
    };

    void fetchEvents();
    return () => {
      cancelled = true;
    };
  }, [apiParams, requestKey, validationError]);

  const handleChangeFilter = <K extends keyof EventFilterState>(
    key: K,
    value: EventFilterState[K]
  ) => {
    if (
      key === 'name' ||
      key === 'venue' ||
      key === 'minPriceRupees' ||
      key === 'maxPriceRupees'
    ) {
      setDraftInputs((prev) => ({ ...prev, [key]: value }));
      return;
    }

    const updated: EventFilterState = { ...committedFilters, [key]: value };
    setSearchParams(serializeFiltersToSearchParams(updated), { replace: true });
  };

  const handleRemoveChip = (key: keyof EventFilterState) => {
    if (
      key === 'name' ||
      key === 'venue' ||
      key === 'minPriceRupees' ||
      key === 'maxPriceRupees'
    ) {
      setDraftInputs((prev) => ({ ...prev, [key]: '' }));
    }

    const updated: EventFilterState = { ...liveFilters, [key]: '' };
    setSearchParams(serializeFiltersToSearchParams(updated), { replace: true });
  };

  const handleClearAll = () => {
    setDraftInputs({
      name: '',
      venue: '',
      minPriceRupees: '',
      maxPriceRupees: '',
    });
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const handleRetry = () => {
    setReloadToken((prev) => prev + 1);
  };

  const handleBookingSuccess = (eventId: string, ticketsBooked: number) => {
    setResult((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        events: prev.events.map((ev) =>
          ev.id === eventId
            ? { ...ev, seatsAvailable: Math.max(0, ev.seatsAvailable - ticketsBooked) }
            : ev
        ),
      };
    });
  };

  const activeChips = getActiveFilterChips(liveFilters);
  const loading = !validationError && result?.requestKey !== requestKey;
  const error = validationError ? null : (result?.error ?? null);
  const events = result?.requestKey === requestKey ? result.events : [];
  const nowMs = result?.nowMs ?? 0;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-10 text-white shadow-md sm:px-10 sm:py-12">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Live &amp; Upcoming</span>
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Discover unforgettable live events
          </h1>
          <p className="mt-3 text-base text-indigo-100 sm:text-lg">
            Browse concerts, conferences, sports matches, and theatre nights with instant seat
            confirmation.
          </p>
        </div>
      </section>

      <EventFilters
        filters={liveFilters}
        activeChips={activeChips}
        resultCount={events.length}
        isLoading={loading}
        validationError={validationError}
        onChangeFilter={handleChangeFilter}
        onRemoveChip={handleRemoveChip}
        onClearAll={handleClearAll}
      />

      <section aria-label="Upcoming events">
        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading upcoming events"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, idx) => (
              <EventCardSkeleton key={idx} />
            ))}
          </div>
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
              onClick={handleRetry}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <CalendarX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {activeChips.length > 0 ? 'No events match your filters' : 'No upcoming events'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {activeChips.length > 0
                ? 'Try clearing or adjusting some of your filters to see more events.'
                : 'There are no scheduled upcoming events right now. Check back soon!'}
            </p>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isStarted={new Date(event.startsAt).getTime() <= nowMs}
                onBook={(ev) => setSelectedEvent(ev)}
              />
            ))}
          </div>
        )}
      </section>

      {selectedEvent && (
        <BookEventModal
          key={selectedEvent.id}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleBookingSuccess}
          onRefreshEvents={handleRetry}
        />
      )}
    </div>
  );
}
