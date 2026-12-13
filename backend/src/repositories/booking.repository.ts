import { HydratedDocument, MergeType } from 'mongoose';
import { Booking, BookingStatus, IBooking } from '../models/Booking';
import { EventDocument } from './event.repository';

export interface CreateBookingRecord {
  user: string;
  event: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
}

export type BookingDocument = HydratedDocument<IBooking>;

export type PopulatedBookingDocument = HydratedDocument<
  MergeType<IBooking, { event: EventDocument }>
>;

export const bookingRepository = {
  async create(data: CreateBookingRecord): Promise<BookingDocument> {
    return Booking.create(data);
  },

  async findById(id: string): Promise<BookingDocument | null> {
    return Booking.findById(id);
  },

  async existsForEvent(eventId: string): Promise<boolean> {
    const doc = await Booking.exists({ event: eventId });
    return doc !== null;
  },

  async findByUserIdWithEvent(userId: string): Promise<PopulatedBookingDocument[]> {
    return Booking.find({ user: userId })
      .sort({ bookedAt: -1 })
      .populate<{ event: EventDocument }>('event', 'code name venue category startsAt');
  },

  /** Atomically transitions a user's confirmed booking to cancelled. */
  async cancelIfConfirmed(
    id: string,
    userId: string,
    cancelledAt: Date
  ): Promise<BookingDocument | null> {
    return Booking.findOneAndUpdate(
      { _id: id, user: userId, status: 'confirmed' },
      { $set: { status: 'cancelled', cancelledAt } },
      { new: true }
    );
  },
};
