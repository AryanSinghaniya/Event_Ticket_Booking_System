import { HydratedDocument } from 'mongoose';
import { Event, EventCategory, IEvent } from '../models/Event';

export interface CreateEventRecord {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
}

export type EventDocument = HydratedDocument<IEvent>;

export const eventRepository = {
  async findByCode(code: string): Promise<EventDocument | null> {
    return Event.findOne({ code: code.toUpperCase() });
  },

  async create(data: CreateEventRecord): Promise<EventDocument> {
    return Event.create(data);
  },
};
