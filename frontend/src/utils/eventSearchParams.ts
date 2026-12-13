import type { Event, EventCategory, EventSearchParams } from '../types/api';
import { CATEGORY_THEMES } from './categoryTheme';
import { formatLocalDate, formatRupees } from './format';

export type EventSortOption = 'date-asc' | 'price-asc' | 'price-desc';
export type PricePresetId = 'free' | 'under-1000' | '1000-3000' | '3000-plus';
export type DatePresetId = 'today' | 'this-weekend' | 'this-week';

export interface EventFilterState {
  name: string;
  venue: string;
  categories: EventCategory[];
  from: string;
  to: string;
  minPriceRupees: string;
  maxPriceRupees: string;
  hideSoldOut: boolean;
  sort: EventSortOption;
}

export interface ActiveFilterChip {
  id: string;
  key: keyof EventFilterState | 'freePrice';
  categoryValue?: EventCategory;
  label: string;
}

export const ALL_CATEGORIES: EventCategory[] = [
  'concert',
  'conference',
  'sports',
  'theatre',
];

const VALID_CATEGORIES = new Set<string>(ALL_CATEGORIES);
const VALID_SORTS = new Set<string>(['date-asc', 'price-asc', 'price-desc']);

export const EMPTY_FILTERS: EventFilterState = {
  name: '',
  venue: '',
  categories: [],
  from: '',
  to: '',
  minPriceRupees: '',
  maxPriceRupees: '',
  hideSoldOut: false,
  sort: 'date-asc',
};

export const PRICE_PRESETS: ReadonlyArray<{
  id: PricePresetId;
  label: string;
  minPriceRupees: string;
  maxPriceRupees: string;
}> = [
  { id: 'free', label: 'Free', minPriceRupees: '0', maxPriceRupees: '0' },
  { id: 'under-1000', label: 'Under ₹1,000', minPriceRupees: '', maxPriceRupees: '1000' },
  { id: '1000-3000', label: '₹1,000 – ₹3,000', minPriceRupees: '1000', maxPriceRupees: '3000' },
  { id: '3000-plus', label: '₹3,000+', minPriceRupees: '3000', maxPriceRupees: '' },
];

export const DATE_PRESETS: ReadonlyArray<{ id: DatePresetId; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'this-weekend', label: 'This weekend' },
  { id: 'this-week', label: 'This week' },
];

export function toLocalDateInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addLocalDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function getDatePresetRange(
  preset: DatePresetId,
  referenceDate: Date
): { from: string; to: string } {
  const todayStr = toLocalDateInputValue(referenceDate);
  const day = referenceDate.getDay();

  if (preset === 'today') {
    return { from: todayStr, to: todayStr };
  }

  if (preset === 'this-weekend') {
    if (day === 0) {
      return { from: todayStr, to: todayStr };
    }
    if (day === 6) {
      return {
        from: todayStr,
        to: toLocalDateInputValue(addLocalDays(referenceDate, 1)),
      };
    }
    return {
      from: toLocalDateInputValue(addLocalDays(referenceDate, 6 - day)),
      to: toLocalDateInputValue(addLocalDays(referenceDate, 7 - day)),
    };
  }

  // "This week": today through end of the week (Sunday), or rolling 7 days when already Sunday
  const daysToEnd = day === 0 ? 6 : 7 - day;
  return {
    from: todayStr,
    to: toLocalDateInputValue(addLocalDays(referenceDate, daysToEnd)),
  };
}

export function parseFiltersFromSearchParams(params: URLSearchParams): EventFilterState {
  const rawCategories = params
    .getAll('category')
    .flatMap((entry) => entry.split(','))
    .map((item) => item.trim())
    .filter((item): item is EventCategory => VALID_CATEGORIES.has(item));

  const categories = Array.from(new Set(rawCategories));
  const rawSort = params.get('sort') ?? 'date-asc';
  const rawHideSoldOut = params.get('hideSoldOut');

  return {
    name: params.get('name') ?? '',
    venue: params.get('venue') ?? '',
    categories,
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    minPriceRupees: params.get('minPrice') ?? '',
    maxPriceRupees: params.get('maxPrice') ?? '',
    hideSoldOut: rawHideSoldOut === '1' || rawHideSoldOut === 'true',
    sort: VALID_SORTS.has(rawSort) ? (rawSort as EventSortOption) : 'date-asc',
  };
}

export function serializeFiltersToSearchParams(
  filters: EventFilterState
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.name.trim()) {
    params.set('name', filters.name.trim());
  }
  if (filters.venue.trim()) {
    params.set('venue', filters.venue.trim());
  }
  if (filters.categories.length > 0) {
    params.set('category', filters.categories.join(','));
  }
  if (filters.from) {
    params.set('from', filters.from);
  }
  if (filters.to) {
    params.set('to', filters.to);
  }
  if (filters.minPriceRupees.trim()) {
    params.set('minPrice', filters.minPriceRupees.trim());
  }
  if (filters.maxPriceRupees.trim()) {
    params.set('maxPrice', filters.maxPriceRupees.trim());
  }
  if (filters.hideSoldOut) {
    params.set('hideSoldOut', '1');
  }
  if (filters.sort !== 'date-asc') {
    params.set('sort', filters.sort);
  }

  return params;
}

function parseRupeesToPaise(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return NaN;
  }

  return Math.round(parsed * 100);
}

