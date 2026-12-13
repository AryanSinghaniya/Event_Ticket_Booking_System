import type { EventCategory, EventPayload } from '../types/api';

export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAtLocal: string;
  priceRupees: string;
  seatsAvailable: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>;

const VALID_CATEGORIES = new Set<EventCategory>([
  'concert',
  'conference',
  'sports',
  'theatre',
]);

export function validateEventForm(values: EventFormValues): {
  errors: EventFormErrors;
  payload: EventPayload | null;
} {
  const errors: EventFormErrors = {};

  const code = values.code.trim().toUpperCase();
  if (!code) {
    errors.code = 'Event code is required';
  }

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Event name is required';
  }

  const venue = values.venue.trim();
  if (!venue) {
    errors.venue = 'Venue is required';
  }

  if (!VALID_CATEGORIES.has(values.category)) {
    errors.category = 'Invalid event category';
  }

  let startsAtIso = '';
  if (!values.startsAtLocal) {
    errors.startsAtLocal = 'Date and time are required';
  } else {
    const parsedDate = new Date(values.startsAtLocal);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.startsAtLocal = 'Enter a valid date and time';
    } else {
      startsAtIso = parsedDate.toISOString();
    }
  }

  let pricePaise = 0;
  const rawPrice = values.priceRupees.trim();
  if (!rawPrice) {
    errors.priceRupees = 'Price is required';
  } else {
    const parsedPrice = Number(rawPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      errors.priceRupees = 'Price must be a non-negative number';
    } else {
      const scaled = parsedPrice * 100;
      if (Math.abs(scaled - Math.round(scaled)) > 1e-6) {
        errors.priceRupees = 'Price cannot have more than 2 decimal places';
      } else {
        pricePaise = Math.round(scaled);
      }
    }
  }

  let seats = 0;
  const rawSeats = values.seatsAvailable.trim();
  if (!rawSeats) {
    errors.seatsAvailable = 'Seats available is required';
  } else {
    const parsedSeats = Number(rawSeats);
    if (!Number.isInteger(parsedSeats) || parsedSeats < 0) {
      errors.seatsAvailable = 'Seats must be a non-negative integer';
    } else {
      seats = parsedSeats;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors, payload: null };
  }

  return {
    errors,
    payload: {
      code,
      name,
      venue,
      category: values.category,
      startsAt: startsAtIso,
      price: pricePaise,
      seatsAvailable: seats,
    },
  };
}

export function validateAddSeats(rawSeats: string): {
  error?: string;
  seats?: number;
} {
  const trimmed = rawSeats.trim();
  if (!trimmed) {
    return { error: 'Enter the number of seats to add' };
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return { error: 'Seats must be a positive whole number (at least 1)' };
  }

  return { seats: parsed };
}
