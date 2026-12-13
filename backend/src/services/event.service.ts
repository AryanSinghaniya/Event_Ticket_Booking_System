import { ConflictError } from '../errors/AppError';
import { EventCategory } from '../models/Event';
import { EventDocument, eventRepository } from '../repositories/event.repository';
import { CreateEventInput } from '../validators/event.validator';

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
};
