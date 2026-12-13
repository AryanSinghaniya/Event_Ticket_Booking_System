import { HydratedDocument } from 'mongoose';
import { Booking, BookingStatus, IBooking } from '../models/Booking';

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

export const bookingRepository = {
  async create(data: CreateBookingRecord): Promise<BookingDocument> {
    return Booking.create(data);
  },

  async existsForEvent(eventId: string): Promise<boolean> {
    const doc = await Booking.exists({ event: eventId });
    return doc !== null;
  },
};
