import { HydratedDocument } from 'mongoose';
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

  async searchUpcomingByName(
    pattern: RegExp,
    now: Date
  ): Promise<EventDocument[]> {
    return Event.find({
      startsAt: { $gt: now },
      name: { $regex: pattern },
    }).sort({ startsAt: 1 });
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
