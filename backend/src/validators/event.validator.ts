import { z } from 'zod';
import { EVENT_CATEGORIES } from '../models/Event';

export const createEventSchema = z.object({
  code: z
    .string('Event code is required')
    .trim()
    .min(1, 'Event code is required')
    .toUpperCase(),
  name: z
    .string('Event name is required')
    .trim()
    .min(1, 'Event name is required'),
  venue: z
    .string('Venue is required')
    .trim()
    .min(1, 'Venue is required'),
  category: z.enum(EVENT_CATEGORIES, 'Invalid event category'),
  startsAt: z
    .string('startsAt is required')
    .refine((val) => !Number.isNaN(Date.parse(val)), 'startsAt must be a valid date')
    .transform((val) => new Date(val)),
  price: z
    .number('Price must be a number')
    .int('Price must be an integer (paise)')
    .min(0, 'Price must be non-negative'),
  seatsAvailable: z
    .number('seatsAvailable must be a number')
    .int('seatsAvailable must be an integer')
    .min(0, 'seatsAvailable must be non-negative'),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = createEventSchema;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number('seats must be a positive integer')
    .int('seats must be an integer')
    .min(1, 'seats must be at least 1'),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