function parseDateBoundToIso(raw: string, bound: 'start' | 'end'): string | null {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  const candidate = isDateOnly
    ? `${raw}T${bound === 'start' ? '00:00:00.000' : '23:59:59.999'}`
    : raw;
  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

export function buildApiSearchParams(filters: EventFilterState): {
  apiParams: EventSearchParams;
  validationError: string | null;
} {
  const minPrice = parseRupeesToPaise(filters.minPriceRupees);
  const maxPrice = parseRupeesToPaise(filters.maxPriceRupees);

  if (Number.isNaN(minPrice) || Number.isNaN(maxPrice)) {
    return {
      apiParams: {},
      validationError: 'Price filters must be non-negative numbers.',
    };
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    return {
      apiParams: {},
      validationError: 'Min price cannot be greater than max price.',
    };
  }

  let fromIso: string | undefined;
  let toIso: string | undefined;

  if (filters.from) {
    const parsedFrom = parseDateBoundToIso(filters.from, 'start');
    if (!parsedFrom) {
      return { apiParams: {}, validationError: 'Start date is invalid.' };
    }
    fromIso = parsedFrom;
  }

  if (filters.to) {
    const parsedTo = parseDateBoundToIso(filters.to, 'end');
    if (!parsedTo) {
      return { apiParams: {}, validationError: 'End date is invalid.' };
    }
    toIso = parsedTo;
  }

  if (fromIso && toIso && new Date(fromIso) > new Date(toIso)) {
    return {
      apiParams: {},
      validationError: '"From" date must not be later than "To" date.',
    };
  }

  return {
    validationError: null,
    apiParams: {
      ...(filters.name.trim() ? { name: filters.name.trim() } : {}),
      ...(filters.venue.trim() ? { venue: filters.venue.trim() } : {}),
      ...(filters.categories.length === 1 ? { category: filters.categories[0] } : {}),
      ...(fromIso ? { from: fromIso } : {}),
      ...(toIso ? { to: toIso } : {}),
      ...(minPrice !== undefined ? { minPrice } : {}),
      ...(maxPrice !== undefined ? { maxPrice } : {}),
    },
  };
}

export function filterAndSortEvents(
  events: Event[],
  filters: EventFilterState
): Event[] {
  const selectedCategorySet =
    filters.categories.length > 1 ? new Set(filters.categories) : null;

  const filtered = events.filter((event) => {
    if (selectedCategorySet && !selectedCategorySet.has(event.category)) {
      return false;
    }
    if (filters.hideSoldOut && event.seatsAvailable <= 0) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    const dateDiff =
      new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
    if (filters.sort === 'price-asc') {
      return a.price - b.price || dateDiff;
    }
    if (filters.sort === 'price-desc') {
      return b.price - a.price || dateDiff;
    }
    return dateDiff;
  });
}

export function getActiveFilterChips(filters: EventFilterState): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.name.trim()) {
    chips.push({ id: 'name', key: 'name', label: `Name: ${filters.name.trim()}` });
  }

  for (const category of filters.categories) {
    chips.push({
      id: `category-${category}`,
      key: 'categories',
      categoryValue: category,
      label: `Category: ${CATEGORY_THEMES[category].label}`,
    });
  }

  const minTrimmed = filters.minPriceRupees.trim();
  const maxTrimmed = filters.maxPriceRupees.trim();

  if (minTrimmed === '0' && maxTrimmed === '0') {
    chips.push({ id: 'freePrice', key: 'freePrice', label: 'Price: Free' });
  } else {
    if (minTrimmed) {
      const num = Number(minTrimmed);
      const formatted = Number.isFinite(num)
        ? formatRupees(Math.round(num * 100))
        : minTrimmed;
      chips.push({ id: 'minPriceRupees', key: 'minPriceRupees', label: `Min: ${formatted}` });
    }
    if (maxTrimmed) {
      const num = Number(maxTrimmed);
      const formatted = Number.isFinite(num)
        ? formatRupees(Math.round(num * 100))
        : maxTrimmed;
      chips.push({ id: 'maxPriceRupees', key: 'maxPriceRupees', label: `Max: ${formatted}` });
    }
  }

  if (filters.from) {
    chips.push({
      id: 'from',
      key: 'from',
      label: `From: ${formatLocalDate(filters.from)}`,
    });
  }
  if (filters.to) {
    chips.push({
      id: 'to',
      key: 'to',
      label: `To: ${formatLocalDate(filters.to)}`,
    });
  }
  if (filters.venue.trim()) {
    chips.push({
      id: 'venue',
      key: 'venue',
      label: `Venue: ${filters.venue.trim()}`,
    });
  }
  if (filters.hideSoldOut) {
    chips.push({
      id: 'hideSoldOut',
      key: 'hideSoldOut',
      label: 'Hide sold out',
    });
  }

  return chips;
}

export function removeFilterChip(
  filters: EventFilterState,
  chip: ActiveFilterChip
): EventFilterState {
  if (chip.key === 'categories' && chip.categoryValue) {
    return {
      ...filters,
      categories: filters.categories.filter((c) => c !== chip.categoryValue),
    };
  }
  if (chip.key === 'freePrice') {
    return {
      ...filters,
      minPriceRupees: '',
      maxPriceRupees: '',
    };
  }
  if (chip.key === 'hideSoldOut') {
    return {
      ...filters,
      hideSoldOut: false,
    };
  }
  if (chip.key === 'sort' || chip.key === 'categories') {
    return filters;
  }

  return {
    ...filters,
    [chip.key]: '',
  };
}

export function countSidebarActiveFilters(filters: EventFilterState): number {
  return getActiveFilterChips(filters).filter((chip) => chip.key !== 'name').length;
}
