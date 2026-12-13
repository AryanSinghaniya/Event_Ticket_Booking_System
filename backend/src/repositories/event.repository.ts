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
    filters: {
      namePattern?: RegExp;
      venuePattern?: RegExp;
      category?: EventCategory;
      from?: Date;
      to?: Date;
      minPrice?: number;
      maxPrice?: number;
    },
    now: Date
  ): Promise<EventDocument[]> {
    const startsAtFilter: { $gt: Date; $gte?: Date; $lte?: Date } = { $gt: now };
    if (filters.from) {
      startsAtFilter.$gte = filters.from;
    }
    if (filters.to) {
      startsAtFilter.$lte = filters.to;
    }

    const query: FilterQuery<IEvent> = { startsAt: startsAtFilter };

    if (filters.namePattern) {
      query.name = { $regex: filters.namePattern };
    }
    if (filters.venuePattern) {
      query.venue = { $regex: filters.venuePattern };
    }
    if (filters.category) {
      query.category = filters.category;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: { $gte?: number; $lte?: number } = {};
      if (filters.minPrice !== undefined) {
        priceFilter.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        priceFilter.$lte = filters.maxPrice;
      }
      query.price = priceFilter;
    }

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
