import { ArrowUpDown, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import type {
  ActiveFilterChip,
  EventSortOption,
} from '../../utils/eventSearchParams';
import { FOCUS_RING } from '../../utils/styles';

interface EventsToolbarProps {
  name: string;
  sort: EventSortOption;
  activeChips: ActiveFilterChip[];
  mobileFilterCount: number;
  resultCount: number;
  isLoading: boolean;
  validationError: string | null;
  onChangeName: (value: string) => void;
  onChangeSort: (value: EventSortOption) => void;
  onOpenMobileFilters: () => void;
  onRemoveChip: (chip: ActiveFilterChip) => void;
  onClearAll: () => void;
}

export function EventsToolbar({
  name,
  sort,
  activeChips,
  mobileFilterCount,
  resultCount,
  isLoading,
  validationError,
  onChangeName,
  onChangeSort,
  onOpenMobileFilters,
  onRemoveChip,
  onClearAll,
}: EventsToolbarProps) {
  const countLabel =
    resultCount === 1 ? '1 event found' : `${resultCount} events found`;

  return (
    <div className="space-y-3">
      {/* Row 1: Search input + mobile/tablet Filters trigger */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <label htmlFor="events-name-search" className="sr-only">
            Search events by name
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="events-name-search"
            type="search"
            placeholder="Search events by name..."
            value={name}
            onChange={(e) => onChangeName(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 shadow-xs transition-colors duration-150 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <button
          type="button"
          onClick={onOpenMobileFilters}
          className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-colors duration-150 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Filters</span>
          {mobileFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-1.5 text-xs font-bold text-white">
              {mobileFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Row 2: Result count + Sort dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {isLoading ? 'Loading events...' : validationError ? 'Invalid filters' : countLabel}
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="events-sort"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sort</span>
          </label>
          <div className="relative">
            <select
              id="events-sort"
              value={sort}
              onChange={(e) => onChangeSort(e.target.value as EventSortOption)}
              className={`min-h-[44px] cursor-pointer appearance-none rounded-xl border border-slate-300 bg-white pr-9 pl-3.5 text-sm font-medium text-slate-800 shadow-xs transition-colors duration-150 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 ${FOCUS_RING}`}
            >
              <option value="date-asc">Date soonest</option>
              <option value="price-asc">Price low to high</option>
              <option value="price-desc">Price high to low</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Row 3: Active filter chips + Clear all */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onRemoveChip(chip)}
              aria-label={`Remove ${chip.label} filter`}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-1 text-xs font-semibold text-fuchsia-800 transition-colors duration-150 hover:bg-fuchsia-100 dark:border-fuchsia-900/60 dark:bg-fuchsia-950/60 dark:text-fuchsia-200 dark:hover:bg-fuchsia-900/60 ${FOCUS_RING}`}
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}

          <button
            type="button"
            onClick={onClearAll}
            className={`inline-flex min-h-[36px] items-center rounded-full px-2.5 py-1 text-xs font-semibold text-indigo-600 underline-offset-2 transition-colors duration-150 hover:text-indigo-700 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300 ${FOCUS_RING}`}
          >
            Clear all
          </button>
        </div>
      )}

      {validationError && (
        <p
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300"
        >
          {validationError}
        </p>
      )}
    </div>
  );
}
