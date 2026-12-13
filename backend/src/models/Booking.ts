import mongoose, { Schema, Types } from 'mongoose';

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface IBooking {
  user: Types.ObjectId;
  event: Types.ObjectId;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt?: Date;
}

const bookingSchema = new Schema<IBooking>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  tickets: {
    type: Number,
    required: true,
    min: 1,
    validate: {
      validator: Number.isInteger,
      message: 'tickets must be an integer',
    },
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'unitPrice must be an integer (paise)',
    },
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'totalPrice must be an integer (paise)',
    },
  },
  status: {
    type: String,
    enum: BOOKING_STATUSES,
    default: 'confirmed',
    required: true,
  },
  bookedAt: {
    type: Date,
    required: true,
    default: () => new Date(),
  },
  cancelledAt: {
    type: Date,
    required: false,
  },
});

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
