import { FilterQuery, HydratedDocument } from 'mongoose';
import { Event, EventCategory, IEvent } from '../models/Event';

export interface EventData {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
}

export type EventDocument = HydratedDocument<IEvent>;

export interface EventSearchFilters {
  namePattern?: RegExp;
  venuePattern?: RegExp;
  category?: EventCategory;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

function buildRangeBounds<T>(min?: T, max?: T): { $gte?: T; $lte?: T } | undefined {
  if (min === undefined && max === undefined) {
    return undefined;
  }

  return {
    ...(min !== undefined ? { $gte: min } : {}),
    ...(max !== undefined ? { $lte: max } : {}),
  };
}

/** Builds the Mongoose filter for upcoming event search queries. */
export function buildEventSearchFilter(
  filters: EventSearchFilters,
  now: Date
): FilterQuery<IEvent> {
  const startsAtBounds = buildRangeBounds(filters.from, filters.to);
  const priceBounds = buildRangeBounds(filters.minPrice, filters.maxPrice);

  return {
    startsAt: { $gt: now, ...startsAtBounds },
    ...(filters.namePattern ? { name: { $regex: filters.namePattern } } : {}),
    ...(filters.venuePattern ? { venue: { $regex: filters.venuePattern } } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(priceBounds ? { price: priceBounds } : {}),
  };
}

export const eventRepository = {
  async findById(id: string): Promise<EventDocument | null> {
    return Event.findById(id);
  },

  async findByCode(code: string): Promise<EventDocument | null> {
    return Event.findOne({ code: code.toUpperCase() });
  },

  async findByCodeExcludingId(
    code: string,
    excludeId: string
  ): Promise<EventDocument | null> {
    return Event.findOne({ code: code.toUpperCase(), _id: { $ne: excludeId } });
  },

  async findUpcoming(now: Date): Promise<EventDocument[]> {
    return Event.find({ startsAt: { $gt: now } }).sort({ startsAt: 1 });
  },

  async searchUpcoming(
    filters: EventSearchFilters,
    now: Date
  ): Promise<EventDocument[]> {
    const query = buildEventSearchFilter(filters, now);
    return Event.find(query).sort({ startsAt: 1 });
  },

  async create(data: EventData): Promise<EventDocument> {
    return Event.create(data);
  },

  async updateById(id: string, data: EventData): Promise<EventDocument | null> {
    return Event.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async deleteById(id: string): Promise<EventDocument | null> {
    return Event.findByIdAndDelete(id);
  },

  async incrementSeats(id: string, seats: number): Promise<EventDocument | null> {
    return Event.findOneAndUpdate(
      { _id: id },
      { $inc: { seatsAvailable: seats } },
      { new: true }
    );
  },

  /** Atomically reserves seats only if the event is upcoming and has sufficient seats. */
  async reserveSeats(
    id: string,
    tickets: number,
    now: Date
  ): Promise<EventDocument | null> {
    return Event.findOneAndUpdate(
      {
        _id: id,
        startsAt: { $gt: now },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );
  },
};
