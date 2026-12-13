import type { EventCategory, EventSearchParams } from '../types/api';
import { CATEGORY_THEMES } from './categoryTheme';
import { formatLocalDateTime, formatRupees } from './format';

export interface EventFilterState {
  name: string;
  venue: string;
  category: EventCategory | '';
  from: string;
  to: string;
  minPriceRupees: string;
  maxPriceRupees: string;
}

export interface ActiveFilterChip {
  key: keyof EventFilterState;
  label: string;
}

const VALID_CATEGORIES = new Set<string>(['concert', 'conference', 'sports', 'theatre']);

export const EMPTY_FILTERS: EventFilterState = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPriceRupees: '',
  maxPriceRupees: '',
};

export function parseFiltersFromSearchParams(params: URLSearchParams): EventFilterState {
  const rawCategory = params.get('category') ?? '';
  return {
    name: params.get('name') ?? '',
    venue: params.get('venue') ?? '',
    category: VALID_CATEGORIES.has(rawCategory) ? (rawCategory as EventCategory) : '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    minPriceRupees: params.get('minPrice') ?? '',
    maxPriceRupees: params.get('maxPrice') ?? '',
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
  if (filters.category) {
    params.set('category', filters.category);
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
    const parsedFrom = new Date(filters.from);
    if (Number.isNaN(parsedFrom.getTime())) {
      return { apiParams: {}, validationError: 'Start date is invalid.' };
    }
    fromIso = parsedFrom.toISOString();
  }

  if (filters.to) {
    const parsedTo = new Date(filters.to);
    if (Number.isNaN(parsedTo.getTime())) {
      return { apiParams: {}, validationError: 'End date is invalid.' };
    }
    toIso = parsedTo.toISOString();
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
      ...(filters.category ? { category: filters.category } : {}),
      ...(fromIso ? { from: fromIso } : {}),
      ...(toIso ? { to: toIso } : {}),
      ...(minPrice !== undefined ? { minPrice } : {}),
      ...(maxPrice !== undefined ? { maxPrice } : {}),
    },
  };
}

export function getActiveFilterChips(filters: EventFilterState): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.name.trim()) {
    chips.push({ key: 'name', label: `Name: ${filters.name.trim()}` });
  }
  if (filters.venue.trim()) {
    chips.push({ key: 'venue', label: `Venue: ${filters.venue.trim()}` });
  }
  if (filters.category) {
    chips.push({
      key: 'category',
      label: `Category: ${CATEGORY_THEMES[filters.category].label}`,
    });
  }
  if (filters.from) {
    chips.push({ key: 'from', label: `From: ${formatLocalDateTime(filters.from)}` });
  }
  if (filters.to) {
    chips.push({ key: 'to', label: `To: ${formatLocalDateTime(filters.to)}` });
  }
  if (filters.minPriceRupees.trim()) {
    const num = Number(filters.minPriceRupees);
    const formatted = Number.isFinite(num)
      ? formatRupees(Math.round(num * 100))
      : filters.minPriceRupees;
    chips.push({ key: 'minPriceRupees', label: `Min: ${formatted}` });
  }
  if (filters.maxPriceRupees.trim()) {
    const num = Number(filters.maxPriceRupees);
    const formatted = Number.isFinite(num)
      ? formatRupees(Math.round(num * 100))
      : filters.maxPriceRupees;
    chips.push({ key: 'maxPriceRupees', label: `Max: ${formatted}` });
  }

  return chips;
}
