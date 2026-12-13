import { ConflictError, NotFoundError } from '../errors/AppError';
import { EventCategory } from '../models/Event';
import { bookingRepository } from '../repositories/booking.repository';
import { EventDocument, eventRepository } from '../repositories/event.repository';
import { escapeRegex } from '../utils/regex';
import {
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

export interface PublicEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
}

function toPublicEvent(event: EventDocument): PublicEvent {
  return {
    id: event._id.toString(),
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.startsAt,
    price: event.price,
    seatsAvailable: event.seatsAvailable,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

function toCaseInsensitivePattern(raw?: string): RegExp | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return undefined;
  }
  return new RegExp(escapeRegex(trimmed), 'i');
}

export const eventService = {
  async createEvent(input: CreateEventInput): Promise<PublicEvent> {
    const code = input.code.toUpperCase();

    const existing = await eventRepository.findByCode(code);
    if (existing) {
      throw new ConflictError('Event code already exists', 'DUPLICATE_EVENT_CODE');
    }

    const created = await eventRepository.create({
      ...input,
      code,
    });

    return toPublicEvent(created);
  },

  async listUpcomingEvents(): Promise<PublicEvent[]> {
    const events = await eventRepository.findUpcoming(new Date());
    return events.map(toPublicEvent);
  },

  async searchUpcomingEvents(query: SearchEventsQuery): Promise<PublicEvent[]> {
    const events = await eventRepository.searchUpcoming(
      {
        namePattern: toCaseInsensitivePattern(query.name),
        venuePattern: toCaseInsensitivePattern(query.venue),
        category: query.category,
        from: query.from,
        to: query.to,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
      },
      new Date()
    );
    return events.map(toPublicEvent);
  },

  async updateEvent(id: string, input: UpdateEventInput): Promise<PublicEvent> {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    const code = input.code.toUpperCase();
    const conflict = await eventRepository.findByCodeExcludingId(code, id);
    if (conflict) {
      throw new ConflictError('Event code already exists', 'DUPLICATE_EVENT_CODE');
    }

    const updated = await eventRepository.updateById(id, {
      ...input,
      code,
    });
    if (!updated) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    return toPublicEvent(updated);
  },

  async deleteEvent(id: string): Promise<void> {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    const hasBookings = await bookingRepository.existsForEvent(id);
    if (hasBookings) {
      throw new ConflictError(
        'Cannot delete an event with existing bookings',
        'EVENT_HAS_BOOKINGS'
      );
    }

    await eventRepository.deleteById(id);
  },

  async addSeats(id: string, seats: number): Promise<PublicEvent> {
    const updated = await eventRepository.incrementSeats(id, seats);
    if (!updated) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    return toPublicEvent(updated);
  },
};
