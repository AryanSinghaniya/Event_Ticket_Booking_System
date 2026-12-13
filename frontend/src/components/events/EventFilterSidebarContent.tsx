import { Check, ChevronDown, MapPin } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { EventCategory } from '../../types/api';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import {
  ALL_CATEGORIES,
  DATE_PRESETS,
  getDatePresetRange,
  PRICE_PRESETS,
  type EventFilterState,
} from '../../utils/eventSearchParams';
import { FOCUS_RING } from '../../utils/styles';

interface EventFilterSidebarContentProps {
  idPrefix: string;
  filters: EventFilterState;
  onToggleCategory: (category: EventCategory) => void;
  onChangePriceRange: (
    minPriceRupees: string,
    maxPriceRupees: string,
    immediate: boolean
  ) => void;
  onChangeDateRange: (from: string, to: string) => void;
  onChangeVenue: (venue: string) => void;
  onToggleHideSoldOut: () => void;
}

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors duration-150 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500';

interface CollapsibleSectionProps {
  id: string;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

function CollapsibleSection({
  id,
  title,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const panelId = `${id}-panel`;

  return (
    <div className="border-b border-slate-200 py-2.5 last:border-b-0 dark:border-slate-800">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-1 text-left text-sm font-bold text-slate-900 transition-colors duration-150 hover:text-indigo-600 lg:min-h-[34px] dark:text-white dark:hover:text-indigo-400 ${FOCUS_RING}`}
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform duration-150 dark:text-slate-400 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div id={panelId} className="mt-2">
          {children}
        </div>
      )}
    </div>
  );
}

export function EventFilterSidebarContent({
  idPrefix,
  filters,
  onToggleCategory,
  onChangePriceRange,
  onChangeDateRange,
  onChangeVenue,
  onToggleHideSoldOut,
}: EventFilterSidebarContentProps) {
  // Capture reference date lazily so render stays pure under React lint rules
  const [referenceDate] = useState(() => new Date());

  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      <CollapsibleSection id={`${idPrefix}-category`} title="Category">
        <div className="space-y-1" role="group" aria-label="Filter by category">
          {ALL_CATEGORIES.map((category) => {
            const theme = CATEGORY_THEMES[category];
            const Icon = theme.icon;
            const checked = filters.categories.includes(category);
            const inputId = `${idPrefix}-cat-${category}`;

            return (
              <label
                key={category}
                htmlFor={inputId}
                className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 lg:min-h-[36px] ${
                  checked
                    ? `${theme.activeRowClasses} text-slate-900 dark:text-white`
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${theme.iconBadgeClasses}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{theme.label}</span>
                </span>

                <span className="relative flex items-center justify-center">
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(category)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-slate-900 ${
                      checked
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </CollapsibleSection>

      <CollapsibleSection id={`${idPrefix}-price`} title="Price">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {PRICE_PRESETS.map((preset) => {
              const isSelected =
                filters.minPriceRupees.trim() === preset.minPriceRupees &&
                filters.maxPriceRupees.trim() === preset.maxPriceRupees;

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    isSelected
                      ? onChangePriceRange('', '', true)
                      : onChangePriceRange(
                          preset.minPriceRupees,
                          preset.maxPriceRupees,
                          true
                        )
                  }
                  className={`inline-flex min-h-[36px] items-center rounded-lg border px-2.5 text-xs font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor={`${idPrefix}-min-price`}
                className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Min (₹)
              </label>
              <input
                id={`${idPrefix}-min-price`}
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                placeholder="0"
                value={filters.minPriceRupees}
                onChange={(e) =>
                  onChangePriceRange(e.target.value, filters.maxPriceRupees, false)
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-max-price`}
                className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Max (₹)
              </label>
              <input
                id={`${idPrefix}-max-price`}
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                placeholder="Any"
                value={filters.maxPriceRupees}
                onChange={(e) =>
                  onChangePriceRange(filters.minPriceRupees, e.target.value, false)
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection id={`${idPrefix}-date`} title="Date">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {DATE_PRESETS.map((preset) => {
              const presetRange = getDatePresetRange(preset.id, referenceDate);
              const isSelected =
                filters.from === presetRange.from && filters.to === presetRange.to;

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (isSelected) {
                      onChangeDateRange('', '');
                      return;
                    }
                    const range = getDatePresetRange(preset.id, new Date());
                    onChangeDateRange(range.from, range.to);
                  }}
                  className={`inline-flex min-h-[36px] items-center rounded-lg border px-2.5 text-xs font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label
                htmlFor={`${idPrefix}-from`}
                className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                From date
              </label>
              <input
                id={`${idPrefix}-from`}
                type="date"
                value={filters.from}
                onChange={(e) => onChangeDateRange(e.target.value, filters.to)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-to`}
                className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                To date
              </label>
              <input
                id={`${idPrefix}-to`}
                type="date"
                value={filters.to}
                onChange={(e) => onChangeDateRange(filters.from, e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection id={`${idPrefix}-venue`} title="Venue">
        <div>
          <label htmlFor={`${idPrefix}-venue-input`} className="sr-only">
            Venue
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={`${idPrefix}-venue-input`}
              type="search"
              placeholder="Search by venue..."
              value={filters.venue}
              onChange={(e) => onChangeVenue(e.target.value)}
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection id={`${idPrefix}-availability`} title="Availability">
        <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
          <label
            htmlFor={`${idPrefix}-hide-sold-out`}
            className="cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Hide sold out
          </label>
          <button
            id={`${idPrefix}-hide-sold-out`}
            type="button"
            role="switch"
            aria-checked={filters.hideSoldOut}
            onClick={onToggleHideSoldOut}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 ${FOCUS_RING} ${
              filters.hideSoldOut
                ? 'bg-indigo-600'
                : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                filters.hideSoldOut ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </CollapsibleSection>
    </div>
  );
}
