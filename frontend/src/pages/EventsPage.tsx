import { AlertCircle, CalendarX, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/events.api';
import { BookEventModal } from '../components/events/BookEventModal';
import { EventCard } from '../components/events/EventCard';
import { EventCardSkeleton } from '../components/events/EventCardSkeleton';
import { EventFilterSidebarContent } from '../components/events/EventFilterSidebarContent';
import { EventsToolbar } from '../components/events/EventsToolbar';
import { MobileFilterSheet } from '../components/events/MobileFilterSheet';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Event, EventCategory } from '../types/api';
import {
  buildApiSearchParams,
  countSidebarActiveFilters,
  EMPTY_FILTERS,
  filterAndSortEvents,
  getActiveFilterChips,
  parseFiltersFromSearchParams,
  removeFilterChip,
  serializeFiltersToSearchParams,
  type ActiveFilterChip,
  type EventFilterState,
  type EventSortOption,
} from '../utils/eventSearchParams';
import { FOCUS_RING } from '../utils/styles';

const SKELETON_COUNT = 6;
const TEXT_DEBOUNCE_MS = 400;

type TextFilterFields = Pick<
  EventFilterState,
  'name' | 'venue' | 'minPriceRupees' | 'maxPriceRupees'
>;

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

  // Holds in-progress text/price edits during the 400ms debounce window
  const [pendingDraft, setPendingDraft] = useState<Partial<TextFilterFields> | null>(
    null
  );
  const debounceTimerRef = useRef<number | null>(null);
  const latestUrlFiltersRef = useRef<EventFilterState>(urlFilters);

  useEffect(() => {
    latestUrlFiltersRef.current = urlFilters;
  }, [urlFilters]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<SearchResultState | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const liveFilters: EventFilterState = useMemo(
    () => ({
      ...urlFilters,
      ...pendingDraft,
    }),
    [urlFilters, pendingDraft]
  );

  const { apiParams, validationError } = useMemo(
    () => buildApiSearchParams(urlFilters),
    [urlFilters]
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

  const clearPendingDebounce = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  const commitFiltersImmediately = (nextFilters: EventFilterState) => {
    clearPendingDebounce();
    setPendingDraft(null);
    setSearchParams(serializeFiltersToSearchParams(nextFilters), { replace: true });
  };

  const scheduleTextFieldUpdate = (patch: Partial<TextFilterFields>) => {
    const nextDraft: Partial<TextFilterFields> = { ...pendingDraft, ...patch };
    setPendingDraft(nextDraft);
    clearPendingDebounce();

    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      const merged: EventFilterState = {
        ...latestUrlFiltersRef.current,
        ...nextDraft,
      };
      setPendingDraft(null);
      setSearchParams(serializeFiltersToSearchParams(merged), { replace: true });
    }, TEXT_DEBOUNCE_MS);
  };

  const handleToggleCategory = (category: EventCategory) => {
    const nextCategories = liveFilters.categories.includes(category)
      ? liveFilters.categories.filter((c) => c !== category)
      : [...liveFilters.categories, category];
    commitFiltersImmediately({ ...liveFilters, categories: nextCategories });
  };

  const handleChangePriceRange = (
    minPriceRupees: string,
    maxPriceRupees: string,
    immediate: boolean
  ) => {
    if (immediate) {
      commitFiltersImmediately({
        ...liveFilters,
        minPriceRupees,
        maxPriceRupees,
      });
      return;
    }

    scheduleTextFieldUpdate({ minPriceRupees, maxPriceRupees });
  };

  const handleChangeDateRange = (from: string, to: string) => {
    commitFiltersImmediately({ ...liveFilters, from, to });
  };

  const handleChangeVenue = (venue: string) => {
    scheduleTextFieldUpdate({ venue });
  };

  const handleChangeName = (name: string) => {
    scheduleTextFieldUpdate({ name });
  };

  const handleToggleHideSoldOut = () => {
    commitFiltersImmediately({
      ...liveFilters,
      hideSoldOut: !liveFilters.hideSoldOut,
    });
  };

  const handleChangeSort = (sort: EventSortOption) => {
    commitFiltersImmediately({ ...liveFilters, sort });
  };

  const handleRemoveChip = (chip: ActiveFilterChip) => {
    commitFiltersImmediately(removeFilterChip(liveFilters, chip));
  };

  const handleClearAll = () => {
    commitFiltersImmediately({
      ...EMPTY_FILTERS,
      sort: liveFilters.sort,
    });
  };

  const handleApplyMobileFilters = (nextFilters: EventFilterState) => {
    setMobileFiltersOpen(false);
    commitFiltersImmediately({
      ...nextFilters,
      name: liveFilters.name,
      sort: liveFilters.sort,
    });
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

  const activeChips = useMemo(
    () => getActiveFilterChips(liveFilters),
    [liveFilters]
  );
  const mobileFilterCount = useMemo(
    () => countSidebarActiveFilters(liveFilters),
    [liveFilters]
  );

  const loading = !validationError && result?.requestKey !== requestKey;
  const error = validationError ? null : (result?.error ?? null);
  const rawEvents = useMemo(
    () => (result?.requestKey === requestKey ? result.events : []),
    [result, requestKey]
  );
  const displayedEvents = useMemo(
    () => filterAndSortEvents(rawEvents, liveFilters),
    [rawEvents, liveFilters]
  );

  const nowMs = result?.nowMs ?? 0;
  const categoryCount = new Set(displayedEvents.map((event) => event.category)).size;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-5 text-white shadow-md sm:px-8 sm:py-6">
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live &amp; Upcoming</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Discover unforgettable live events
            </h1>
            <p className="mt-1.5 text-sm text-indigo-100 sm:text-base">
              Browse concerts, conferences, sports matches, and theatre nights with instant seat
              confirmation.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-4 md:flex">
            <div className="rounded-2xl border border-white/20 bg-white/15 px-5 py-3 text-center backdrop-blur-xs">
              <p className="text-2xl font-extrabold tracking-tight">
                {loading ? '—' : displayedEvents.length}
              </p>
              <p className="text-xs font-medium text-indigo-100">Upcoming events</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 px-5 py-3 text-center backdrop-blur-xs">
              <p className="text-2xl font-extrabold tracking-tight">
                {loading ? '—' : categoryCount}
              </p>
              <p className="text-xs font-medium text-indigo-100">Categories</p>
            </div>
          </div>
        </div>
      </section>

      <div className="lg:flex lg:items-start lg:gap-8">
        {/* Desktop sticky left sidebar (280px) */}
        <aside
          aria-label="Event filters"
          className="hidden w-[280px] shrink-0 lg:sticky lg:top-20 lg:block"
        >
          <div className="flex max-h-[calc(100vh-6rem)] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Filters
              </h2>
              {mobileFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-100 px-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {mobileFilterCount}
                </span>
              )}
            </div>

            <div className="thin-scrollbar flex-1 overflow-y-auto px-4">
              <EventFilterSidebarContent
                idPrefix="sidebar-filter"
                filters={liveFilters}
                onToggleCategory={handleToggleCategory}
                onChangePriceRange={handleChangePriceRange}
                onChangeDateRange={handleChangeDateRange}
                onChangeVenue={handleChangeVenue}
                onToggleHideSoldOut={handleToggleHideSoldOut}
              />
            </div>

            <div className="border-t border-slate-200 p-4 dark:border-slate-800">
              <button
                type="button"
                onClick={handleClearAll}
                disabled={activeChips.length === 0}
                className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
              >
                Reset all
              </button>
            </div>
          </div>
        </aside>

        {/* Main column: search, sort, chips, and event grid */}
        <div className="min-w-0 flex-1 space-y-6">
          <EventsToolbar
            name={liveFilters.name}
            sort={liveFilters.sort}
            activeChips={activeChips}
            mobileFilterCount={mobileFilterCount}
            resultCount={displayedEvents.length}
            isLoading={loading}
            validationError={validationError}
            onChangeName={handleChangeName}
            onChangeSort={handleChangeSort}
            onOpenMobileFilters={() => setMobileFiltersOpen(true)}
            onRemoveChip={handleRemoveChip}
            onClearAll={handleClearAll}
          />

          <section aria-label="Upcoming events">
            {loading ? (
              <div
                aria-busy="true"
                aria-label="Loading upcoming events"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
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
                  className={`mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${FOCUS_RING}`}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            ) : displayedEvents.length === 0 ? (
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
                    className={`mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${FOCUS_RING}`}
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {displayedEvents.map((event) => (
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
        </div>
      </div>

      {mobileFiltersOpen && (
        <MobileFilterSheet
          initialFilters={liveFilters}
          onApply={handleApplyMobileFilters}
          onClose={() => setMobileFiltersOpen(false)}
        />
      )}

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
