import { z } from 'zod';
import { EVENT_CATEGORIES } from '../models/Event';

const dateStringSchema = (fieldName: string) =>
  z
    .string(`${fieldName} is required`)
    .refine((val) => !Number.isNaN(Date.parse(val)), `${fieldName} must be a valid date`)
    .transform((val) => new Date(val));

const nonNegativeIntQuerySchema = (fieldName: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${fieldName} must be a non-negative integer (paise)`)
    .transform((val) => Number(val))
    .refine((val) => Number.isSafeInteger(val), `${fieldName} is out of range`);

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
  startsAt: dateStringSchema('startsAt'),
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

export const searchEventsQuerySchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z.enum(EVENT_CATEGORIES, 'Invalid event category').optional(),
    from: dateStringSchema('from').optional(),
    to: dateStringSchema('to').optional(),
    minPrice: nonNegativeIntQuerySchema('minPrice').optional(),
    maxPrice: nonNegativeIntQuerySchema('maxPrice').optional(),
  })
  .refine((data) => !data.from || !data.to || data.from <= data.to, {
    message: 'from date must not be later than to date',
    path: ['from'],
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: 'minPrice must not be greater than maxPrice',
      path: ['minPrice'],
    }
  );

export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
