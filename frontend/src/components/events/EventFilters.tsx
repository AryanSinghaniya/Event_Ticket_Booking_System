import {
  ChevronDown,
  ChevronUp,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { EventCategory } from '../../types/api';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import type {
  ActiveFilterChip,
  EventFilterState,
} from '../../utils/eventSearchParams';
import { FOCUS_RING } from '../../utils/styles';

interface EventFiltersProps {
  filters: EventFilterState;
  activeChips: ActiveFilterChip[];
  resultCount: number;
  isLoading: boolean;
  validationError: string | null;
  onChangeFilter: <K extends keyof EventFilterState>(
    key: K,
    value: EventFilterState[K]
  ) => void;
  onRemoveChip: (key: keyof EventFilterState) => void;
  onClearAll: () => void;
}

const CATEGORIES: EventCategory[] = ['concert', 'conference', 'sports', 'theatre'];

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors duration-150 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500';

interface FilterFieldsProps {
  idPrefix: string;
  filters: EventFilterState;
  onChangeFilter: EventFiltersProps['onChangeFilter'];
}

function FilterFields({ idPrefix, filters, onChangeFilter }: FilterFieldsProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label
            htmlFor={`${idPrefix}-name`}
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            Event name
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={`${idPrefix}-name`}
              type="search"
              placeholder="Search by name..."
              value={filters.name}
              onChange={(e) => onChangeFilter('name', e.target.value)}
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor={`${idPrefix}-venue`}
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            Venue
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={`${idPrefix}-venue`}
              type="search"
              placeholder="Search by venue..."
              value={filters.venue}
              onChange={(e) => onChangeFilter('venue', e.target.value)}
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-min-price`}
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            Min price (₹)
          </label>
          <input
            id={`${idPrefix}-min-price`}
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="0"
            value={filters.minPriceRupees}
            onChange={(e) => onChangeFilter('minPriceRupees', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-max-price`}
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            Max price (₹)
          </label>
          <input
            id={`${idPrefix}-max-price`}
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="Any"
            value={filters.maxPriceRupees}
            onChange={(e) => onChangeFilter('maxPriceRupees', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
            Category
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button
              type="button"
              aria-pressed={filters.category === ''}
              onClick={() => onChangeFilter('category', '')}
              className={`inline-flex min-h-[44px] items-center rounded-xl border px-3.5 text-xs font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                filters.category === ''
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              All
            </button>

            {CATEGORIES.map((category) => {
              const theme = CATEGORY_THEMES[category];
              const Icon = theme.icon;
              const isSelected = filters.category === category;

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    onChangeFilter('category', isSelected ? '' : category)
                  }
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{theme.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${idPrefix}-from`}
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              From date &amp; time
            </label>
            <input
              id={`${idPrefix}-from`}
              type="datetime-local"
              value={filters.from}
              onChange={(e) => onChangeFilter('from', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-to`}
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              To date &amp; time
            </label>
            <input
              id={`${idPrefix}-to`}
              type="datetime-local"
              value={filters.to}
              onChange={(e) => onChangeFilter('to', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventFilters({
  filters,
  activeChips,
  resultCount,
  isLoading,
  validationError,
  onChangeFilter,
  onRemoveChip,
  onClearAll,
}: EventFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const countLabel =
    resultCount === 1 ? '1 event found' : `${resultCount} events found`;

  return (
    <div>
      {/* Desktop filter bar above the grid */}
      <div className="hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:block dark:border-slate-800 dark:bg-slate-900">
        {!desktopCollapsed && (
          <FilterFields
            idPrefix="desktop-filter"
            filters={filters}
            onChangeFilter={onChangeFilter}
          />
        )}

        <div
          className={`flex flex-wrap items-center justify-between gap-3 ${
            desktopCollapsed ? '' : 'mt-3 border-t border-slate-200 pt-3 dark:border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => onRemoveChip(chip.key)}
                aria-label={`Remove ${chip.label} filter`}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-1 text-xs font-semibold text-fuchsia-800 transition-colors duration-150 hover:bg-fuchsia-100 dark:border-fuchsia-900/60 dark:bg-fuchsia-950/60 dark:text-fuchsia-200 dark:hover:bg-fuchsia-900/60 ${FOCUS_RING}`}
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}

            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 text-xs font-semibold text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white ${FOCUS_RING}`}
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {!isLoading && !validationError && (
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {countLabel}
              </p>
            )}
            <button
              type="button"
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              aria-expanded={!desktopCollapsed}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${FOCUS_RING}`}
            >
              {desktopCollapsed ? (
                <>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  <span>Show filters</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  <span>Hide filters</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile filter trigger + active chips */}
      <div className="space-y-2.5 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors duration-150 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters</span>
            {activeChips.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-1.5 text-xs font-bold text-white">
                {activeChips.length}
              </span>
            )}
          </button>

          {!isLoading && !validationError && (
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {countLabel}
            </p>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => onRemoveChip(chip.key)}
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
              className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 text-xs font-semibold text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white ${FOCUS_RING}`}
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {validationError && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300"
        >
          {validationError}
        </p>
      )}

      {/* Mobile bottom-sheet drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-950/50 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter events"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl border-t border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Filter events
              </h2>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white ${FOCUS_RING}`}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <FilterFields
              idPrefix="mobile-filter"
              filters={filters}
              onChangeFilter={onChangeFilter}
            />

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={onClearAll}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 ${FOCUS_RING}`}
              >
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
